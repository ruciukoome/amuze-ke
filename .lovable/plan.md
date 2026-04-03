

# Add Amount Paid Field to Registration Details Dialog

## What Changes

Replace the manual "Payment Status" dropdown with an **"Amount Paid" input field** that auto-derives the payment status based on the entered amount vs. total amount:
- Amount = 0 → **Unpaid**
- Amount > 0 but < total → **Partial** (shows badge with amount)
- Amount >= total → **Paid**

When saved, this updates the registration's `payment_status`, records a payment in the `payments` table, and syncs to `accounts_action_items` — ensuring Pending Collections, Client Statements, and Camp Analytics all reflect the correct data.

## Technical Details

### File: `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx`

**Edit mode changes:**
- Remove the Payment Status dropdown (it becomes auto-derived)
- Add an "Amount Paid" number input (pre-filled from existing payment data or admin_notes parsing)
- Show a read-only auto-calculated status badge next to the input (Unpaid/Partial/Paid)
- Show "Balance: KES X" indicator
- Keep Payment Method and Payment Reference fields as-is

**Auto-status logic:**
```text
if amountPaid <= 0       → 'unpaid'
if amountPaid >= totalAmt → 'paid'
else                      → 'partial'
```

**Read mode changes:**
- Show "Amount Paid: KES X / KES Total" line
- Show "Balance Due: KES Y" when partial

**Save handler:**
- Call `campRegistrationService.updatePaymentStatus` with the derived status
- Create/update a payment record in the `payments` table via `financialService`
- Update matching `accounts_action_items` rows with the new `amount_paid` (distributed per child)

### File: `src/services/campRegistrationService.ts`

- Extend `updatePaymentStatus` to accept an `amountPaid` parameter
- When provided, update `accounts_action_items` for all children of this registration with distributed `amount_paid`
- Mark action items as `completed` if fully paid, keep `pending` if partial

### Downstream Effects (no code changes needed)
- **Pending Collections**: Already reads `amount_paid` from `accounts_action_items` — will reflect updated amounts
- **Client Statements**: Already queries the `payments` table — new payment records will appear
- **Camp Analytics**: Already counts registrations by `payment_status` — updated status will be reflected

