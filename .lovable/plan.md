## Problem

Dashboard "Total Outstanding" = Ksh 1,004,833 (178 items) but AR Aging "Total Outstanding" = Ksh 26,500 (4 items). They read from different queries:

- **Dashboard** (`AccountsDashboard.tsx:80-81`): raw sum of every `accounts_action_items` row with `status='pending'`. No filter for cancelled regs, orphaned items, quote-only regs, or date window.
- **AR Aging** (`financialReportService.ts:437-563`): rebuilds AR from `camp_registrations` where `billing_doc_type='invoice'` AND `status != 'cancelled'` AND `payment_status != 'paid'`, plus legacy action items that still point at an active reg. Honors the activity + date filters.

The AR Aging logic is the more correct one (drops cancelled, deleted, quote-stage, and orphaned items). The Dashboard query is over-counting.

## Goal

Make the Dashboard "Total Outstanding" card show the same number as AR Aging's "Total Outstanding" (with no date filter — Dashboard is a true point-in-time KPI). Then both screens agree, and the AR Aging tab is the single source of truth.

## Changes (no business-logic rewrites, just point Dashboard at the existing helper)

### 1) `src/components/portals/accounts/AccountsDashboard.tsx`
- Remove the `accounts_action_items`-based `totalOutstanding` calculation (lines 80-81, 135-136).
- Call `financialReportService.generateARAgingReport([])` (no activity filter, no date range) in the same `Promise.all` batch that loads dashboard data.
- Set `totalOutstanding = arAging.total` and `totalOutstandingCount = arAging.items.length`.
- Update card subtitle from "178 attended but unpaid" to "Open AR as of today • matches AR Aging".

### 2) Sanity check: `src/components/portals/accounts/PendingCollections.tsx` (line 407) and `src/components/portals/accounts/ClientStatements.tsx` (line 397, 760)
These also sum raw `accounts_action_items`. They are scoped views ("what's in my pending queue") so they can legitimately differ, but I'll add a one-line caption under each so users aren't surprised that those totals exceed the AR Aging total. No logic change.

### 3) AR Aging tab caption tweak (`ARAgingReport.tsx`)
Extend the existing helper text on "Total Outstanding" to: "Matches Dashboard. Excludes cancelled registrations, quote-stage bookings, and orphaned action items, which is why Pending Collections may show a higher raw count."

## Files touched

- `src/components/portals/accounts/AccountsDashboard.tsx` — swap data source for the Total Outstanding card
- `src/components/portals/accounts/PendingCollections.tsx` — add caption only
- `src/components/portals/accounts/ClientStatements.tsx` — add caption only
- `src/components/portals/accounts/reports/ARAgingReport.tsx` — refine caption only

## Out of scope

- Changing AR Aging math (already correct).
- Cleaning up stale `accounts_action_items` rows in the DB (separate hygiene task — can be a follow-up if you want).
- Sales / Camp Analytics / Attendance.
- DB / migrations.

## Open question for you

Do you want the Dashboard card to **also** show the raw "178 pending in queue" number somewhere (e.g., as a small subtitle: "Open AR: Ksh 26,500 • 178 items in pending queue"), or should the queue count just disappear from the dashboard and live only on the Pending Collections page? I'll default to the second option (cleaner) unless you say otherwise.
