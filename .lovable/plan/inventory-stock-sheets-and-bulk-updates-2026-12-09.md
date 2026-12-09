# Inventory: match the existing stock sheets and allow bulk updates

## What the spreadsheet contains

Three sheets, one per store: SIGIRIA (62 items), GACHIE (20 items) and NGONG SANCTUARY (40 items). Every sheet has the same columns:

```text
ITEM(S) | QUANTITY | CONDITION: GOOD / NEUTRAL / BAD | PRICE PER UNIT | TOTAL AMOUNT | DESCRIPTION | DATE UPDATED
```

Price, total and description are empty on every row today. The inventory built so far has quantity per location but no condition split, no description and no "date updated", and its starting locations (Karura Gate F, Ngong Sanctuary, Main Store) do not match the sheet names.

## What changes

### 1. Their criteria on every item
- Condition per location: each item at each location carries Good, Neutral and Bad counts. Quantity stays the total; Good is whatever is not marked Neutral or Bad, so the three always add up to the quantity.
- The stock list shows the same columns as the sheet: Item, Quantity, Good, Neutral, Bad, Price per unit, Total amount (quantity x price, calculated), Description, Date updated.
- Description is a new free-text field on the item.
- Date updated is the date that location's count of the item was last confirmed.
- A "Needs attention" filter lists items with anything in Bad, alongside the existing low-stock filter.
- Check out with reason "Damaged / worn out" takes from Bad first; a new "Change condition" action moves units between Good, Neutral and Bad without changing the quantity.

### 2. Sheets = locations
- Each sheet name is one location. On import, a sheet whose name matches an existing location is matched automatically; any other sheet shows a choice: "Create location SIGIRIA" or "Use existing location ...". Nothing is guessed, so Sigiria can be linked to Karura Gate F or kept as its own store.
- The same item on several sheets (for example Arrows at Gachie and Ngong, Tents at all three) becomes one item with a separate quantity and condition at each location. Names are matched ignoring capitals, spaces and a trailing "s" ("FIRST AID KIT" = "First aid kits"); the preview shows every match and staff can un-link one.

### 3. Bulk updates, three ways
- Import spreadsheet: upload a workbook in this exact layout. A preview lists, per sheet, new items, changed quantities, unchanged rows and rows that need a decision. Nothing is saved until "Apply".
- Download current stock: produces a workbook in the same layout, one sheet per location, so staff can keep working the way they do now, edit it and upload it again.
- Bulk count on screen: pick a location and get one editable table of all its items (Quantity, Good, Neutral, Bad), then save the whole count in one go.

All three save through the same route as a stock take: each changed row is written to the history with the old and new numbers, and a whole sheet either saves completely or not at all.

### 4. Rules for the awkward rows found in this file
- Condition numbers smaller than the quantity (Helmets 24 with 9 Bad): the rest counts as Good.
- Condition numbers larger than the quantity (Dodgeballs 5 with 4 Good and 5 Bad): row is held for staff to correct in the preview.
- Quantity that is not a number (ROCKS and REAM "AVAILABLE", CRAYONS "2 PACKS", BEADS blank): "2 PACKS" is read as 2 with the unit packs; the others are held for staff to type a number or skip.
- Same item twice on one sheet (Tents twice on SIGIRIA): held for staff to merge or rename.
- An item missing from an uploaded sheet is left as it is, never set to zero. Zero must be typed.
- Empty price leaves the existing price alone.
- Category is not in the sheet: new items get "Other" and can be changed in the preview or later.

## Order of work
1. Database: condition counts and last-counted date per location, description on items, and one bulk-count routine.
2. Rules and tests: name matching, condition arithmetic, row checks, sheet reading and writing.
3. Screens: new columns, Change condition, Bulk count, Import with preview, Download.
4. Check with the uploaded file in the browser: 122 rows across three sheets, with the held rows listed above.

## Technical details
- New SQL file in supabase/legacy-sql/ (run once after the existing inventory file): `inventory_stock` gains `qty_neutral`, `qty_bad` (both >= 0, sum <= quantity) and `last_counted_at`; `inventory_items` gains `description`; `inventory_transactions` gains condition-after columns and a `batch_id`.
- `inventory_bulk_count(p_location, p_rows jsonb, p_note, p_name)`: staff check, row locks, creates missing items by normalised name, sets quantity and condition, writes one `adjust` history row per changed line with a shared `batch_id`, all in one transaction. `inventory_move` and `inventory_transfer` are extended to keep condition counts valid (transfers move a chosen condition, default Good). Stock tables stay read-only to the browser.
- `src/utils/inventory.ts`: `normalizeItemName`, `conditionSplit`, `validateCountRow`, `parseQuantityCell`, `diffCount`. `src/utils/inventorySheet.ts`: read and write the workbook layout (header on row 1, condition sub-header on row 2, merged CONDITION cell).
- UI in `src/components/portals/accounts/inventory/`: `InventoryImportDialog`, `InventoryBulkCountDialog`, extra table columns; no theme changes.
- Tests in `scripts/tests/inventory.test.ts` use the rows above as cases.

## Optional ideas
- Import the uploaded file as the opening stock right after this is built.
- A printable count sheet per location for the weekly check.
