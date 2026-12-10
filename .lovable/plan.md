# Inventory: clear test data, new Master Register layout, clickable figures

## 1. Command to clear the test inventory

Run this once on the live database. It removes every item, all stock and the whole movement history. Locations are kept. It cannot be undone.

```sql
BEGIN;
TRUNCATE TABLE
  public.inventory_transactions,
  public.inventory_stock,
  public.inventory_items;
COMMIT;
```

To also remove the test locations (for example ones created while trying the import), run this instead:

```sql
BEGIN;
TRUNCATE TABLE
  public.inventory_transactions,
  public.inventory_stock,
  public.inventory_items,
  public.inventory_locations;
INSERT INTO public.inventory_locations (name)
VALUES ('Karura Gate F'), ('Ngong Sanctuary'), ('Main Store');
COMMIT;
```

Nothing else in the system (bookings, accounts, vendors) is linked to these tables, so nothing else is affected. This command is yours to run; the build does not run it.

## 2. What the new register contains

Read from `Amuse_Kenya_Master_Inventory_Register.xlsx`:

- **Master Inventory** (the data sheet, 90 rows): No., Category, Item Description, Quantity Recorded, Unit, Damaged Qty, Unit Price (KSh), Remarks.
- **Summary** (report): number of lines, lines with damage, total damaged units, priced items subtotal, lines per category.
- **Priced Items** (report): item, quantity, unit price, total, remarks, grand total.
- **Notes**: free-text notes.

Differences from the earlier workbook: one data sheet instead of one sheet per location; a Category and a Unit column; one "Damaged Qty" column instead of Good / Neutral / Bad; seven new category names; units pcs, sets, pkt, kits.

## 3. Import in the new layout

- **Import spreadsheet** reads the Master Inventory sheet as it is. Summary, Priced Items and Notes are recognised as reports and ignored, never offered as locations.
- Column mapping: Item Description to item name, Category to category, Unit to unit, Quantity Recorded to quantity, Damaged Qty to Bad (the rest counts as Good), Unit Price to price, Remarks to description.
- The register has no location, so staff pick which location the sheet belongs to before applying, exactly as an unknown sheet name works today. If a "Location" column is added to the sheet later, each row goes to its own location automatically.
- Category and unit are saved for new items and updated on existing ones when the sheet states them.
- The seven categories from the register replace my earlier suggested list, and "pkt" and "kits" are added as units.
- Rows the system cannot safely read are held for staff to fix or skip, as today. In this file that is "Water bottle", which appears twice (7 under Safety and 7 under General Equipment). Staff choose: rename one, or skip one.
- "Football: 2 good, remaining 4 not specified" is imported as 6 with no damage and the remark kept, since the sheet gives no damaged number.
- The preview, "New / Will change / No change" badges and Apply stay as they are. The old three-sheet layout still imports.

## 4. Download in the new layout

**Download stock sheet** produces the same workbook shape:

- **Master Inventory**: same columns and titles, filled from the current records for the selected location (with a Location column added when "All locations" is selected, so it can be re-imported).
- **Summary**: the same four figures and the lines-per-category table, calculated from the Master Inventory rows.
- **Priced Items**: every item that has a price, with totals and a grand total.

Sheets 2 and 3 are always produced from the records, never typed by hand. The PDF report stays.

## 5. Clickable figures at the top of the page

Each of the four figures becomes a button that opens a panel listing exactly the records behind it, with a download:

| Figure | Panel shows |
| --- | --- |
| Stock value | Priced items with quantity, unit price and total; the total equals the figure. Unpriced items are listed separately so it is clear why they add nothing. |
| Low or out | Each item that is low or out, with quantity, warning level and location. |
| Items tracked | All tracked items with category, unit and quantity. |
| Lost / damaged this month | Each lost or damaged check-out this month: date, item, location, quantity, value, who logged it. |

- Figures follow the selected location, as now.
- Each panel has **Download Excel** and **Download PDF**; the files contain the same rows and total as the panel.
- The cards keep their current look; they only gain a pointer and keyboard focus.

## 6. Checks

- Tests: the uploaded register parses to 90 rows with the right categories, units, damaged counts and prices; report sheets are ignored; the duplicate "Water bottle" is held; download then import returns the same data; each figure equals the total of its panel rows.
- Browser check on desktop and phone: import preview of the register, the three-sheet download, each figure's panel and its downloads.

## Technical details

- `src/utils/inventory.ts`: new category and unit lists; unit words `pkt`, `kits`; `CountRow` gains `category`, sent in `countPayload`.
- `src/utils/inventorySheet.ts`: header detection for "Item Description", "Quantity Recorded", "Damaged Qty", "Unit Price", "Remarks", optional "Location"; skip sheets without an item column silently when they are named Summary / Priced Items / Notes; new `buildMasterRegisterWorkbook` (title rows, Master Inventory, Summary, Priced Items).
- New SQL file `supabase/legacy-sql/20261212_inventory_master_register.sql`: `inventory_bulk_count` also updates `category` and `unit` on existing items when the row supplies them. Must be run once after the two earlier inventory files.
- New `src/utils/inventoryStatDetails.ts` (pure: rows and totals per figure, shared by screen, exports and tests) and `InventoryStatDialog.tsx`; `InventoryManagement.tsx` cards become buttons.
- Exports reuse `xlsx` and the existing PDF helper.
- Update the Inventory Stock Sheets memory with the new layout.

## Assumptions to confirm

- The Master Inventory sheet is one store's stock, chosen at import. Say if it should instead be the combined total for all locations.
- "Damaged Qty" means Bad. Neutral stays available in the app but is not in this sheet.
- Prices are per unit (the sheet's own note 8 asks the same).
