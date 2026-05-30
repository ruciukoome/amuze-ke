## Two related leaks to close

### Leak A — Registration Details edit dialog (from previous screenshot)
`RegistrationDetailsDialog.tsx` calls `updatePaymentWithAmount`, which has **no guard**, and its Payment Method dropdown still offers "Pending". An admin can save `paid | pending` from this screen today.

### Leak B — Walk-in / Ground Registration (this message)
`GroundRegistrationTab.tsx` **hardcodes `payment_method: 'cash_ground'`** for every walk-in (lines 320, 350, 431) — even when the parent actually paid via M-Pesa Paybill, Card, or Bank Transfer at the gate. The form only asks for the cash amount; there is no way to record the real payment channel.

## Fix (frontend + service guard, no DB/schema changes)

### 1. `src/components/portals/admin/camp/GroundRegistrationTab.tsx` (walk-in)
- Add `paymentMethod` to the Zod schema as a required enum when `amountPaid > 0`: `'cash_ground' | 'mpesa' | 'card' | 'bank_transfer'` (default `'cash_ground'`).
- In the "Payment Information" section (around line 777), add a **Payment Method `<Select>`** next to "Amount Paid", with options:
  - Cash (at gate)
  - M-Pesa (Paybill / Till)
  - Card (Paystack/POS)
  - Bank Transfer
- Rename the "Amount Paid (Cash)" label to "Amount Paid" (since it's no longer cash-only).
- When `amountPaid > 0`, the field is required; when `amountPaid === 0`, it can stay default and is irrelevant (registration is unpaid).
- Replace the three hardcoded `'cash_ground'` literals (lines 320, 350, 431) with `data.paymentMethod`.
- Update `payment_reference` prefix to reflect the channel (`MPESA-…`, `CARD-…`, `BANK-…`, `GROUND-…`) so it stays human-readable in reports.

### 2. `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` (edit dialog)
- Remove "Pending" from the Payment Method `<Select>` (lines 256–261). Keep Card / M-Pesa / Cash (Ground); add Bank Transfer to stay consistent with walk-in.
- If the registration's stored method is `'pending'`, default the local state to `''` so the admin must pick one when entering edit mode.
- In `handleSavePayment`, before calling the service: if `derivedStatus` is `paid` or `partial` and `paymentMethod` is empty/`pending`, show a toast and abort.

### 3. `src/services/campRegistrationService.ts` (single source of truth)
- Mirror the existing `updatePaymentStatus` guard inside `updatePaymentWithAmount`: if derived `status === 'paid' || 'partial'` and (`!method || method === 'pending'`), throw `'Payment method is required for paid/partial registrations. Choose mpesa, card, cash_ground, or bank_transfer.'`
- This blocks any future caller (admin, coach, script) from re-introducing the ambiguity.

### 4. `src/utils/promptPaymentMethod.ts`
- Add option `4 = Bank Transfer` to keep the bulk-action and quick-update prompts aligned with the new dropdown choices.

### 5. Sanity sweep
- `rg "cash_ground"` / `rg "payment_method.*pending"` to confirm no other hardcoded write-paths remain.

## What changes for the admin/coach

- **Walk-in form**: when they enter any Amount Paid > 0, they must pick how it was received (Cash / M-Pesa / Card / Bank). No more blanket "cash_ground" lie.
- **Edit dialog**: "Pending" is gone from the dropdown; saving a paid/partial registration without a real method is blocked.
- **Service layer**: any other code path that tries to save paid + pending now throws.
- No DB/schema changes; no UI redesign — only one new field on the walk-in form and a cleaner dropdown elsewhere.