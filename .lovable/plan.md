## Problem

The P&L "Pending Collection" card (Ksh 929,650) and the AR Aging "Total Outstanding" card (Ksh 26,500) look like the same number but are computed from different definitions:

- **P&L Pending Collection** = `Total Billed in window − Collected in window`. A period-timing figure. Includes camp registrations that were billed in the window but paid outside the window (or vice versa). Ignores actual `payment_status`.
- **AR Aging Total Outstanding** = sum of open invoices + system invoices with `payment_status ≠ 'paid'` and `balance > 0`, as of today. A true point-in-time receivable.

So a registration billed in Jan and paid in Mar adds Ksh X to P&L pending (Jan-Feb window) but is **not** in AR Aging. That's exactly what produced the 929,650 vs 26,500 gap.

## Goal

Keep both numbers (they answer different real questions) but make the difference obvious in the UI, and add a true AR figure to P&L so users can cross-check against AR Aging in one place.

## Changes (UI + labels only, no business-logic rewrites)

### 1) Rename the P&L card so it stops looking like AR
`src/components/portals/accounts/FinancialReports.tsx` (P&L tab card grid)

- Card title: `Pending Collection` → `Billed minus Collected (period)`
- Subtitle: `Still owed on invoices billed in period` → `Timing gap: billed in window minus collected in window. Not the same as AR.`

### 2) Add a true "Open AR (as of today)" card on the P&L tab
Same file. Reuse `financialReportService.generateARAgingReport(activities)` (already filterable by activity, point-in-time, no date window) and show its `total`.

- Card title: `Open AR (as of today)`
- Value: ARAgingSummary.total
- Subtitle: `Matches AR Aging tab • Click to view aging buckets` (links/scrolls to AR Aging tab)

This gives the user the same number in both places and immediately explains the gap.

### 3) Add a one-line reconciliation caption under the P&L KPI strip
> "Billed − Collected" is a period timing figure. "Open AR" is what customers actually still owe today. They differ when payments land in a different month than the bill.

### 4) Tiny tooltip on the AR Aging "Total Outstanding" card
`src/components/portals/accounts/reports/ARAgingReport.tsx` — extend the existing helper text to: `All overdue items combined (matches Dashboard). Differs from P&L "Billed − Collected" because that is a period timing figure, not real AR.`

## Files touched

- `src/components/portals/accounts/FinancialReports.tsx` — relabel card, add Open AR card, add caption
- `src/components/portals/accounts/reports/ARAgingReport.tsx` — extend Total Outstanding helper text
- `src/services/financialReportService.ts` — **no logic changes**; only consumed by the new card

## Out of scope

- Changing the P&L formula itself (the timing-gap figure is genuinely useful for cash-flow reading; we just stop calling it "Pending Collection").
- Touching Sales / Camp Analytics / Attendance.
- DB / migrations.
