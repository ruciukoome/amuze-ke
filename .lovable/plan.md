# Receipts charge attended days only

## What is wrong
The receipt and the Payment Information panel in Registration Details add up every day that was booked. In the screenshots the child was booked for 10 Dec (half day) and 11 Dec (full day), so the receipt shows KES 4,000, although the register shows "Not Arrived" on 11 Dec. The Client Statement in Accounts already charges per attended day; the receipt does not follow the same rule.

## What will change
1. Printed receipt (Print Receipt button)
   - Each child lists one line per day: date, session, status and amount.
   - Attended day: charged at the booked session rate (half day, full day, Homeschooling or Weekend Tamasha price saved for that day).
   - Booked day that has passed with no check-in: shown as "Not attended", KES 0.
   - Booked day still to come: shown as "Upcoming — not yet charged", KES 0.
   - Totals become: Booked total (for reference), Charged for attended days, Discount, Amount paid, then Balance due or Credit / refund due.
   - For the client in the screenshots: charged KES 1,500 (10 Dec half day), paid KES 4,500, credit / refund due KES 3,000.
2. Payment Information panel in Registration Details
   - Shows "Booked total" and a new "Charged (attended days)" line; Balance due, Refund due and the status badge are worked out from the attended charge, so the screen and the receipt always agree.
   - While editing sessions, the existing booked-total behaviour stays as it is.
3. A walk-in child checked in on a day that was not on the booking is charged for that day, the same way the Client Statement does.

## What stays the same
- The booking record itself (booked days and booked total) is not rewritten, so the register, QR codes and exports are unchanged.
- Client Statements, Pending Collections, the Accounts dashboard and invoices are not touched.
- Extra activities remain on their own invoice and are not part of this receipt.

## Assumptions to confirm
- Upcoming days are not charged on a receipt until the child attends; any money already paid for them shows as credit.
- A discount recorded on the booking is still deducted in full from the attended charge (never below zero).
- If attendance cannot be loaded, the receipt is not printed with guessed figures; staff see a message to retry.

## Technical details
- New pure helper `src/utils/campReceipt.ts`: takes the registration, its `camp_attendance` rows and today's Kenya date, returns per-child day lines (attended / missed / upcoming / unbooked visit) and totals. Reuses the statement's day-rate rule by exporting `visitRate` from `src/utils/clientStatement.ts`, so both documents price a day identically (half 1,500, full 2,500, Homeschooling and Tamasha snapshots).
- Duplicate attendance rows for the same child and day count once.
- `RegistrationDetailsDialog.tsx`: load attendance with `attendanceService.getAttendanceByRegistration` next to the existing amount-paid load; derive charged total, balance, refund and status from the helper when not editing; pass the lines to `printCampReceipt`.
- `printReceipt.ts`: render the per-day table and the new totals; `resolveCampAmountPaid` receives the attended net so a booking marked paid without payment rows is not overstated.
- Test `scripts/tests/camp-receipt.test.ts`: two days booked and one attended charges 1,500; upcoming day not charged; duplicate check-ins counted once; unbooked walk-in day charged; discount cannot go below zero.
- Verify in the browser at desktop and mobile width with stand-in data, then run lint and the existing statement and family-credit tests.
