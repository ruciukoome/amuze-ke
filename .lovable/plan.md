# Compose Email Blast — UX + Send Test Fix

Make the compose dialog easy to use for non-technical staff, let the user preview and curate recipients before sending, fix the failing **Send Test**, and confirm tests are isolated from the real blast.

## What changes for the user

1. **Rich text editor** replaces the raw HTML textarea
   - Uses the existing `RichTextEditor` (ReactQuill) already used elsewhere in the project — bold, headings, lists, links, images, colors, alignment.
   - HTML is generated under the hood, so the backend continues to receive `body_html`.

2. **Live email preview**
   - "Preview" panel renders the formatted email exactly as recipients will see it (including the auto-appended unsubscribe footer mock).
   - Toggle between **Edit** and **Preview** tabs.

3. **Recipient list management**
   - After picking a segment, the dialog expands a "Recipients (77)" panel showing each email as a removable chip.
   - Search box to filter the list.
   - "Add email" input to manually add extras (validated, deduped, suppressed addresses blocked with a warning).
   - "Remove all" / "Restore from segment" helpers.
   - The final curated list is what gets sent — `Send to N` button reflects the curated count.

4. **Send Test fixed and clearly isolated**
   - Test sends use a dedicated path that does **not** create or mutate the real campaign row, does **not** write `campaign_id` on the delivery log, and does **not** increment `sent_count` / `failed_count` on the campaign.
   - Test only requires Subject + Body + a test email — segment is optional for tests.
   - Surfaces the real backend error message in the toast (instead of the generic "non-2xx").

## Likely causes of the current Send Test failure

Investigation of `send-marketing-campaign` and `createCampaign`:

- The current flow creates a *new* campaign row for every test (`name + " (test)"`), which triggers the campaigns RLS policy and pollutes the campaign history with throwaway rows.
- The edge function returns 400/401/403/500 with a JSON body, but the client only shows "non-2xx status code" because `supabase.functions.invoke` swallows the body on error.
- The most common runtime failure here is the Resend `from` domain (`hello@amusekenya.co.ke`) — if not verified on the Resend account, every send (test or blast) returns an error from Resend that we currently log but don't surface.

The fix below addresses all three.

## Technical changes

### Frontend — `src/components/portals/marketing/EmailCampaignsTab.tsx`
- Replace `Textarea` for `bodyHtml` with `<RichTextEditor>` (existing component at `src/components/content/RichTextEditor.tsx`).
- Add `<Tabs>` for **Compose / Preview**. Preview renders sanitized HTML inside a styled wrapper that mimics the email shell + unsubscribe footer.
- Add state `curatedRecipients: {email, lead_id?, source: 'segment'|'manual'}[]`.
  - Populated from `resolveSegmentRecipients(segmentId)` whenever segment changes (with confirm before overwriting manual edits).
  - Renders as filterable chip list with × remove buttons.
  - "Add email" input: trim + lowercase + RFC email regex + dedupe + check against `email_suppressions` via service.
- "Send to N" uses `curatedRecipients.length`.
- "Send Test" calls a new service method `sendTestCampaign({ subject, body_html, from_name, testEmail })` — does not require a segment or curated list.
- Errors from edge function are unwrapped (read `error.context?.body` / re-throw with parsed JSON) so toasts show the real reason.

### Service — `src/services/emailManagementService.ts`
- New `sendTestCampaign(payload)` — invokes edge function with `{ test: true, subject, body_html, from_name, testEmail }`. No campaign row created.
- `sendCampaign(campaignId, recipients?)` — accepts an optional explicit recipient list (the curated one) to override server-side segment resolution.
- Add `parseFunctionError(error)` helper to extract the JSON body from `FunctionsHttpError` so the UI gets the real message.

### Edge function — `supabase/functions/send-marketing-campaign/index.ts`
- Accept two modes:
  - `{ test: true, testEmail, subject, body_html, from_name }` → send a single email through Resend, no campaign row touched, no `email_deliveries` insert tied to a campaign (or insert with `email_type='marketing_test'`).
  - `{ campaignId, recipients?: string[] }` → if `recipients` provided, use that curated list instead of resolving the segment. Still applies suppression filter server-side as a safety net. Logs to `email_deliveries` with `campaign_id`, updates `sent_count` / `failed_count` / `sent_at` only in this mode.
- Always include the Resend error message in the JSON response body on failure so the client can show it.
- Keep auth gate (admin / marketing / ceo) for both modes.

### Recipient curation UI (sketch)

```text
Audience Segment: [October camps ▼]   77 recipients
┌─────────────────────────────────────────────────────┐
│ [search recipients...]              [+ add email]   │
│  alice@x.com ×    bob@y.com ×    carol@z.com ×      │
│  ...                                                │
└─────────────────────────────────────────────────────┘
[Restore from segment]   [Remove all]
```

## Acceptance

- Composing uses a WYSIWYG editor; no raw HTML required.
- Preview tab shows the email rendered the way recipients see it.
- User can remove specific recipients and add extra ones; "Send to N" matches the curated count.
- "Send Test" sends one email to the test address, with a working preview, regardless of segment selection, and shows a clear error message if Resend rejects the send.
- "Send Test" does **not** create a campaign row and does **not** affect the blast counters.
- The 77-recipient blast still works end-to-end with the curated list.

## Files touched

- edit `src/components/portals/marketing/EmailCampaignsTab.tsx`
- edit `src/services/emailManagementService.ts`
- edit `supabase/functions/send-marketing-campaign/index.ts`
