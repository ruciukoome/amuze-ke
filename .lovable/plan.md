## Goal

The AR Aging buckets show mostly zeros because every orphaned pending item (cancelled / deleted / quote-stage registrations — ~215 items, KES 1,085,583.33) is shunted to the separate "Orphaned / Exempt" list and excluded from aging. The user wants the buckets to age the *same* universe of pending items shown on the Pending Collections page, so timelines (Current / 1–30 / 31–60 / 61–90 / 90+) reflect reality.

## Change (single file: `src/services/financialReportService.ts`)

In `generateARAgingReport`:

1. When processing `accounts_action_items` (the legacy/orphan loop, ~line 529), **always push the item into `collectionItems**` and age it by `daysOld` (from `created_at`) — regardless of whether the linked registration is active, cancelled, missing, or quote-stage.
2. Still build the `orphanedItems` list for informational display (so the AR Aging page can keep showing *why* certain items are orphaned), but no longer subtract their amounts from the aging buckets.
3. Update the totals accordingly:
  - `summary.total` (Aging Total Active) will now equal the Pending Collections total (KES 1,085,583.33 in the screenshot).
  - `orphanedTotal` becomes a **diagnostic overlay**, not an additive bucket.
  - `grandTotal = summary.total` (no longer `total + orphanedTotal`) so we don't double-count.

## UI follow-up (`ARAgingReport.tsx`)

- Update the five reconciliation cards' captions to reflect the new meaning:
  - "AR Aging Total (Active)" → matches Dashboard & Pending Collections total.
  - "Orphaned / Exempt" → "Included in aging above — flagged for review (cancelled / deleted / quote-stage registrations)."
  - "Grand Total Outstanding" → equals AR Aging Total (kept for continuity; no longer adds orphans).
- Keep the Orphaned list table as-is for review/triage.

## Out of scope

- No DB / migration changes.
- No changes to P&L, Sales, Dashboard, or Pending Collections logic.
- No change to invoice-based AR handling.

## Files touched

- `src/services/financialReportService.ts`
- `src/components/portals/accounts/reports/ARAgingReport.tsx` (caption copy only)