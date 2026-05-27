## Goal
Unpaid is unpaid — the Accounts Dashboard must show the full outstanding balance, never a filtered subset. Only the AR Aging report should distinguish "linked to active registrations" vs "orphaned" items, and orphans must be visible (not hidden).

## Changes

### 1. Revert `AccountsDashboard.tsx`
- Remove the `financialReportService.generateARAgingReport` call added previously.
- Restore `totalOutstanding` to the raw sum of `accounts_action_items` with `status='pending'` (the original 1,004,833.33 / 178 items figure).
- Restore the original card caption ("X attended but unpaid" or equivalent).
- Remove the `void collections` workaround; keep `collections` flowing as before.

### 2. Revert helper captions
- `PendingCollections.tsx`: remove the "may exceed AR Aging" caption.
- `ClientStatements.tsx`: remove the "may exceed AR Aging" caption.
- These pages return to showing raw outstanding without apology.

### 3. Update only `ARAgingReport.tsx` (reports page)
Treat orphaned / cancelled-registration items as an **exemption bucket** that is still surfaced, not silently dropped:
- Keep the current aging buckets (0–30 / 31–60 / 61–90 / 90+) built from items linked to active, non-cancelled registrations.
- Add a new **"Unlinked / Orphaned Receivables"** section below the aging table, listing every pending `accounts_action_items` row whose registration is missing, cancelled, or quote-stage. Show client, amount, age, and reason (e.g. "Registration cancelled", "Registration deleted", "Quote — not invoiced").
- Add a top-line summary so totals reconcile to the Dashboard:
  - Aging Total (active AR)
  - Orphaned Total (exemption)
  - **Grand Total Outstanding = Aging + Orphaned** → must equal Dashboard "Total Outstanding"
- Update helper text: AR Aging Total excludes orphans by design; the Grand Total matches the Dashboard.

## Out of scope
- No DB / migration / financialReportService logic changes beyond what AR Aging needs to expose the orphan list.
- No changes to P&L, Sales Dashboard, Camp Reports, or attendance.

## Files touched
- `src/components/portals/accounts/AccountsDashboard.tsx` (revert)
- `src/components/portals/accounts/PendingCollections.tsx` (revert caption)
- `src/components/portals/accounts/ClientStatements.tsx` (revert caption)
- `src/components/portals/accounts/reports/ARAgingReport.tsx` (add orphan section + grand total)
- `src/services/financialReportService.ts` (extend `generateARAgingReport` to also return `orphanedItems` alongside the aging buckets — read-only addition, no behavior change for existing callers)
