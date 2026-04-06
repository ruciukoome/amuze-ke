# Data Explorer for Accounts & Finance Portal

## What This Adds

A new **"Data Explorer"** tab in the Accounts sidebar that gives the finance team a visual query builder to explore financial data across multiple tables. Instead of writing SQL, users pick tables, select columns, apply filters, join related tables, and export results — all through a UI.

## How It Works

The user flow:

1. Select a **primary table** from a dropdown (e.g., camp_registrations, payments, invoices, expenses, budgets, vendors, accounts_action_items)
2. Optionally **join** related tables (e.g., camp_registrations + payments on registration_id)
3. **Pick columns** to display via checkboxes
4. **Add filters** (column, operator, value) — supports =, !=, >, <, contains, date ranges
5. **Run query** — results render in a paginated table
6. **Export** results as CSV or PDF

## Technical Details

### New Files

`**src/components/portals/accounts/DataExplorer.tsx**`

- Main component with three sections: Query Builder (left/top), Results Table (right/bottom)
- State: selectedTable, selectedJoins, selectedColumns, filters, results, loading
- Uses Supabase JS client to build queries dynamically:
  ```
  supabase.from(table).select(columns.join(','))
    .eq/gte/lte/ilike(filter.column, filter.value)
  ```
- For joins: uses Supabase's foreign-key select syntax (e.g., `*, payments(*)`)
- Paginated results (50 rows per page)
- CSV export via blob download; PDF via jsPDF

`**src/lib/dataExplorerSchema.ts**`

- Defines the available tables and their columns/types for the UI:
  ```
  { name: 'camp_registrations', label: 'Camp Registrations',
    columns: [{ key: 'id', label: 'ID', type: 'uuid' }, { key: 'child_name', ... }],
    joins: [{ table: 'payments', on: 'registration_id', label: 'Payments' }] }
  ```
- Tables exposed: camp_registrations, payments, invoices, expenses, budgets, accounts_action_items, vendors, bills
- This schema is hardcoded (not introspected) to control exactly what data the finance team can access

### Edited Files

`**src/components/portals/AccountsPortal.tsx**`

- Add `case 'data-explorer': return <DataExplorer />;`

`**src/components/PortalSidebar.tsx**`

- Add `{ id: 'data-explorer', label: 'Data Explorer', icon: Database, description: 'Query and explore financial data across tables with custom filters and joins' }` to the ACCOUNTS tab list

### Query Building Logic

- Supabase's `.select()` supports relational queries via foreign keys, so joins like `camp_registrations → payments` work as nested selects
- For tables without foreign key relationships in the generated types, we use the `(supabase as any).from()` pattern already established in the codebase
- Filters are applied dynamically using `.eq()`, `.gte()`, `.lte()`, `.ilike()`, `.neq()` based on operator selection
- Results are flattened for display (nested join data gets column-prefixed)

### Security

- Only accessible to ACCOUNTS, ADMIN, and CEO roles (enforced by portal routing)
- Read-only queries only (SELECT) — no mutations
- Existing RLS policies on each table control row-level access