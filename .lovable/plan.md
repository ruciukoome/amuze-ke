

## Goal
Make the 5 aging bucket cards (Current, 1-30, 31-60, 61-90, 90+) on the AR Aging report:
1. **Respect the activity filter** that's already on the Financial Reports page (so when user picks "Mid-Term Camp", the cards show only that activity's outstanding).
2. **Be clickable** — tapping a card opens a modal listing every person/family in that bucket with full details, plus CSV + PDF download buttons.

## Investigation Notes
- `FinancialReports.tsx` already has an activity filter dropdown that's passed to P&L / Activity P&L. AR Aging currently ignores it.
- `ARAgingReport.tsx` calls `financialReportService.generateARAgingReport()` with no args. Need to plumb activity filter through.
- `generateARAgingReport` in `financialReportService.ts` already builds `items[]` with `customerName`, `invoiceNumber`, `dueDate`, `daysOverdue`, `balanceDue`, `agingBucket` for both invoiced AR and attended-unpaid collections. We just need to enrich each item with: parent phone/email, child name, camp/activity name, and check-in date — then filter by activity and group by bucket.

## Changes

### 1. `src/services/financialReportService.ts`
- Extend `ARAgingItem` with: `customerPhone?`, `customerEmail?`, `childName?`, `activityName?`, `sourceType: 'invoice' | 'collection'`, `referenceId` (registration_id or invoice_id).
- Add optional `activityFilter?: string` parameter to `generateARAgingReport(activityFilter?)`. When set, filter items whose `activityName` matches (case-insensitive contains, same pattern as P&L).
- Populate the new fields by joining `accounts_action_items` → `camp_registrations` (already done) and `invoices` → linked registration if available.
- Add helper `exportAgingBucketToCSV(items, bucketLabel)` and `exportAgingBucketToPDF(items, bucketLabel)` that emit columns: Source, Reference, Customer, Phone, Email, Child, Activity, Due Date, Days Overdue, Balance Due, Total.

### 2. `src/components/portals/accounts/reports/ARAgingReport.tsx`
- Accept new prop `activityFilter?: string`. Re-fetch when it changes (`useEffect` dependency).
- Make each of the 5 bucket cards clickable (cursor-pointer + hover ring). On click, open a new shared `<AgingBucketDialog>` (same file or co-located) showing the filtered list for that bucket with CSV/PDF buttons.
- Update header subtitle to reflect the active filter (e.g. "Outstanding for: Mid-Term Camp · 100% overdue").
- Keep existing colors/badges/design system.

### 3. `src/components/portals/accounts/reports/AgingBucketDialog.tsx` (new, small)
- Dialog from `@/components/ui/dialog` + `ScrollArea`.
- Header: bucket name + count + total amount + CSV / PDF buttons.
- List rows: customer name, phone/email, child, activity, days overdue, balance.
- Empty-state when no items.

### 4. `src/components/portals/accounts/FinancialReports.tsx`
- Pass the existing `activityFilter` state into `<ARAgingReport activityFilter={activityFilter} />`.

## Out of scope
- No DB schema changes.
- No design-token / color changes (preserve current palette and card styling).
- Revenue & Expenses tabs already filter by activity; not touching them.

## Files to edit
- `src/services/financialReportService.ts`
- `src/components/portals/accounts/reports/ARAgingReport.tsx`
- `src/components/portals/accounts/FinancialReports.tsx`

## Files to create
- `src/components/portals/accounts/reports/AgingBucketDialog.tsx`

