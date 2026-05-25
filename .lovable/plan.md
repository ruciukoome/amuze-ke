## Fix: revert "Collected" to payment-date, make AR Aging the single source for "Pending"

You're right — my last change broke a number that was already correct. **Sales Collected = 109,350** is the truth (15 payments received in the window). I'll roll back the P&L definition of "Collected" so it matches, drop the `created_at` fallback in AR Aging, and tie "Pending Collection" to AR Aging exactly.

### Rule (one per card, applied consistently)

| Card | Anchor | Formula |
|---|---|---|
| Sales → Collected | `payment_date` in window | sum of `payments.amount` (completed) in window + paid regs (billing date in window) without a payments row |
| **P&L → Collected** | **same as Sales** | **= Sales Collected (109,350)** |
| **P&L → Pending Collection** | **= AR Aging Total in window** | by construction |
| AR Aging | registration event date (camp regs) or invoice due date (manual) | unpaid balance, bucketed by `today − refDate` |

### Changes — `src/services/financialReportService.ts`

1. **`generateProfitLoss`** — replace the registration-anchored Collected logic with payment-date logic:
   - Camp Collected = `sum(payments.amount)` where `status = 'completed'` AND `payment_date ∈ window` AND (`registration_id` links to a camp reg OR `source === 'camp_registration'`), respecting activity filter via the linked registration.
   - Plus the existing "paid reg without payments row" fallback (bucketed by billing date in window) to match Sales exactly.
   - Manual invoices Collected: unchanged (sum `amount_paid` on invoices created in window).
   - **Pending Collection** = call the same in-window AR Aging builder and use its `total`. This guarantees `P&L Pending == AR Aging Total`.

2. **`generateARAgingReport`** — drop the `created_at` fallback so AR Aging is never anchored to a creation date:
   - Line 387 currently: `eventDates[0] || converted_to_invoice_at || created_at || today`. Change to: `eventDates[0] || converted_to_invoice_at`. If neither exists, **skip the row** (no fallback to `created_at` / `today`).
   - Window filter already responds to `dateRange` — keep as is.

### What you'll see on 25 May 2026, filter = Mid-Term May/June

- Sales Collected = **109,350**
- P&L Collected = **109,350** (no longer 95,350)
- P&L Pending Collection = AR Aging Total (whatever that window contains, both numbers move together)
- AR Aging still filters by date and activity
- `Billed − Collected` no longer claimed to equal AR Total (it's a different window of money — I'll stop implying that identity in the chat)

### Files touched

- `src/services/financialReportService.ts` — `generateProfitLoss` + small edit in `generateARAgingReport`
- `.lovable/plan.md` — update to reflect the new (correct) reconciliation rule

No UI changes, no schema changes.
