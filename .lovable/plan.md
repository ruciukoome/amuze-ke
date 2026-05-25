## Reconcile P&L, Sales, and AR Aging so the four cards agree

Goal: when you pick the same date window (and optional activity filter), these four numbers tie out exactly:

- **Sales → Billed** (gross documents issued in window)
- **Sales → Collected** = **P&L → Total Revenue (Collected portion)** = **Revenue card**
- **P&L → Pending Collection** = **AR Aging → Total in window** (Current + buckets)
- **Sales Billed − Sales Collected = AR Aging Total for that window**

All work lives in `src/services/financialReportService.ts` (+ a small change in `ARAgingReport.tsx` to always pass `dateRange`, even with no activity filter). No schema, no UI redesign.

### One date rule, applied everywhere

Every card uses the **same anchor date per registration**, taken from `getRegistrationEventDates(reg)` in `src/utils/registrationDate.ts` (which already encodes the quotation/invoice/paid rules). No more mixing `payment_date` vs `converted_to_invoice_at` vs `created_at` across cards.

A registration is "in the window" iff at least one of its event dates falls in `[from, to]`.

### Fix 1 — P&L "Collected" must equal Sales "Collected"

Today `generateProfitLoss` counts collected by `payments.payment_date ∈ window`, while `generateDailySalesSummary` counts a registration's `amount_paid` when its billing-event date is in window. Same money, two windows → mismatch.

Change: both cards use the **same rule for Collected**:
```
Collected(window, activityFilter) =
  sum(reg.amount_paid)
  for every reg where:
    - reg matches activityFilter (exact label, reusing existing mapping)
    - getRegistrationEventDates(reg) intersects window
```
This is the registration-anchored rule (same as Sales today). P&L is updated to match Sales, not the other way around, because the registration anchor is what the rest of the system (Admin All page, AR Aging, Activity P&L) already uses.

### Fix 2 — P&L "Pending Collection" must equal AR Aging total (for the same window)

Today:
- P&L Pending = unpaid invoices billed in window, net of **lifetime** payments.
- AR Aging Current = unpaid invoices + **legacy `accounts_action_items` rows** with `due/created date` in window.

The `accounts_action_items` fallback double-counts and pulls in rows that the P&L doesn't see. We remove that fallback when a real `camp_registrations` row exists.

Changes in `generateARAgingReport`:
1. Build the open-AR set **only from `camp_registrations`** (the source of truth). Use `accounts_action_items` only as an enrichment (notes/contact info), never as an independent row source.
2. Anchor each row's date to `getRegistrationEventDates(reg)` — same as P&L.
3. `balanceDue = max(0, total_amount − lifetime payments)` (already done in last fix).
4. When `dateRange` is provided, keep only rows whose event date intersects the window.

In `ARAgingReport.tsx`: always pass `dateRange` to the service (not only when an activity filter is set), so the card honors the selected window in every case.

P&L `Pending Collection` is then redefined to use the **exact same query** as AR Aging total, so by construction:
```
P&L Pending Collection == AR Aging Total (Current + 1-30 + 31-60 + 61-90 + 90+)
```

### Fix 3 — Make `Billed − Collected == AR Total` true by construction

Once Fix 1 + Fix 2 are in:

- `Sales Billed`   = Σ `reg.total_amount` for regs in window  (already correct)
- `Sales Collected` = Σ `reg.amount_paid` for regs in window  (Fix 1)
- `AR Total`       = Σ `max(0, reg.total_amount − reg.amount_paid)` for regs in window (Fix 2)

Algebraically `Billed − Collected ≡ AR Total` whenever amounts are non-negative and `amount_paid ≤ total_amount`. We add a guard in the AR builder to clamp negative balances to 0 (already there) and to skip regs where `total_amount` is null/0.

### Plain-English summary the user will see in chat after the fix

> Each card now answers a clearly different question, but the math ties out:
> - **Sales Billed** — what we invoiced/quoted in this window.
> - **Sales Collected = P&L Revenue Collected = Revenue card** — what we received against regs in this window.
> - **AR Aging Total = P&L Pending Collection = Billed − Collected** — what's still owed on regs in this window.
> - Anything older shows in the 1-30/31-60/61-90/90+ buckets of AR Aging only when its event date falls in the window you selected.

### Files touched

- `src/services/financialReportService.ts`
  - `generateProfitLoss`: switch "Collected" to registration-anchored rule; redefine "Pending Collection" to equal the AR-Aging-in-window total.
  - `generateARAgingReport`: drop `accounts_action_items` as an independent row source; anchor rows to `getRegistrationEventDates`; honor `dateRange` even with no activity filter; clamp negatives.
  - `generateDailySalesSummary`: keep as-is (already registration-anchored); make sure it shares the same helper used by P&L.
  - New internal helpers: `getRegsInWindow(regs, window, activityFilter)` and `sumCollectedForRegs(regs)` so all three cards call the same code path.
- `src/components/portals/accounts/reports/ARAgingReport.tsx`
  - Always pass `dateRange` to the service (remove the `selectedActivities ? dateRange : undefined` conditional).

### Validation (you can eyeball it on 25 May 2026, filter = Mid-Term May/June)

1. Sales Collected == P&L Collected == Revenue card total.
2. P&L Pending Collection == AR Aging Total (sum of all buckets shown).
3. Sales Billed − Sales Collected == AR Aging Total.
4. Removing the activity filter: same three identities still hold.
