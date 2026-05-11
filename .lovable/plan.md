## Goal

1. Make the issued discount **visible on the camp registration form before submit** — the Total Amount card should show: Subtotal, Discount (−KES X), and the new Total.
2. Ensure the discount is **actually applied to what the client pays** (Paystack already uses the discounted total — confirmed).
3. Surface a clear **Used / History** view on the Accounts → Client Discounts page so accountants can see when/where a discount was redeemed.

The discount engine itself already works (lookup by email OR phone, criteria checks, mark-as-used on submit). The gap is purely UI feedback — both on the public form and the accounts table.

---

## Changes

### 1. `src/components/forms/HolidayCampForm.tsx` — live discount preview
- Add a `useEffect` that watches `email`, `phone`, `campType`, `children` (subtotal + count) and calls `discountService.findApplicable(...)` (debounced ~500ms).
- Store result in `previewDiscount` state.
- Update the "Total Amount" card (currently a single line at ~line 712) to render:
  - Subtotal: `KES 2,500`
  - Discount badge with description ("10% off" / "KES 500 off") in green, with the reason note if present: `− KES 500`
  - **Total: `KES 2,000`** (bold, primary)
  - Small helper text: "Discount automatically applied for this client."
- On submit, keep current re-lookup so the value is authoritative at the moment of registration (prevents stale preview).
- If no discount is found, the card looks exactly like today.

### 2. `src/components/portals/accounts/ClientDiscounts.tsx` — usage history
- Replace the simple `used` badge with richer info:
  - Status column shows badge as today.
  - Add a **"Used on"** column showing `used_at` (formatted date) and a link/popover with `used_registration_id` and `used_amount` ("Saved KES 500 on AMU-XXXX").
- For multi-use discounts (single_use = false), show "Last used: …" instead, since status stays `active`.
- Add an "All / Active / Used / Revoked" filter tab above the table so accountants can quickly view history.
- (Optional) Click a used row → opens a small dialog with registration number, parent name, total amount, discount amount. Resolved by joining `camp_registrations` on `used_registration_id`.

### 3. No DB schema changes
All required fields (`used_at`, `used_registration_id`, `used_amount`, `status`) already exist on `client_discounts` and are written by `discountService.markUsed`.

---

## Technical notes

- Live preview uses the same `discountService.findApplicable` so logic stays single-sourced.
- Debounce the email/phone watcher to avoid hitting the DB on every keystroke.
- The Paystack `amountKES` already uses the discounted `totalAmount` (HolidayCampForm line ~345) — no payment change needed.
- `campRegistrations` insert already stores `discount_id` and `discount_amount` (lines ~279-280), so the join for the history dialog is straightforward.

---

## Out of scope
- Program registrations / ground registrations / other forms (scope was "Camp registrations only" per earlier decision).
- Changing discount types or criteria.
- Notifying the client by email at the moment of redemption (current flow already sends the standard registration confirmation).
