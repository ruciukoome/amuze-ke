# Inventory for Amuse Kenya, tracked by location

## What you get

A new **Inventory** tab in the Accounts portal that works like the Stock tab in the Foi's Kitchen POS (items, check in, check out, stock take, low-stock warnings, full history), with one addition: every quantity belongs to a location, and stock can be transferred between locations.

Other staff (for example coaches or admin at a site) can be given the tab through the existing tab-access settings, so no second copy of the screen is needed.

## The screen

```text
Inventory                                   Location: [ All | Karura | Ngong | ... ]

[ Stock value ]  [ Low or out ]  [ Items tracked ]  [ Lost / damaged this month ]

[ + Check in ]  [ - Check out ]  [ Transfer ]  [ Stock take ]  [ + New item ]

 Stock | History

 Search ....        Category: All v
 ------------------------------------------------------------------
 Archery arrows     Equipment     Karura 40 · Ngong 12     In stock
 Face paint sets    Art & craft   Karura 2  · Ngong 0      Low stock
 ...
```

- **Location switch** at the top. "All" shows each item once with its quantity per location; choosing a location shows only that store's quantities and warnings.
- **Check in**: item, location, quantity, unit cost, supplier, optional reference and note. Updates the average cost.
- **Check out**: item, location, quantity and a reason (Camp / programme use, Party or event, Team building, Lost, Damaged / worn out, Other).
- **Transfer**: item, from location, to location, quantity, note. One action moves the stock out of one store and into the other, and both show in History as a linked pair.
- **Stock take**: enter the physically counted quantity for an item at a location, with a required note; the difference is recorded.
- **Low stock**: each item has a "warn me when below" level, checked per location. Status shows In stock, Low stock or Out of stock.
- **History**: every movement with date, item, location, type, quantity, balance after, who logged it and the note; filter by location, type and losses.
- **Locations**: a small "Manage locations" dialog to add, rename or retire a store. It starts with Karura Gate F, Ngong Sanctuary and Main Store.
- **Items**: add, edit, retire. Starting categories: Activity equipment, Art & craft, Camping gear, First aid, Kitchen & snacks, Cleaning, Uniforms & merchandise, Office, Other. Units: pcs, sets, packs, boxes, kg, L, rolls.

Design follows the current staff portals: the same cards, tables, buttons, badges and green/earth/sky colours already used in Accounts, with large plain-worded buttons and no new styling.

## Rules

- Stock at a location can never go below zero; a check out or transfer larger than what is there is refused with a clear message.
- A transfer needs two different locations.
- Movements are never edited or deleted. A mistake is corrected with a stock take or a reversing entry, so history stays complete.
- An item is retired, not deleted, and only when it has no stock left anywhere.
- Only approved staff can see or change inventory.

## Left out of this first version (optional ideas)

- Uploading purchase receipts on check in (the POS has this).
- Linking stock use to a specific camp, party or booking.
- Linking check-ins to Vendors and Bills in Accounts.
- Low-stock email alerts and CSV/PDF export.

## Technical details

- Database (new SQL file in `supabase/legacy-sql/`, to be run on the project's database like the earlier ones, with grants and row-level security limited to `is_approved_staff`):
  - `inventory_locations` (name, is_active)
  - `inventory_items` (name, category, unit, reorder_level, avg_cost, supplier, is_active)
  - `inventory_stock` (item_id, location_id, quantity >= 0, unique per item and location)
  - `inventory_transactions` (item_id, location_id, kind in/out/adjust/transfer_in/transfer_out, reason, quantity, balance_after, unit_cost, supplier, reference, note, transfer_id, logged_by, logged_by_name, created_at); insert-only for staff
  - Functions `inventory_move` (in / out / stock take) and `inventory_transfer`, each one transaction with row locking, staff check, no-negative check and average-cost update, so the browser never writes quantities directly.
- Code:
  - `src/utils/inventory.ts`: pure helpers (status per location, totals, stock value, validation of moves and transfers, reasons and categories).
  - `src/services/inventoryService.ts`: throwing, paginated loads and the two function calls.
  - `src/components/portals/accounts/inventory/`: `InventoryManagement` (summary, stock list, history) plus small dialogs for item, movement, transfer and locations.
  - Register the `inventory` tab in `PortalSidebar` (Accounts) and `AccountsPortal`; it is then delegable as `ACCOUNTS:inventory`.
- Tests: `scripts/tests/inventory.test.ts` for the rules above (no negative stock, transfer needs two locations, low-stock per location, average cost, stock-take difference) and that the SQL contains the matching safeguards.
- Record one rule in `AGENTS.md`: inventory quantities change only through the two database functions, per location.
- After approval you will need to run the new SQL file once before the tab works with real data.
