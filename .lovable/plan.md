# Simple camp receipts with two options

## Goal
Give staff a choice between a receipt for the full recorded payment and a receipt for selected attended days. The printed document shows what the client paid and what it covers—not the booking balance.

## Confirmed current behaviour
The existing Print Receipt button prints all booked dates, including unattended dates at zero, and includes booked totals, balance or credit, and payment status. Registration Details already loads attendance and the booking payment amount. The receipt and payment panel share attended-day pricing.

## Changes
1. Keep **Print Receipt** in Registration Details and open a small receipt-options window.
2. Offer **Full payment receipt** and **Selected days receipt**. Show the amount and included descriptions before printing.
3. For selected days, let staff choose attended dates and children only. Unattended and upcoming dates are not selectable or printed.
4. Keep the receipt concise: receipt number, issue date, client, booking reference, child/service/date/session descriptions, amounts covered, total receipted, payment method and reference when recorded.
5. Remove booked total, unattended dates, attendance-status column, balance, refund/credit figures and settlement-status badges from the printed receipt. Preserve the current branding.
6. Leave the client account, booked dates, payments and the Registration Details financial panel unchanged. Printing is a view of money already received, not a new collection or transfer.

## Example: KES 4,500 paid, only 10 December attended
- **Full payment receipt:** 10 December half-day session — KES 1,500; advance payment not yet allocated to attended services — KES 3,000; total received — KES 4,500. No 11 December row.
- **Selected days receipt:** choose 10 December; that session — KES 1,500; amount covered by this receipt — KES 1,500. The remaining KES 3,000 stays in the client account and is not printed on this receipt.

Use “advance payment” only to describe the unallocated received money; it does not assert that a refund was made or a future date was paid for.

## Technical details and safeguards
- Separate the printable receipt projection from the existing account totals, retaining campReceipt and clientStatement.visitRate for attended-day pricing.
- Build both options from the same verified booking payment amount and attendance data. No schema change, payment write or new payment service.
- Never present a full session charge as money received when the payment only covers part of it. Where no recorded per-day allocation exists, use an explicitly disclosed, read-only oldest-attended-day-first allocation, capped by the recorded amount paid. Preview partial coverage before printing.
- Apply the existing booking discount consistently when deriving covered service amounts; do not change the booking discount or the account calculation.
- Prevent issuing a payment receipt for zero received money. If payment or attendance cannot be reliably loaded, show a retry message instead of guessing.
- Clearly label selected-day receipts as covering part of the recorded payment so they are not mistaken for an additional payment.

## Checks
- Tests for the KES 4,500 example in both modes, selected dates and children, unattended-date exclusion, partial payment, advance-only payment, discount and zero payment.
- Confirm repeated printing never changes account figures or creates payments.
- Exercise both choices, date selection, preview and printed output in the running staff screen at desktop and phone sizes using controlled test data.
- Check type errors after changes and run the receipt tests.

## Scope
Camp receipts from Registration Details only. No changes to invoices, client statements, payment collection, attendance marking or other programme receipts.
