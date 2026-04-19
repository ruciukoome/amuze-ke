

## Problem Summary

Two real discrepancies on the Financial Reports page vs other pages:

### 1. Total Revenue (P&L) shows only KES 10,500
- **P&L** (`generateProfitLoss` in `financialReportService.ts` line 134): Revenue = sum of `payments` table only (within date range, status='completed'). The KES 10,500 is just the test invoice payment.
- **Dashboard** (`AccountsDashboard.tsx` line 67): Revenue = `payments` total **+** `camp_registrations.total_amount` where `payment_status='paid'`. This captures camps marked paid directly on the registration without a `payments` row.

The two use different sources of truth, so the numbers diverge whenever a camp registration is marked paid but no row exists in `payments`.

### 2. Total Outstanding shows KES 1,677,500 vs Dashboard 602,000
- **Dashboard "Total Outstanding"** (line 81): Sum of `accounts_action_items` where `status='pending'`, computed as `amount_due - amount_paid` (only attended-but-unpaid). Same logic used by **Pending Collections** and **Client Statements** (line 397).
- **Financial Reports → AR Aging "Total Outstanding"** (line 217): Sum of unpaid `invoices.total_amount - paid` — a completely different universe (only formally invoiced amounts, with no relation to attendance).

Both are technically valid in isolation, but the **same label "Total Outstanding"** showing two wildly different numbers is the core complaint. Reports should reconcile with the rest of the app.

## Fix Plan

### A. Make P&L Revenue match the Dashboard (single source of truth)
In `src/services/financialReportService.ts → generateProfitLoss`:
- Pull `camp_registrations` already fetched and **add** the registrations marked `payment_status='paid'` (filtered to those with `created_at` or paid-date in range, deduplicating any registration that already has a row in `payments` to avoid double-counting).
- Update the breakdown so `revenue.campRegistrations` reflects the combined camp-paid amount (payments-linked + payment_status='paid' registrations).
- Same fix applied to `generateDailySalesSummary` so daily totals also reconcile.

Result: Total Revenue on P&L = Total Revenue on Dashboard.

### B. Make AR Aging "Total Outstanding" reconcile with Dashboard
The cleanest fix without changing AR Aging's invoice-centric purpose:

1. **Rename** the AR Aging headline card from "Total Outstanding Balance" to **"Total Invoiced Outstanding"** so the label can't be confused with attendance-based collections.
2. **Add a second summary card** above the aging buckets showing "Attended but Unpaid (Collections)" computed from `accounts_action_items` — same formula used by Dashboard and Pending Collections.
3. Add a small explainer line: "Invoiced outstanding tracks formal invoices; collections track attended-but-unpaid registrations."

This way the AR Aging tab shows BOTH numbers, each clearly labeled, and both reconcile exactly with their counterparts elsewhere.

### C. Add a reconciliation note on the P&L card
Under "Total Revenue" on P&L, add subtitle: "Includes payments + paid camp registrations" so users know what's counted.

## Files to Edit
- `src/services/financialReportService.ts` — fix revenue calc in `generateProfitLoss` and `generateDailySalesSummary`; extend `ARAgingSummary` to include `attendedUnpaidTotal`
- `src/components/portals/accounts/reports/ARAgingReport.tsx` — relabel header card, add attended-unpaid summary card
- `src/components/portals/accounts/reports/ProfitLossStatement.tsx` — minor label tweak under Total Revenue

No DB changes. No design-system changes. Pure logic alignment so every page reads from the same source of truth and is labeled unambiguously.

