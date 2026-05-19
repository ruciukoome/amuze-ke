## Goal

Distinguish **quotations** from **invoices** in the system so the company can track:
- **Quotations** — issued to clients who registered but haven't paid AND haven't attended yet (prospective/no-show tracking)
- **Invoices** — issued when an unpaid registrant is marked as attended (real receivable)
- **Paid** — fully paid registrations

A quotation auto-converts to an invoice on first attendance check-in.

## Status model

Add a derived field `billing_doc_type` per registration, computed from existing data:

```text
payment_status = 'paid'                          -> PAID
payment_status in (unpaid|partial) AND attended  -> INVOICE
payment_status in (unpaid|partial) AND not attended -> QUOTATION
```

"Attended" = at least one row in `camp_attendance` for that `registration_id`.

No schema change required for the derivation — we already have `camp_registrations.payment_status` and `camp_attendance`. We will, however, persist the document type for reporting and to support the quote→invoice transition event.

## Database changes (migration)

New migration `20260513_quotes_vs_invoices.sql`:

1. Add column `camp_registrations.billing_doc_type text` with check constraint `('quotation','invoice','paid')`, default `'quotation'`.
2. Add column `camp_registrations.quote_number text` and `invoice_number text` (nullable). Numbers generated client-side similar to existing `registration_number` pattern (`QUO-…` / `INV-…`) on creation/transition.
3. Add column `camp_registrations.converted_to_invoice_at timestamptz`.
4. Backfill:
   - `paid` → `billing_doc_type = 'paid'`
   - has attendance rows → `'invoice'`
   - else → `'quotation'`
5. Update the existing `create_accounts_action_item_on_checkin` trigger (see `20260305_auto_create_action_items_on_checkin.sql`) to also:
   - If `payment_status <> 'paid'` AND `billing_doc_type = 'quotation'`, set `billing_doc_type = 'invoice'`, stamp `converted_to_invoice_at = now()`, and assign `invoice_number` if null.
6. Add trigger on `camp_registrations` UPDATE: when `payment_status` becomes `'paid'`, set `billing_doc_type = 'paid'`.

All logic stays server-side so reporting is always consistent regardless of which client wrote the data.

## Service layer

- `campRegistrationService.createRegistration`: stamp `billing_doc_type='quotation'` and generate `quote_number` (`QUO-{base36}-{rand}`) when `payment_status` is unpaid/partial; stamp `'paid'` otherwise.
- New helper `getBillingDocType(reg, hasAttendance)` for client-side display fallback.
- `myRegistrationsService.listByEmail`: include the new columns so client-facing screens can show "Quotation #" vs "Invoice #".

## UI changes

### 1. All Registrations tab (`AllRegistrationsTab.tsx`)

- New column **"Doc Type"** between Payment and Actions, rendering a colored badge:
  - `Quotation` (muted/secondary)
  - `Invoice` (amber/warning)
  - `Paid` (success)
- New filter dropdown **"Document Type"** (All / Quotation / Invoice / Paid) alongside the existing payment filter.
- Existing Payment column unchanged.
- The badge tooltip explains the rule ("Unpaid + no attendance = Quotation; unpaid + attended = Invoice").

### 2. Attendance Marking tab

- Show a small `Quotation`/`Invoice` chip next to each unpaid registration so coaches see at check-in that an invoice will be raised.
- No new actions — the trigger handles conversion automatically.

### 3. Registration details dialog

- Show the `quote_number` and `invoice_number` (when present) and the conversion timestamp.

### 4. Public-facing (`MyRegistrations.tsx` / confirmation)

- Use the word "Quotation" (not "Invoice") for unpaid registrations, and show `quote_number`. Switch wording to "Invoice" once converted.

### 5. Reports (`CampReportsTab.tsx`)

- Add a small KPI block: Quotations outstanding (count + KES), Invoices outstanding (count + KES), Paid total.
- Lets management see prospects (quotes) vs real receivables (invoices) vs collected.

## Out of scope (call out for follow-up)

- Generating PDF quotation documents (current PDF flow only produces invoices).
- Emailing quotations automatically — current confirmation email keeps its existing copy; only the wording/number changes.
- Accounts Portal `InvoiceManagement` already filters its own `invoices` table; we are not merging the two systems in this pass.

## Files

**New**
- `public/supabase/migrations/20260513_quotes_vs_invoices.sql`

**Edited**
- `src/types/campRegistration.ts` — add `billing_doc_type`, `quote_number`, `invoice_number`, `converted_to_invoice_at`.
- `src/services/campRegistrationService.ts` — generate quote/invoice numbers and doc type on create; expose helper.
- `src/services/myRegistrationsService.ts` — include new fields.
- `src/components/portals/admin/camp/AllRegistrationsTab.tsx` — Doc Type column + filter.
- `src/components/portals/admin/camp/AttendanceMarkingTab.tsx` — quote/invoice chip.
- `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` — show numbers + conversion date.
- `src/components/portals/admin/camp/CampReportsTab.tsx` — KPI block.
- `src/pages/MyRegistrations.tsx` — quotation wording for unpaid.
