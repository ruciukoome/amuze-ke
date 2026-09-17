# Fix the blank Account Summary values in the Excel statement

## What is happening

In the downloaded Excel statement, the Account Summary labels (Opening Balance, Charges / Invoices, Payments Received, Credits / Adjustments, Amount Due) appear with empty value cells beside them.

The values are written twice. First the real amounts are placed next to each label, then those five cells are overwritten with formula-only cells that carry no stored result — and the formula text is written with an extra leading `=`, which makes it invalid. Excel therefore shows nothing in those cells.

## Are the fields needed?

Yes — keep all five. They are the standard account-statement summary shown in the sample workbook, and they also appear on screen, in the PDF and in the print view. For most families Opening Balance and Credits / Adjustments will legitimately read `-` (zero), which is expected on a statement rather than a gap. Removing them would make the Excel file disagree with the other formats.

## Fix

- Write the actual calculated amounts into the five summary cells so the numbers are always visible, even before Excel recalculates.
- Attach the cross-sheet formulas correctly (no duplicated `=`) so the summary still recalculates from the Transactions sheet when the source rows change, and mark the workbook to recalculate on open.
- Apply the same correction to the running-balance formulas in the Transactions sheet so each row shows a value immediately as well as staying formula-driven.
- Keep the currency format that renders zeros as `-`.

## Verification

- Regenerate a statement workbook, recalculate it, and confirm the five summary cells and every running balance show numbers with no formula errors.
- Confirm the Excel Amount Due matches the on-screen, PDF and print totals for a fully paid family, a partly paid family and a credit-balance family.
