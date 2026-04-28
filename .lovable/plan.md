# How Email Segments & Blasts Work Today

## TL;DR

**Email segments are currently a UI-only feature.** You can create, edit, delete and label segments in the Marketing Portal, but they are not wired to any send pipeline. **There is no "email blast" functionality in the app today** — clicking "Create Campaign" on the Marketing Dashboard does nothing real, and no edge function exists that can take a segment + a message and send it to the matching leads.

---

## What actually exists today

### 1. Email Segments tab (`EmailSegmentsTab.tsx`)
Lets a marketer define an audience by saving a row in the `email_segments` table with:
- `name`, `description`
- `filters` JSON: `program_type`, `status`, `min_age`, `max_age` (free-text inputs)

That's it. The segment is stored, displayed as a card with badges, and can be edited/deleted. **Nothing reads `email_segments.filters` to actually query leads or send anything.** There is no "Send to this segment" button, no preview of matching recipients, no recipient count.

### 2. Marketing Dashboard "Active Campaigns"
The numbers ("Summer Program Launch — 72% open rate", "Active Campaigns: 3", "Email Open Rate: 68%") are **hardcoded placeholders**. The "Create Campaign" button has no `onClick`. The `campaigns` table exists in the DB but no UI writes to it.

### 3. Email infrastructure that DOES work
The only emails the app sends today are **transactional, one-recipient-at-a-time** through these edge functions:
- `send-confirmation-email` — registration confirmations
- `send-invoice-email` — accounts
- `send-attendance-notification` — check-ins
- `send-coach-availability-notice`, `notify-accounts-pending`, `daily-pending-digest`

All go through Resend with bounce/suppression tracking via `handle-resend-webhooks`. The `email_suppressions` and `email_deliveries` tables work and are populated by these flows.

### 4. So if you tried to "send a blast" right now
There is literally no code path. The segment sits in the DB, the leads sit in `leads`, and nothing connects them to Resend. You would need to build it.

---

## What "doing a blast" would require (proposed plan)

If you want to approve this, here's the minimum end-to-end implementation:

### A. Resolve a segment → recipient list
New service method `emailManagementService.resolveSegmentRecipients(segmentId)` that:
1. Loads the segment's `filters`
2. Queries `leads` filtered by `program_type`, `status`, etc.
3. Excludes any `email` present in `email_suppressions` or with `email_subscribed = false`
4. Returns the deduped list with a count

### B. New "Campaigns" UI in the Marketing Portal
A new tab `EmailCampaignsTab.tsx` with:
- **Compose form**: subject, HTML/markdown body (simple rich-text editor), from-name
- **Audience picker**: dropdown of saved segments + live "X recipients will receive this" count
- **Test send**: send to a single arbitrary email first
- **Send / Schedule**: writes a row to `campaigns` (status=`active`), then dispatches
- **Campaign list**: shows past campaigns with sent/delivered/opened/bounced counts pulled from `email_deliveries` joined by a `campaign_id` column

### C. New edge function `send-marketing-campaign`
- Input: `{ campaignId, segmentId, subject, html, fromName }`
- Resolves recipients server-side (re-checking suppressions)
- Loops in batches of ~50 with small delays to respect Resend rate limits
- For each recipient: sends via Resend, inserts a row in `email_deliveries` with `email_type='marketing'`, `recipient_type='lead'`, `recipient_id=lead.id`, and a new `campaign_id` reference
- Updates the `campaigns` row with totals when complete
- Auth: requires admin/marketing role (verify JWT, check `has_role`)

### D. DB changes (one migration)
- Add `campaign_id uuid` column to `email_deliveries` + index
- Add `subject text`, `body_html text`, `segment_id uuid`, `recipient_count int`, `sent_count int`, `sent_at timestamptz` columns to `campaigns`
- RLS: marketing/admin can insert/update campaigns (already partially there)

### E. Unsubscribe support
Append a `?unsubscribe=<token>` link to every marketing email body and add a public `/unsubscribe/:token` page that inserts into `email_suppressions` with type `unsubscribe`. Required for CAN-SPAM/GDPR compliance on bulk sends.

### F. Wire the dashboard
Replace the hardcoded `activeCampaigns: 3` and `emailOpenRate: 68` on `MarketingDashboard.tsx` with real counts from `campaigns` and `email_deliveries`.

---

## Open questions before I build

1. **Sender domain**: Marketing blasts should ideally send from a different subdomain than transactional (e.g. `marketing@amusekenya.co.ke` vs `accounts@…`) to protect deliverability. Use the same Resend domain or set up a separate one?
2. **Editor**: Plain textarea + HTML, or a basic WYSIWYG (e.g. Tiptap)? Templates library or one-off composes only?
3. **Scheduling**: MVP = "send now" only, or also "schedule for later" (requires a cron/queue)?
4. **Segment filters**: keep the current free-text fields, or upgrade to dropdowns sourced from actual program types and lead statuses (recommended — current free-text is error-prone)?

Approve this plan and I'll implement it; or let me know which scope to trim.
