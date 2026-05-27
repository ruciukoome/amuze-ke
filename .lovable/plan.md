## Goal

Fix Accounts → Reports so that:

1. **Today** and **Yesterday** appear above **Last 7 days** and apply full-day filtering.
2. Figures no longer include payments / outstanding items from **deleted registrations or deleted invoices**.
3. The confusing “miscellaneous / other” amounts caused by orphaned records disappear from report totals.

## Root cause

The report service currently loads:

- all invoices,
- all payments,
- all expenses,
- all camp registrations,
- some pending action items.

But some report calculations count payments just because `source === 'camp_registration'`, even when the original `registration_id` no longer exists because that registration was deleted. That leaves orphan payments/action items in the report. Since the deleted registration is gone, the report can no longer resolve the activity/camp name, so those amounts appear as **Other / Miscellaneous** or inflate totals.

## Implementation plan

### 1. Add Today / Yesterday to the Reports date picker

File: `src/components/portals/accounts/FinancialReports.tsx`

- Add **Today** and **Yesterday** above **Last 7 days** in Quick Select.
- Use full-day boundaries:
  - Today: `startOfDay(today)` → `endOfDay(today)`
  - Yesterday: `startOfDay(yesterday)` → `endOfDay(yesterday)`
- Normalize custom calendar selections to full days too, so selecting 26 May – 27 May includes the entire 27th.

### 2. Normalize date ranges inside the report service

File: `src/services/financialReportService.ts`

Add a small internal helper so every report uses the same date window:

```ts
const normalizeDateRange = (range) => ({
  startDate: startOfDay(range.startDate),
  endDate: endOfDay(range.endDate),
});
```

Apply this before P&L, Sales, Revenue, Activity P&L, AR Aging, and Expenses calculations.

### 3. Exclude deleted-registration data from all report totals

File: `src/services/financialReportService.ts`

Create active ID sets after loading data:

```ts
activeRegistrationIds = non-cancelled camp_registrations ids
activeInvoiceIds = non-cancelled invoice ids
```

Then filter payments before calculations:

- Keep normal manual payments with no deleted parent.
- Keep invoice payments only if `invoice_id` still exists and is not cancelled.
- Keep camp-registration payments only if `registration_id` still exists and the registration is not cancelled.
- Exclude orphaned camp payments where `source === 'camp_registration'` but the registration has been deleted.

This prevents deleted records from contributing to:

- P&L Collected
- Sales Collected
- Revenue Report totals
- Activity P&L Actual Collected
- charts, CSV exports, and PDF exports generated from those calculations

### 4. Exclude deleted-registration action items from outstanding reports

File: `src/services/financialReportService.ts`

For AR Aging and Activity P&L outstanding:

- Ignore `accounts_action_items` rows if they have a `registration_id` that no longer exists in active `camp_registrations`.
- Continue showing valid pending collections linked to active registrations.

This removes stale outstanding amounts left behind after a registration was deleted.

### 5. Remove misleading “Other / Miscellaneous” activity buckets

File: `src/services/financialReportService.ts`

For activity breakdowns:

- Do not classify deleted/orphaned registration payments as `Other`.
- Only use `Other` for legitimate manual/unlinked payments that are not tied to a deleted camp record.
- For camp-related reports, require a valid registration before assigning the amount to an activity.

### 6. Make labels clearer so reports do not contradict each other

Files:

- `src/components/portals/accounts/reports/ProfitLossStatement.tsx`
- `src/components/portals/accounts/reports/DailySalesSummary.tsx`
- `src/components/portals/accounts/reports/RevenueReport.tsx`
- `src/components/portals/accounts/reports/ActivityProfitLoss.tsx`
- `src/components/portals/accounts/reports/ARAgingReport.tsx`

Small wording-only updates, no design changes:

- Sales “Collected” → clarify it means valid received payments in the selected period.
- Revenue Report → clarify it excludes deleted/orphaned source records.
- Activity P&L “Outstanding” → clarify it is valid active-registration outstanding only.
- AR Aging → clarify totals exclude deleted registrations/invoices.

## What will not change

- No database migration.
- No deletion of existing payment records.
- No UI redesign.
- No changes to colors, typography, layout, or design system.

The fix only changes report filtering and explanatory labels so deleted source records stop affecting report numbers.