# Clear, QuickBooks-style client statements

## Goal
Replace the vague statement ledger with an account statement that clearly explains what the family was charged for, which child visits each charge covers, what payments were received, and what remains due.

The statement will cover the client’s full account history by default. Charges and their covered visits will be linked rather than treating every visit as a separate charge.

## Confirmed problems in the current statement

- The downloaded Chloe Mukai statement lists 36 check-ins with blank Charges and Payments columns, then places three KES 52,500 charges on 28 August. This makes the running balance stay at zero throughout the visit history and jump to KES 157,500 only at the end.
- The current page dates a charge using the pending-collection item’s creation date, not the invoice or registration date.
- It fetches only payment amount and creation time, then combines payments by registration. It does not show each payment’s own date, method, reference, or status.
- It does not load invoice numbers, registration numbers, invoice due dates, or payment terms, although those fields exist in the project’s invoice, registration, and payment records.
- The sample workbook expects an account summary, transaction/reference details, due dates, separate credits, running balances, ageing, and payment information. The current PDF supplies only Date, Description, Charges, Payments, and Balance.

## Implementation

### 1. Build one reliable statement ledger

For every family, combine the existing account records into chronological transaction groups:

- **Charge header:** invoice or registration date, invoice/registration number, programme, child, amount charged, due date, and running balance.
- **Covered visits:** child name, attendance date, programme, and location shown directly beneath the related charge. These rows are informational and do not change the balance.
- **Payment rows:** one row per completed payment using its actual payment date, method, payment reference, amount, and linked invoice/registration.
- **Refund or credit rows:** include only values supported by existing records and apply the correct effect to the running balance. Do not invent adjustments when no source record exists.

Use registration ID plus child name to link pending-collection charges and visits. Use registration and invoice IDs to link invoices and payments. Preserve explicit warnings where a charge cannot be resolved.

### 2. Correct dates, references, and balances

- Use the invoice/registration date for a charge instead of the pending-collection creation date when available.
- Use invoice due dates and payment terms when an invoice exists; otherwise show a clear dash rather than a fabricated due date.
- Display invoice number first, then registration number as the fallback reference.
- Calculate the running balance once over the ordered financial transactions: opening balance + charges - payments - valid credits.
- Keep informational visit rows at the balance produced by the preceding financial transaction.
- Keep signed credit balances visible rather than changing them to zero.

### 3. Improve the on-screen statement

Add a concise account header containing:

- Amuse Kenya details from Company Configuration
- client name, email, phone, children, and account/reference identifier
- statement date and full-history statement period

Replace the current summary with:

- Opening Balance
- Charges / Invoices
- Payments Received
- Credits / Adjustments, when supported
- Amount Due or Account Credit

Use a detailed table with:

- Date
- Transaction / Reference
- Description
- Due Date
- Charges
- Payments
- Credits
- Running Balance

Visually nest the covered visits under their charge while preserving the existing design system and horizontal scrolling on smaller screens.

### 4. Make PDF, print, and spreadsheet downloads match

- Rebuild the individual PDF and print layout using the same account header, summary definitions, transaction groups, references, due dates, and running balances as the screen.
- Replace the misleading CSV-style “Excel” information with a real `.xlsx` client statement based on the supplied workbook structure.
- Include a Transactions sheet so the exported calculations and source rows are easy for accounts staff to audit.
- Keep Download All, but generate each family’s section from the same shared statement data so totals cannot differ between screen and download.
- Repeat table headings on new PDF pages and keep totals outside transaction rows, preventing the current split where the final charges appear separately on page two.

### 5. Add ageing and payment guidance only from real data

- Add Current, 1–30, 31–60, 61–90, and Over 90 Days totals for unpaid invoice balances with known due dates.
- Keep balances without a known due date separate from ageing rather than assigning an arbitrary age.
- Show payment instructions only when saved company/payment settings provide them; otherwise omit that section.

## Technical details

- Refactor statement creation into shared typed helpers used by the screen, PDF, print, XLSX, and Download All paths.
- Expand the current queries to load registration numbers and dates, invoice number/date/due date/terms, and complete payment fields including `payment_date`, `payment_method`, `payment_reference`, and `status`.
- Use timezone-safe local-date parsing for date-only invoice and payment fields.
- Add an XLSX library only if the project does not already include one; generate formulas for totals and running balances, then verify the workbook has no formula errors.
- No database migration is planned because the required core fields already exist. Missing historical references or due dates will remain visibly unavailable.

## Verification

- Recreate Chloe Mukai’s statement and confirm the KES 157,500 charges are attached to identifiable charge records, with Takuma, Issa, and Kaito’s covered visits beneath them.
- Confirm completed payments appear as separate dated rows with references and reduce the running balance once each.
- Confirm screen, PDF, print, XLSX, and Download All totals agree exactly.
- Check a fully paid family, a partially paid family, a family with multiple children, a credit/refund case, and a record with no invoice due date.
- Inspect every PDF page and XLSX sheet for clipped text, broken page continuation, formula errors, and incorrect ordering.
