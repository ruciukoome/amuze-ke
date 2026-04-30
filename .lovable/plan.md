## Goal

Two improvements to the Marketing → Email Campaigns feature:

1. **Delete campaigns** — marketers (and admin/ceo) can remove a campaign card from the list.
2. **Automatic retry of failed sends** — when Resend rate-limits us (`429 Too Many Requests`), the failing recipients are retried with backoff so a 12-recipient blast actually delivers all 12 instead of "5 sent, 7 failed".

---

## 1. Delete a campaign

### Service layer — `src/services/emailManagementService.ts`
Add `deleteCampaign(id: string)` that:
- Deletes from `campaigns` where `id = ?`.
- Returns `{ success, error? }`.

(RLS already allows admin/marketing to delete — see `20250304_add_campaigns_rls_policies.sql`. `email_deliveries.campaign_id` has `ON DELETE SET NULL`, so historical delivery rows stay intact.)

### UI — `src/components/portals/marketing/EmailCampaignsTab.tsx`
On each campaign card, add a small trash icon button in the header (next to the status badge):
- Click → `confirm("Delete campaign \"{name}\"? Delivery history will be kept.")`
- On confirm → call `deleteCampaign`, toast result, reload list.
- Disable the button while deleting; never delete a campaign currently being sent (status `active`).

Styling: ghost button, `text-muted-foreground hover:text-destructive`, matches existing card aesthetic — no new colors or layout changes.

---

## 2. Automatic retry on rate-limit / transient failures

### Edge function — `supabase/functions/send-marketing-campaign/index.ts`

Refactor the blast loop into a queue with retry:

```text
queue = [...recipients]            // pending sends
attempts = Map<email, number>      // per-recipient attempt count
sent = 0, failed = 0
MAX_ATTEMPTS = 4
BATCH = 2                          // stay within Resend free tier (~2 req/s)
PACE_MS = 1100                     // ~1.1s between batches
```

Loop:
1. Take up to `BATCH` items from the front of `queue`.
2. Send them in parallel via Resend.
3. For each result classify the error:
   - **Success** → log `email_deliveries` (status `sent`), increment `sent`.
   - **Rate-limit** (`429`, message contains "rate", "Too Many Requests"):
     - Read `retry-after` if present (Resend includes seconds in the error).
     - Re-queue the recipient at the **end** of `queue` (do NOT count as failed yet).
     - Set `cooldownUntil = Date.now() + max(retryAfter, 2000)`.
   - **Transient 5xx / network** → re-queue, same as rate-limit but smaller cooldown (1s).
   - **Permanent error** (4xx other than 429, invalid address) → log delivery as `bounced`, increment `failed`.
4. After the batch, sleep `PACE_MS`. If `cooldownUntil` is in the future, sleep until then.
5. Before re-attempting a recipient, check `attempts[email] >= MAX_ATTEMPTS` → finalize as failed.
6. Stop when queue is empty.

This means a 12-recipient send paced at ~2/sec with one 429 burst becomes:
- batch 1 (2 sent), wait 1.1s, batch 2 (2 sent), … ; if Resend returns 429 mid-stream, those addresses are pushed to the tail and retried after the cooldown — eventually all 12 deliver.

Also:
- Cap total runtime to ~8 minutes to stay inside the edge function timeout. If queue still has items at cap, finalize remaining as `failed` with reason `"timeout — please resend"` so they show up clearly.
- Update final `campaigns.sent_count` / `failed_count` / `status='completed'` / `sent_at` once at the end (unchanged behaviour).
- Preserve existing logging shape: success → `email_deliveries.status='sent'`, permanent fail → `status='bounced'` with `postmark_data.error`.

### UI feedback
Toast already shows `Sent N • Failed M`. No change needed, but if `failed === 0` we can show "All N delivered". (Optional polish.)

---

## Out of scope

- Configurable `from` address (deferred — separate request).
- Resending a campaign / per-recipient resend UI (deferred — retries are now automatic inside one send).
- Increasing Resend plan limits (account-side change).

---

## Files touched

- `supabase/functions/send-marketing-campaign/index.ts` — retry queue logic.
- `src/services/emailManagementService.ts` — `deleteCampaign` method.
- `src/components/portals/marketing/EmailCampaignsTab.tsx` — trash button + handler.

After deploy, the edge function must be redeployed: `supabase functions deploy send-marketing-campaign`.
