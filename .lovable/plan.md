

# Fix Paid Column to Show Actual Amount and Date

## Problem
The "Paid" column always shows KES 0 because `amount_paid` is hardcoded to 0 on line 184 of `ClientStatements.tsx`. The `camp_registrations` table has `payment_status` (paid/unpaid/partial) and `total_amount` but no `amount_paid` column. So for clients marked as paid, we need to derive the payment amount from the registration data.

## Solution

**File: `src/components/portals/accounts/ClientStatements.tsx`**

1. **Derive `amount_paid` from `payment_status`**: When building `AttendanceRecord` from registration data (line 176-190), set `amount_paid` based on `payment_status`:
   - `'paid'` → `amount_paid = amount_due` (full amount)
   - `'partial'` → use action items data if available to calculate (amount_due - outstanding)
   - `'unpaid'` → 0

2. **Track payment date**: Add `paid_at` to `AttendanceRecord`. Use `updated_at` from `camp_registrations` as a proxy for payment date (since payment status change triggers the timestamp update). Include `updated_at` in the registration select query.

3. **Show payment info in the "Paid" column** on the main client list table: Instead of just "KES 0", show the actual paid amount. For the detailed statement view, payment lines should show the date from `updated_at`.

4. **Update `buildStatementLines`**: When `amount_paid > 0`, add a payment line with the registration's `updated_at` date (not the check-in date) so payment timing is visible.

5. **Update exports** (PDF, CSV, Print): These already use `totalPaid` which will now be correct — no extra changes needed there.

## Key Changes
- Add `updated_at` to registration select query (line 150)
- Line 184: change `amount_paid: 0` to derive from `payment_status`
- Add `paid_at` field to `AttendanceRecord` interface
- Update payment line in `buildStatementLines` to use `paid_at` date
- Same logic for the fallback path (lines 209-225)

