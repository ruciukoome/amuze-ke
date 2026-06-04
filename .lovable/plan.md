## Goal

In Admin → Camp Registrations → All → Edit, allow the operator to:

1. Enter a **discount** (KES) so a registration is marked **PAID** when the *discounted* total is fully paid (no more false "partial").
2. **Adjust a child's session** (half ↔ full) per date, with auto **price recalculation** for the affected dates.

Both edits must propagate everywhere the registration is read (payment status, balance due, action items / unpaid check‑ins, billing doc type quotation/invoice/paid, statements, daily ops, attendance views).

---

## UX changes — `RegistrationDetailsDialog.tsx`

Edit section ("Edit Payment Info" → rename to "Edit Registration") gains two new blocks above the existing payment block.

### A. Sessions & pricing per child

For each child, render the list of selected dates with a `half / full` toggle and the per‑date price (read‑only, auto computed). Show:

```
[Child name]  age 6–9
  Mon 14 Apr  ( ) Half  (•) Full   KES 2,500
  Tue 15 Apr  (•) Half  ( ) Full   KES 1,500
                                ─────────
                       Child subtotal  KES 4,000
```

Rules:
- Half = KES 1,500, Full = KES 2,500 (use existing per‑camp pricing source already in use for ground/online registration; do not hard‑code in the dialog — read from the same util the booking forms use).
- Changing a session recomputes that child's `price`, the registration `total_amount`, and the displayed balance instantly.
- Days array is unchanged; only `selectedSessions` (keyed map `{date: 'half'|'full'}`) and `price` change.

### B. Discount

New fields below sessions:

```
Discount (KES) [____]      Reason / Note [_______________]
Original total:  KES 7,500
Discount:       −KES 1,000
Net total:       KES 6,500
```

- `discount_amount` saved on `camp_registrations` (column already exists).
- Optional reason appended to `admin_notes` with timestamp + user.
- Payment status is now derived against **net total = total_amount − discount_amount**:
  - `amount_paid >= net_total` → **paid**
  - `0 < amount_paid < net_total` → **partial**
  - else → **unpaid**.

### C. Payment block

Reuses existing fields. Status badge and balance now use **net total**.

---

## Service / data changes — `campRegistrationService.ts`

1. New method `updateChildrenAndTotal(id, children, newTotal)` — updates `children` JSONB and `total_amount`.
2. Extend `updatePaymentWithAmount` (or add `updatePaymentWithDiscount`) to accept `discountAmount` and persist `discount_amount`; derive status from `effectiveTotal = totalAmount - discountAmount`.
3. When status becomes `paid`, also flip `billing_doc_type` to `'paid'` if a check‑in already promoted it to `'invoice'` (mirrors existing logic in `20260526_promote_quote_to_invoice_on_checkin.sql`).
4. Action items: per‑child `amount_due` recomputed from new child prices minus pro‑rated discount; mark `completed` when child fully paid against net.

No new tables needed. `discount_amount` and `discount_id` already exist on `camp_registrations`.

---

## Propagation checklist (read paths to verify)

- `myRegistrationsService.ts` — show `amount_remaining` against `total_amount − discount_amount`.
- `AllRegistrationsTab.tsx` — status pill / amount column use net total.
- `DailyOperationsView.tsx`, `AttendanceMarkingTab.tsx`, `AttendanceHistoryTab.tsx` — display net + paid.
- Accounts: action items, client statements, dashboard metrics (revenue based on `payments.amount`, outstanding based on net total).
- Email confirmations: existing send paths unchanged (no resend on edit, just toast).

---

## Out of scope

- No design changes (forms reuse existing `Input`, `Label`, `RadioGroup`, `Badge`).
- No new discount‑codes UI — this is a manual one‑off discount per registration.
- Pricing tiers for Little Forest / archery flat rates: respect existing per‑camp price lookup; do not override flat‑rate camps.

---

## Files to touch

- `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` — edit UI for sessions + discount.
- `src/services/campRegistrationService.ts` — `updateChildrenAndTotal`, discount‑aware status derivation, action‑item sync.
- `src/services/myRegistrationsService.ts` — net‑total balance.
- Light read‑side touch‑ups in `AllRegistrationsTab.tsx` (status/amount columns) if they currently ignore `discount_amount`.

No migration required.
