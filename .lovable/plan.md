## Diagnosis

All three variances (Camp Registrations "today's invoices", Sales page, P&L page) share one root cause: each page picks a different date column to decide what belongs to "today".

### 1. Camp Registrations "today: 15 invoices" vs Attendance "25"

`AllRegistrationsTab` filters by `camp_registrations.created_at`. So "today + doc type = invoice" only returns registrations **created** today that happen to be invoices.
The Attendance / Daily Operations view lists today's check-ins, and each check-in converts the registration's `billing_doc_type` from `quotation` → `invoice` (setting `converted_to_invoice_at = now()`). Most of those registrations were created on earlier days, so they don't appear in "today" on All Registrations even though their invoice was effectively raised today. Also: attendance is per-child, invoices are per-registration — so even the same set produces different counts (e.g. 15 invoices ↔ 25 children).

### 2. Sales page (Daily Sales Summary) inaccurate

In `financialReportService.generateDailySalesSummary()`:
- **"Invoices" column** only counts rows from the `invoices` table by `inv.created_at`. **System-generated invoices** (from `camp_registrations` where `billing_doc_type='invoice'`) — the exact same rows that show up in InvoiceManagement and the user's "15 today" count — are **never counted**.
- **"Camp Regs" column** is bucketed by `reg.created_at`. A registration created yesterday but checked-in / billed today is attributed to yesterday.
- **"Total Revenue" card** is set to `day.paymentsAmount` (collected only), but the card label reads "Total Revenue" and the description shows a trend — users read it as billed sales, not cash collected. That mislabel is the main "inaccurate data" complaint.
- Result: Sales page understates today's invoiced sales and uses a misleading label.

### 3. P&L "today" inaccurate

`generateProfitLoss()`:
- `unpaidCampPending` and `paidCampRegRevenue` both filter `r.created_at` within range — so a registration whose invoice was raised today (via check-in) but was created earlier is excluded from today's pending.
- `totalRevenue = collected + pendingCollection` shares the same blind spot → understated.

## Plan

### A. Add a billing-event-date helper (single source of truth)

Add one helper in `financialReportService.ts`:
```
billingEventDate(reg) = reg.converted_to_invoice_at ?? reg.created_at
```
Every "today's invoice/sale" check below uses it. No DB change — `converted_to_invoice_at` already exists (migration `20260513_quotes_vs_invoices.sql`).

### B. Fix the Sales page (`generateDailySalesSummary` + `DailySalesSummary.tsx`)

In `financialReportService.generateDailySalesSummary`:

1. **Add system invoices**: for every `campRegistrations` row whose `billing_doc_type IN ('invoice','paid')`, bucket by `billingEventDate(reg)` and add to `invoicesCreated++`, `invoicesAmount += total_amount`. Keep manual invoices as today (also bucket by `inv.created_at`).
2. **Camp Regs column** stays per-creation-date (it's literally "registrations created that day"), but rename to "New Registrations" in the table header to make that clear.
3. **Stop overwriting `totalRevenue = paymentsAmount`**. Replace with two separate measures per day:
   - `billedAmount = invoicesAmount (manual + system) + quotationAmount (new quotes raised that day)`
   - `collectedAmount = paymentsAmount + paid-camp-reg revenue (matches Dashboard, already computed)`
4. Extend `DailySalesData` interface with `billedAmount` and `collectedAmount`. Keep `totalRevenue` for backward-compat but set it to `billedAmount` (matches the card label).

In `DailySalesSummary.tsx`:

5. Rename the four cards so labels match what they actually show:
   - **Total Billed** = sum of `billedAmount` (with a tooltip: "Invoices + quotations raised in this period").
   - **Collected** = sum of `collectedAmount` (replaces "Payments Collected").
   - **New Registrations** = `campRegistrations` count + `campRevenue` value (clarify wording).
   - **Daily Average** stays, but average over `billedAmount`.
6. Update the table header from "Invoices" → "Invoices Raised" and show combined system+manual count per day. Add a "Quotations" column (optional, behind feature parity with P&L) — or surface it inside the existing Invoices column with a tooltip breakdown.
7. Update the Area chart legend/series from "Total Revenue" to "Billed" so it matches the card; keep payments and camp-revenue lines on the comparison chart.

### C. Fix the P&L page

In `generateProfitLoss`:

1. Switch `unpaidCampPending` filter from `created_at within range` to `billingEventDate(reg) within range`, with the same status guards.
2. Same swap for the `paidCampRegRevenue` branch (paid registrations without a payments row).
3. Redefine the three numbers so they always tie out:
   - **Total Revenue (Billed)** = sum of `total_amount` for every camp registration whose `billing_doc_type IN ('invoice','quotation','paid')` AND `billingEventDate ∈ range` + every manual invoice with `created_at ∈ range`.
   - **Collected** = sum of completed payments with `payment_date ∈ range`.
   - **Pending Collection** = Total − Collected, clamped per-item ≥ 0 (so partial payments still count correctly).
4. Update card subtitles in `ProfitLossStatement.tsx` ("billed in period", "received in period", "still owed on items billed in period") and the CSV/PDF labels.

### D. Make Camp Registrations "today" match Accounts

In `AllRegistrationsTab.tsx`:
1. When `docTypeFilter === 'invoice'` and a date range is set, load with a broader range and client-side filter by `converted_to_invoice_at` (fallback `created_at`).
2. When `docTypeFilter === 'quotation'`, keep `created_at`. When `'paid'`, use `converted_to_invoice_at` (fallback `created_at`).
3. Add a small "Today: X invoices · Y children · KES Z outstanding" summary chip at the top, computed from the same query so the number visibly ties to InvoiceManagement, Accounts P&L, and the Sales page.

### Files to edit

- `src/services/financialReportService.ts` — add `billingEventDate` helper; fix `generateDailySalesSummary` and `generateProfitLoss`; extend `DailySalesData`; update CSV/PDF labels.
- `src/components/portals/accounts/reports/DailySalesSummary.tsx` — relabel cards, add billed vs collected, table header tweaks.
- `src/components/portals/accounts/reports/ProfitLossStatement.tsx` — card subtitles only.
- `src/components/portals/admin/camp/AllRegistrationsTab.tsx` — date-field swap per docType + summary chip.

No DB migration. No theme/layout changes.
