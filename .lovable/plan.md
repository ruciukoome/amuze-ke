

# Update Accounts Dashboard: Total Revenue & Outstanding Amount

## Understanding the Request

The user clarified the metrics terminology:
- **Paid Revenue** (camp analytics) = money already paid by registered clients
- **Total Revenue** (camp analytics) = total amount from all registrations (attended or not)
- **Total Outstanding** (Pending Collections) = money owed by clients who attended but didn't pay
- **Outstanding** (camp analytics) = all outstanding amounts (attended + not attended)

The user wants the Accounts Dashboard's **Total Revenue** card to combine:
1. **Paid invoices** (from `payments` table, already there)
2. **Paid Revenue** from camp registrations (from `camp_registrations` where `payment_status = 'paid'`)

And add a new **Total Outstanding** card sourced from the Pending Collections data (`accounts_action_items` with `status = 'pending'`).

## Changes

### File: `src/components/portals/accounts/AccountsDashboard.tsx`

1. **Fetch camp registration paid revenue** — add a query to `camp_registrations` for records with `payment_status = 'paid'` to get the camp paid revenue total
2. **Update Total Revenue calculation** — combine paid invoices amount + camp paid revenue (deduplicating where possible by using camp revenue as the primary source since invoices may be generated from registrations)
3. **Add "Total Outstanding" card** — a new 5th summary card using the `accounts_action_items` pending amount (already fetched as `pendingCollectionsAmount`), replacing or alongside the current "Due Amount" card
4. **Restructure the grid** to accommodate 5 cards (or replace "Due Amount" with "Total Outstanding" since they serve similar purposes but from different sources)

### Approach
- The current "Due Amount" card shows outstanding invoices. Replace it with "Total Outstanding" from Pending Collections, which specifically tracks clients who attended but didn't pay.
- For Total Revenue: fetch `camp_registrations` with `payment_status = 'paid'`, sum their `total_price`, and add to the existing paid invoices total. To avoid double-counting, use the camp registration paid revenue as the base and only add invoice payments that aren't linked to camp registrations.
- Add `campPaidRevenue` and `totalOutstanding` to the `DashboardData` interface.

### Data Flow
- **Total Revenue** = Camp paid revenue (from `camp_registrations` where paid) + Paid invoice amounts (non-camp invoices)
- **Total Outstanding** = Sum of (`amount_due - amount_paid`) from `accounts_action_items` where `status = 'pending'` (already computed as `totalPending` in PendingCollections)

