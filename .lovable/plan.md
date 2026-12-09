# Mobile-friendly Inventory

## Goal
Make the Inventory page comfortable to use on a phone, especially the selected stock table, while preserving its Excel-style columns, current theme and stock workflows.

## Confirmed from the page
- The stock table has 11 columns and currently sits inside two nested scrolling wrappers.
- The location controls sit side by side, with the location picker fixed at a wide width.
- Stock and History share the page, and report and spreadsheet downloads are already available.

## Changes
1. **Fit the page to the phone.** Stack location controls on small screens, let search and filters use the available width, and keep summary values and long names from overflowing.
2. **Make the stock table easy to scroll.** Preserve all columns in their existing order. Give the table readable minimum column widths and one contained horizontal scrolling area, so swiping the table reveals conditions, prices and actions without pushing the entire page sideways. Keep normal vertical page scrolling.
3. **Make actions easier to reach.** Arrange inventory and download buttons in a compact, wrapping mobile layout with comfortable touch targets. Retain existing labels and accessible names; keep every existing action available.
4. **Apply the same containment to History.** Keep the current table and filters, with readable columns and horizontal scrolling confined to the table.

## Technical scope
- Focus changes on InventoryManagement and inventory-specific table container settings; do not alter the shared table’s default behavior across other pages.
- Use existing design components and semantic colors. Preserve desktop appearance, stock calculations, location matching, imports, permissions and report contents.
- No database changes or redesign into item cards.

## Verification
- Check at 393 × 557 (your current phone view), a narrower phone, and desktop with populated inventory.
- Confirm there is no page-level horizontal overflow, the page scrolls vertically, and the table swipes through to Actions.
- Verify location selection, search, filters, History, opening a stock action, and report download remain usable.
- Run the existing inventory and inventory-report tests and check preview errors.
