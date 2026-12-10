# Inventory: clear test data, new Master Register layout, check-out and return rules, clickable figures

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
- Stock stays per location, as now. The register has no location, so staff pick which location the sheet belongs to before applying, exactly as an unknown sheet name works today. If a "Location" column is added to the sheet, each row goes to its own location automatically.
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

## 5. Check-out and return rules

**Checking out**

- "Assigned to" (the person given the items) is required and saved with the check-out. It shows in History and in the reports.
- Reason "Other" opens an extra field where the reason must be typed.
- Reason "Damaged / worn out" makes the note mandatory.

**Checking in (returns)**

- Check in is only possible against items that were checked out from that location. Staff pick the location, then one of its outstanding check-outs (item, quantity, who has it, date).
- The quantity expected back is what was checked out: 12 out means 12 expected back. Staff enter how many came back Good and how many Bad; the two cannot exceed what is still outstanding.
- Any Bad quantity requires a reason for the damage or wear, and is recorded against the person the items were assigned to.
- Returned Good goes back to Good stock at that location, returned Bad goes to Bad stock there.
- A check-out stays listed as outstanding, with the person's name, until everything is accounted for.
- A new "Outstanding" view lists who holds what, per location, and a "Damage by person" list shows damaged returns per assignee. Both are downloadable.

**Points I have assumed, please correct if wrong**

- New purchases still need a way in, so the current check-in for bought stock is renamed **Add new stock** and kept separate from returns. Import and Stock take also still work.
- Check-outs with the reason "Lost" or "Damaged / worn out" are write-offs and are not expected back.
- Items that get used up (crayons, glue, balloons) can be closed by staff as "Used up, not returning" with a note, so they do not stay outstanding forever.
- A return can be made in parts (for example 8 now, 4 later).
- Check-outs made before this change have no assignee and are not expected back.

## 6. Clickable figures at the top of the page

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

## 7. Checks

- Tests: check-out refuses a missing assignee, a blank custom reason and a blank damage note; a return cannot exceed what is outstanding, cannot be made without a matching check-out at that location, and a Bad return needs a reason and carries the assignee; the uploaded register parses to 90 rows with the right categories, units, damaged counts and prices; report sheets are ignored; the duplicate "Water bottle" is held; download then import returns the same data; each figure equals the total of its panel rows.
- Browser check on desktop and phone: import preview of the register, the three-sheet download, each figure's panel and its downloads, and a full check-out then part-good, part-bad return.

## Technical details

- `src/utils/inventory.ts`: new category and unit lists; unit words `pkt`, `kits`; `CountRow` gains `category`, sent in `countPayload`.
- `src/utils/inventorySheet.ts`: header detection for "Item Description", "Quantity Recorded", "Damaged Qty", "Unit Price", "Remarks", optional "Location"; skip sheets without an item column silently when they are named Summary / Priced Items / Notes; new `buildMasterRegisterWorkbook` (title rows, Master Inventory, Summary, Priced Items).
- New SQL file `supabase/legacy-sql/20261212_inventory_master_register.sql`, run once after the two earlier inventory files:
  - `inventory_bulk_count` also updates `category` and `unit` on existing items when the row supplies them.
  - `inventory_transactions` gains `assigned_to`, `checkout_id` (the check-out a return belongs to), `returned_bad` and `closed_note`; history stays insert-only.
  - `inventory_move` requires `p_assigned_to` for kind `out`, a custom reason for "Other" and a note for "Damaged / worn out"; rules are enforced in the database, not only on screen.
  - New `inventory_return(p_checkout, p_good, p_bad, p_reason, p_note)`: locks the check-out row, computes outstanding from its linked returns, rejects over-returns and a Bad return without a reason, copies `assigned_to` onto the return row, and adds to Good / Bad stock at the check-out's location. New `inventory_close_checkout` for used-up items.
  - All new functions staff-only, revoked from public and anon.
- `src/utils/inventory.ts`: pure helpers `outstandingFor`, `validateCheckout`, `validateReturn` shared by screen and tests; service gains `returnItems`, `closeCheckout` and loads open check-outs with a complete, paginated query.
- New `src/utils/inventoryStatDetails.ts` (pure: rows and totals per figure, shared by screen, exports and tests) and `InventoryStatDialog.tsx`; `InventoryManagement.tsx` cards become buttons.
- Exports reuse `xlsx` and the existing PDF helper.
- Update the Inventory Stock Sheets memory with the new layout.

## Assumptions to confirm

- The Master Inventory sheet is one store's stock, chosen at import. Say if it should instead be the combined total for all locations.
- "Damaged Qty" means Bad. Neutral stays available in the app but is not in this sheet.
- Prices are per unit (the sheet's own note 8 asks the same).
