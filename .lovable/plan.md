## Goal

When an admin edits a paid registration and the new net total drops below what was already paid (e.g. 24 Full Days → 24 Half Days reduces the price from KES 60,000 to KES 36,000), the dialog and the printed receipt should clearly surface the resulting **overpayment / refund due to client** (KES 24,000 in this example), and the saved record should keep a trail of it.

Today the dialog caps `Amount Paid` at the new net total and shows nothing about a refund, so after saving the changes look invisible from a finance perspective. We will not auto-process any refund — we just make the obligation visible and audited.

## Scope

Single file: `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` (plus a small tweak to `src/utils/printReceipt.ts` so the receipt shows the refund line).

No schema changes. The overpayment is derived from existing fields (`amount_paid` vs. new `total_amount − discount_amount`). The audit lives in `admin_notes` (already used for discount audits).

## Changes

### 1. Compute refund-due everywhere

In `RegistrationDetailsDialog.tsx`:

- Add `const refundDue = Math.max(0, amountPaid - netTotal);` next to the existing `balanceDue`.
- Remove the `max={netTotal}` cap on the `Amount Paid` input and stop clamping in `onChange` — admins must be able to see "Paid 60,000 / Net 36,000" instead of the field silently snapping down.
- Update the `derivedStatus` helper so `amountPaid > netTotal` yields a new `'overpaid'` status (badge label `OVERPAID`, `secondary` variant in amber). `paid` only when exactly equal, `partial` when less, `unpaid` when zero.

### 2. Show the refund in the dialog

In both the editing view and the read-only view of the Payment Information section:

- Below `Amount Paid`, when `refundDue > 0`, render a clear line: `Refund Due to Client: KES 24,000.00` in destructive/amber styling.
- Add the `OVERPAID` badge wherever the status badge currently renders.
- In the editing summary box (the muted `Gross / Discount / Net` panel), append a `Previously Paid` row and, when applicable, a `Refund Due` row so the admin sees the delta before clicking Save.

### 3. Audit on save

In `handleSavePayment`, after the existing discount-audit `addAdminNote` block:

- If `childrenChanged` AND the new `netTotal` is lower than the previously persisted `amount_paid`, append an admin note:
  `Sessions changed: new net total KES <new>, previously paid KES <paid>. Refund due to client: KES <refundDue>.`
- Keep saving `amount_paid` as-is (do NOT reduce it automatically). The unified payments table is the source of truth for what the client actually paid — we only changed what they owe.

### 4. Receipt shows refund line

In `src/utils/printReceipt.ts`, in the camp receipt template, when `amountPaid > (totalAmount − discountAmount)`, render an extra line under "Amount Paid":

```
Refund Due:  KES 24,000.00
```

Styled like the existing balance-due line but labelled as a refund.

## Example after fix

For the screenshot's registration, after toggling all 24 days from Full to Half and saving:

- Children Registered: 24 Half-Day entries, child subtotal KES 36,000.
- Payment Information:
  - Gross Total: KES 36,000.00
  - Amount Paid: KES 60,000.00
  - Status: OVERPAID
  - Refund Due to Client: KES 24,000.00
- Admin Notes gains an entry recording the change and the refund amount.
- Print Receipt shows the refund line.

## Out of scope

- Actually issuing the refund via Paystack / M-Pesa.
- Creating a separate `refunds` table or ledger entry.
- Changing how the payments table stores the original 60,000 transaction.
