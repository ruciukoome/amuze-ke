## Problem

On the "All" tab under Camp Registrations:

1. Some rows show **Doc Type = PAID** and **Status = PAID** in the list, but when opened the dialog shows **Amount Paid = 0** and **Auto Status = UNPAID**.
2. The **Print Receipt** button (added previously) is not visible in the view shown in the screenshot.

## Root Cause

1. `RegistrationDetailsDialog.loadExistingPayment()` sets `amountPaid` to the sum of rows in the `payments` table for that registration. Older/ground registrations were marked `payment_status = 'paid'` directly on `camp_registrations` (and the admin note even says "Paid: KES 2500/2500"), but no matching row was ever inserted into `payments`. The dialog then reads `0`, derives `UNPAID`, and overrides the truth. The catch-fallback only fires on a thrown error, not on a successful empty result.
2. `Print Receipt` only renders inside the non-editing branch of the Payment Information block. In the screenshot the dialog is in edit mode (Save Changes / Cancel are shown), so the button is hidden.

## Fix

Edit `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx`:

### 1. Backfill `amountPaid` from the registration when `payments` has nothing

In `loadExistingPayment`, after the query returns:

- If `amount > 0` → use it.
- Else if `registration.payment_status === 'paid'` → use `netTotal` (gross − discount).
- Else if `registration.payment_status === 'partial'` → leave `0` (operator can enter the real figure).
- Else → `0`.

Also pass this fallback through the read-only "Status" line so it stops flashing `UNPAID` for known-paid records. The header already falls back to `registration.payment_status` while loading; extend the same fallback when `amountPaid === 0` but `registration.payment_status === 'paid'`.

### 2. Make the Print Receipt button always available

Move the Print Receipt button out of the non-editing branch into a small action row rendered above the editing/non-editing fork (just under the "Payment Information" heading). It uses the same `printCampReceipt(...)` call already wired up, with `amountPaid` resolved through the same fallback above so the printed receipt matches the row's true paid state.

No schema, service, or list-page changes. No styling changes beyond placing the existing button.

## Out of scope

- Backfilling missing rows into the `payments` table for historical ground registrations (can be a follow-up data migration if you want the Accounts ledger to reflect them).
- Any change to how new payments are written — `updatePaymentWithAmount` already inserts into `payments`, so newly-edited registrations stay in sync.

## Files touched

- `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` (edit only)
