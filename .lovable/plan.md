

# Client Statements Tab for Accounts Portal

## Overview
Add a QuickBooks-style "Client Statements" tab to the Accounts Portal that shows only clients who have attended camp, with a full history of visits, charges, payments, and running balances. Also update Pending Collections to aggregate cumulative dues across multiple visits.

## How It Works

### Client Statements Page
- Query `camp_attendance` joined with `camp_registrations` to get all clients who have actually attended
- Group by parent (phone or email as unique identifier) to build a per-client statement
- Each client row shows: parent name, email, phone, total visits, total charged, total paid, balance due
- Clicking a client opens a detailed statement view (QuickBooks-style) showing:
  - A chronological table of all attendance dates with columns: Date, Child Name, Camp Type, Location, Amount Due, Amount Paid, Balance
  - Running balance that accumulates across visits
  - Summary header with total debits, total credits, and outstanding balance

### Cumulative Dues Logic
- When a client returns and still has unpaid balances from prior visits, the system sums all `accounts_action_items` for that parent (matched by phone or email) to show the cumulative total owed
- Pending Collections will also aggregate by parent so the accountant sees one combined row per client with total outstanding across all registrations, not just per-child per-visit

## Files to Change

| File | Change |
|------|--------|
| `src/components/portals/accounts/ClientStatements.tsx` | **New file** — Client list with search/filter, expandable detail view showing QuickBooks-style statement per client |
| `src/components/portals/AccountsPortal.tsx` | Add `'client-statements'` case routing to `ClientStatements` component |
| `src/components/PortalSidebar.tsx` | Add sidebar menu item for "Client Statements" after Pending Collections |
| `src/components/portals/accounts/PendingCollections.tsx` | Update to aggregate cumulative dues by parent (sum across all registrations for same phone/email) |

## Data Sources
- **Attendance history**: `camp_attendance` table joined with `camp_registrations` for parent info, amounts, payment status
- **Outstanding dues**: `accounts_action_items` table aggregated by parent phone/email
- No new database tables needed — all data already exists

## Statement Layout (QuickBooks-style)
- Header: Client name, contact info, statement period
- Table columns: Date | Description | Charges | Payments | Balance
- Each attendance date = a charge line; each payment recorded = a credit line
- Running balance column accumulates row by row
- Footer: Total Charges, Total Payments, Balance Due

