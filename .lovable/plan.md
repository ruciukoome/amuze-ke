

# Fix Client Statement Calculation Bugs

## Problem Summary
Three interrelated bugs cause nonsensical statements:
1. **Per-day charging**: Each attendance day creates a charge line with the full child/registration price, massively inflating totals
2. **Dual data sources for balance**: The ledger running balance (charges − payments) disagrees with the Totals row (from `accounts_action_items`)
3. **Child price fallback**: When child name matching fails, the fallback uses `total_amount` (all children combined) as a single child's price

## Solution

### Core Concept Change
A statement should show **one charge per child per registration**, not one charge per attendance day. Attendance days should appear as informational check-in lines (no monetary value), and the charge should appear once when the registration is first seen.

### File: `src/components/portals/accounts/ClientStatements.tsx`

**Step 1 — Fix data mapping (lines 162-202)**
- Keep all attendance records for visit tracking, but set `amount_due` to 0 for repeat attendance under the same registration+child combo
- Only the **first** attendance record per (registration_id + child_name) carries the charge amount
- Use a `Set` to track seen combos: `"${att.registration_id}::${att.child_name}"`
- Fix child price fallback: divide `total_amount` by number of children in the registration instead of using the full amount

**Step 2 — Fix `buildStatementLines` (lines 71-113)**
- Charge lines: only emit a charge line for records where `amount_due > 0` (the first attendance per registration+child)
- Attendance lines: for subsequent days of the same registration+child, show an informational row like "Alia — check-in (mid-term-feb-march)" with charges = 0, payments = 0 (no balance impact)
- Payment lines: keep current deduplication logic (once per registration_id)

**Step 3 — Unify the Totals row with the ledger**
- Remove the disconnect: the Totals row balance should equal the final running balance from the ledger, not `client.balanceDue` from action items
- Show action items outstanding separately as a note/badge if it differs, but the statement itself must be internally consistent
- In `clientSummaries` computation (lines 283-343): compute `totalCharged` by summing only the first-occurrence charges (not every attendance), and `totalPaid` from payment lines

**Step 4 — Fix child amount fallback (line 174-176)**
- When child name match fails, divide `total_amount` by the number of children in the registration JSON array
- e.g., `childAmount = Number(reg.total_amount) / Math.max(1, children.length)`

**Step 5 — Update PDF/CSV/Print exports**
- The exports already use `buildStatementLines` and `client.totalCharged/totalPaid/balanceDue`, so they will automatically be correct once the above fixes are in place
- No separate changes needed

## Expected Results After Fix

| Client | Before | After |
|--------|--------|-------|
| Aziza (2 kids, 2 days) | Charges 6,000 | Charges 3,000 (1,500 × 2 children, once each) |
| Alexandra Bean (3 kids, 2 days) | Charges 30,000, Balance 0 contradiction | Charges 15,000, Balance matches ledger |
| Betelhem (3 kids, 1 day) | Charges 16,500, Balance 49,500 | Charges 16,500, Balance = charges − payments (consistent) |
| Chloe Mukai (3 kids, 5 days) | Charges 187,500 | Charges 37,500 (12,500 × 3 children, once each) |

## Technical Details

Changes are confined to `ClientStatements.tsx`:
- Data mapping section (~lines 162-202): add seen-combo tracking, fix fallback division
- `buildStatementLines` function (~lines 71-113): separate charge lines from check-in lines
- `clientSummaries` useMemo (~lines 283-343): compute totals from deduplicated charges
- Totals row in PDF/table footer: use ledger-derived balance instead of action items balance

