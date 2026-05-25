# Unify Quotation → Invoice Lifecycle & Cross-Page Date Filtering

## The core mismatch today

Different pages bucket the same registration by different dates, which is why your "15 vs 25" numbers, Sales report, and Pending Collection never agree:


| Page                             | What it filters by today                     | What you want                                                              |
| -------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------- |
| All Registrations (quotation)    | `created_at` (when booked)                   | **Expected attendance date** (a date in `selectedDates`) and `created_at`  |
| All Registrations (invoice/paid) | `converted_to_invoice_at`                    | Same – keep                                                                |
| Attendance tab                   | Selected `attendance_date` ∈ `selectedDates` | Same – keep                                                                |
| Pending Collection (Accounts)    | Mix of `created_at` / payment_status         | **Expected attendance date** for quotes, billing date for invoices         |
| Sales / P&L / AR Aging           | `created_at` or payment date                 | Standardize on billing-event date for invoices, attendance date for quotes |


Also, quote → invoice promotion on check-in is not happening consistently (no DB trigger guarantees it for unpaid attendees), and walk-in auto check-in exists in Ground tab but the resulting record is not always reflected as "invoice" in the All page filter.

## Plan

### 1. Make "expected date" the canonical bucket for quotations

Add a shared helper `getRegistrationEventDate(reg)` that returns:

- the first/relevant date in `selectedDates` for quotations,
- `converted_to_invoice_at` for invoices,
- payment date for paid registrations.

Use it in:

- `AllRegistrationsTab` date filter (replace `created_at` for quotation rows)
- `financialReportService` Pending Collection, Sales, P&L, AR Aging
- `DailySalesSummary`, `RevenueReport`, `ARAgingReport`, `ProfitLossStatement`, `ActivityProfitLoss`

Result: filtering "today" on the All page returns the same set of children expected on the Attendance page for today.

### 2. Promote quotation → invoice automatically on check-in

Add/repair a DB trigger on `camp_attendance` INSERT:

- If parent registration is not `paid`, set
  - `billing_doc_type = 'invoice'`
  - `invoice_number = 'INV-…'` (only if not already set)
  - `converted_to_invoice_at = now()`

Also do the same client-side fallback in `attendanceService.checkIn` / `checkInForDate` so the change is immediate even if the trigger is missing on prod.

### 3. Walk-in registrations: guarantee auto check-in + invoice

Ground/Quick walk-in already calls `checkInForDate`. Wrap that in the same promote-to-invoice logic from step 2 and ensure failures are surfaced (currently swallowed). Add a single transactional helper `registerAndCheckInWalkIn()` used by both `GroundRegistrationTab` and `QuickGroundRegistration` so behavior cannot drift.

### 4. Pending Collection = invoices not fully paid

Redefine in `financialReportService`:

```
pendingCollection = sum(total_amount - amount_paid)
  where billing_doc_type = 'invoice' AND payment_status IN ('unpaid','partial')
```

Quotations are excluded (they are not yet a receivable). This matches what the Camp Registrations "Invoice (attended unpaid)" filter shows.

### 5. Reports parity

- **Sales / Revenue**: use BILLING-EVENT date (`converted_to_invoice_at` for invoices/paid, attendance date if missing). Revenue = sum of `payments.amount` in window; Sales (gross) = sum of invoiced `total_amount` in window. Show both, clearly labeled, so "Total Sales" ≠ "Collected" no longer looks like a bug.
- **AR Aging**: bucket by days since `converted_to_invoice_at`, only invoices with outstanding balance.
- **P&L / Activity P&L**: revenue side already corrected last round; switch the date axis to the shared helper for consistency.

### 6. Validation

After implementation, confirm on a single day:

- All page filter (today) child count == Attendance page (today) expected count
- Pending Collection count == All page filter (Doc Type = Invoice, Status ≠ paid)
- Sales (today) = sum of invoiced totals shown in All page (today)
- Revenue (today) = sum of payments table for today

## Files to change

- `src/utils/registrationDate.ts` (new helper)
- `src/components/portals/admin/camp/AllRegistrationsTab.tsx`
- `src/components/portals/admin/camp/AttendanceMarkingTab.tsx`
- `src/components/portals/admin/camp/GroundRegistrationTab.tsx`
- `src/components/portals/admin/camp/QuickGroundRegistration.tsx`
- `src/services/attendanceService.ts`
- `src/services/campRegistrationService.ts`
- `src/services/financialReportService.ts`
- `src/components/portals/accounts/reports/{DailySalesSummary,RevenueReport,ARAgingReport,ProfitLossStatement,ActivityProfitLoss}.tsx`
- New migration `public/supabase/migrations/20260526_promote_quote_to_invoice_on_checkin.sql`

## Out of scope

- No UI redesign; semantic tokens and layout untouched.
- No changes to Paystack flow (already fixed last round).