## Fix the three report inconsistencies + answer "where do I see today's sales?"

All three bugs live in `src/services/financialReportService.ts`. No UI, schema, or Paystack changes.

### Activity filter clarification (applies to every fix below)

The activity filter is an **exact, specific label** — e.g. `"Mid-Term Camp (May/June)"`, not the generic `"Mid-Term"`. Every fix below must filter using the exact selected value(s) from `selectedActivities` (the same array `FinancialReports.tsx` passes into each report card). No fuzzy/prefix matching, no normalization that collapses `(May/June)` / `(Oct)` / `(Feb-March)` into one bucket. Whatever mapping the rest of the file already uses to go from a `camp_type` enum to its display label (e.g. `mid-term-may-june` ↔ `"Mid-Term Camp (May/June)"`) is the single source of truth — reuse it, do not re-implement it.

### 1. Activity P&L "Outstanding" ignores the activity filter

`generatePotentialVsActual` (≈ lines 972–975) sums every row in `accounts_action_items` regardless of the selected activity. That is why Outstanding shows 959,833 for `"Mid-Term Camp (May/June)" + 25 May 2026` — it's the entire org's outstanding.

Fix: restrict `accounts_action_items` to `registration_id ∈ (camp_registrations filtered by the exact selected activity label(s) and the same date window the rest of the card uses)`. Join via `registration_id → camp_registrations.camp_type` and apply the exact-label filter — never widen `"Mid-Term Camp (May/June)"` to all mid-term variants.

### 2. Activity P&L "Actual Collected" ignores the date range

Lines ≈ 964–966 sum `total_amount` of every paid registration in the filtered activity set with no date check. That is why it shows 111,350 while P&L (same filter, same window) shows 89,350.

Fix:
- Only count a registration if its billing-event date (`getRegistrationEventDates` in `src/utils/registrationDate.ts`) falls inside `dateRange`.
- Sum `amount_paid` (not `total_amount`) so partial payments match P&L.
- Activity filter still uses the exact selected label(s).

### 3. Sales "Collected" (109,350) ≠ P&L "Collected" (89,350)

`generateDailySalesSummary` and `generateProfitLoss` use different in-window rules for the same paid registrations. P&L uses `payments.payment_date`; Sales falls back to `converted_to_invoice_at ?? created_at`, so a payment received today against a reg billed yesterday lands in different buckets.

Fix: standardize both cards on the **payments-table rule** for Collected:
```
Collected = sum(payments.amount)
  where payment_date ∈ window
    AND payments.registration_id ∈ (regs matching the exact selected activity label(s))
```
Keep **Sales Billed** (gross) on the billing-event-date rule. Label the two clearly so they can legitimately differ.

### Shared helpers introduced inside the service

- Reuse `getRegistrationEventDates(reg)` for every "is this reg in the window?" check.
- Add an internal `sumPaymentsInWindow(regIds, from, to)` — one query against `payments`, single source of truth for "Collected" across P&L, Sales, Revenue, and Activity P&L.
- Reuse the existing activity-label ↔ `camp_type` mapping already in the service.

### Validation after the fix

With filter = (`"Mid-Term Camp (May/June)"`, 25 May 2026):

- P&L Collected == Sales Collected == Revenue total
- Activity P&L Actual Collected == P&L Collected
- Activity P&L Outstanding == AR Aging total for the same exact label
- Sales Billed ≥ Collected (difference = invoiced-today, not-yet-paid)

---

## Where to look for "sales today"

Set the date filter to **Today** in Accounts → Reports → **Sales**:

| You want…                          | Card on Sales report                                            |
| ---------------------------------- | --------------------------------------------------------------- |
| Total sales today (pending + paid) | **Sales Billed** (every invoice + paid reg billed today)        |
| Paid today only                    | **Collected** (= the Revenue card total for today)              |
| Pending today only                 | **Outstanding** (= Billed − Collected for today)                |

Cross-check the underlying list in Admin → Camp → **All Registrations**, filter date = Today.

**Note:** "Pending Collection" on the Accounts dashboard is the **lifetime** AR figure (all unpaid invoices ever), not a daily number — that is intentional, because AR is a running balance. For today-only pending, use the Sales report's **Outstanding** card.
