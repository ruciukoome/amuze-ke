## Goal

Two additions to the Accounts portal:

1. **Receipts**: upload receipt files against expenses, plus a "Receipts Inbox" for unmatched uploads that can be linked to an expense later.
2. **Till Reconciliation**: reconcile recorded payments against M-Pesa till takings and physical cash drawer takings, with daily / monthly / yearly views.

No design system changes. All work goes into existing Accounts tabs (Expenses) and one new tab (Till Reconciliation).

---

## 1. Receipt upload & matching

### Storage
- New Cloud Storage bucket `expense-receipts` (private). Allowed types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`. Max ~10 MB.
- RLS: only authenticated users (Accounts/Admin) can read/write.

### Schema
- `expenses.receipt_url` already exists — reuse it.
- New table `public.receipt_uploads` for the inbox (unmatched / multi-receipt support):
  - `id`, `file_url`, `file_name`, `mime_type`, `file_size`
  - `uploaded_by`, `uploaded_at`
  - `vendor_hint` (text, optional)
  - `amount_hint` (numeric, optional)
  - `receipt_date` (date, optional)
  - `notes` (text)
  - `expense_id` (uuid, nullable → matched)
  - `matched_at`, `matched_by`
  - `status`: `unmatched` | `matched` | `archived`

### UI changes — `ExpenseManagement.tsx`
- In Create / Edit Expense dialog: add a **Receipt** field
  - Drag-drop / file picker → uploads to bucket → stores public-signed URL in `receipt_url`.
  - Preview thumbnail (image) or file-name pill (PDF) with "View" and "Remove" buttons.
- In the expenses table: replace the `Receipt` icon column with a clickable thumbnail / "View receipt" link when `receipt_url` is set; otherwise show "Attach" button that opens a small upload popover and saves `receipt_url` on that row.
- Filter chip: "Missing receipt".

### New sub-tab — Receipts Inbox (inside Expenses page, tabs `Expenses` / `Receipts Inbox`)
- Upload zone (multi-file).
- Table of uploads with thumbnail, file name, uploaded date, hints, status.
- Each row has a **Match to expense** action → dialog with searchable expense list (by date range ±14d, vendor, amount). On confirm: sets `expenses.receipt_url = file_url`, sets `receipt_uploads.expense_id` and status `matched`.
- "Create expense from receipt" action → opens the existing Create Expense dialog pre-filled with hints and the uploaded file URL.
- Unmatched count badge on the tab.

### Service
- New `src/services/receiptService.ts` with: `uploadFile`, `listUploads`, `matchToExpense`, `unmatch`, `archive`.

---

## 2. Till Reconciliation (new tab)

New sidebar entry under Accounts: **Till Reconciliation** (`till-reconciliation`).
Renders a single page with two streams (M-Pesa Till, Cash Drawer) and a period switcher (Day / Month / Year).

### Schema
- `public.till_statements` — daily declared totals per stream:
  - `id`, `statement_date` (date), `stream` (`mpesa` | `cash`)
  - `declared_total` (numeric) — what the till/operator says was collected
  - `reference` (text, e.g. M-Pesa till statement ref or shift name)
  - `notes`, `created_by`, `created_at`, `updated_at`
  - Unique on `(statement_date, stream)`.
- `public.till_reconciliations` — locked recon snapshots per period:
  - `id`, `period_type` (`day`|`month`|`year`), `period_start`, `period_end`, `stream`
  - `system_total`, `declared_total`, `variance`, `status` (`open`|`reconciled`|`disputed`), `reconciled_by`, `reconciled_at`, `notes`.

### Data sources
- **System totals (M-Pesa)**: sum of `payments` where `payment_method = 'mpesa'` (and existing camp registration payments paid via M-Pesa) within period.
- **System totals (Cash)**: sum where `payment_method in ('cash','cash_ground')`.
- Reuses existing `payments` table + camp registration payment rows used by `PaymentManagement` and reports.

### UI — `TillReconciliation.tsx`
- Period switcher: **Day | Month | Year**, with date / month / year picker.
- Two cards side-by-side: **M-Pesa Till** and **Cash Drawer**, each showing:
  - System Total (from payments)
  - Declared Total (editable input → upserts `till_statements` for the selected day; for month/year shows aggregate of daily declarations, read-only)
  - Variance (declared − system) with green/amber/red badge
  - "Mark as reconciled" button → writes a row to `till_reconciliations`
- Below: drill-down table of payments contributing to the system total (date, ref, payer, amount, source).
- History table: previous reconciliations with status badges and variance, filterable by stream.
- Export CSV button per period.

### Service
- New `src/services/tillReconciliationService.ts`: `getSystemTotals(stream, period)`, `upsertDeclaredTotal`, `getDeclaredTotals`, `createReconciliation`, `listReconciliations`.

---

## Files

**New**
- `public/supabase/migrations/20260512_receipts_and_till.sql` — bucket, `receipt_uploads`, `till_statements`, `till_reconciliations`, RLS.
- `src/services/receiptService.ts`
- `src/services/tillReconciliationService.ts`
- `src/components/portals/accounts/ReceiptsInbox.tsx`
- `src/components/portals/accounts/TillReconciliation.tsx`

**Edited**
- `src/components/portals/accounts/ExpenseManagement.tsx` — receipt field in dialog, attach/view in table, wrap page in tabs (Expenses / Receipts Inbox).
- `src/components/portals/AccountsPortal.tsx` — route `till-reconciliation` → `TillReconciliation`.
- `src/components/PortalSidebar.tsx` — add "Till Reconciliation" item to Accounts sidebar.

No changes to design tokens, colors, fonts, or shared components.

---

## Out of scope

- Automated M-Pesa API ingestion (declared totals are entered manually or via CSV paste in a later iteration).
- OCR auto-extraction from receipts (hints are manual).
- Multi-currency.
