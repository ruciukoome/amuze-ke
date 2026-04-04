

# Budget & Expenses Improvements + Enhanced P&L Reporting

## What Changes

### 1. Activity-Based Categories (Budget & Expenses)
Replace hardcoded category dropdowns in both Budget and Expense forms with categories matching the organisation's actual activities/events. Add "Kitty" and "Others" — when "Others" is selected, show a text input for a custom category name (auto-capitalised: first letter uppercase, rest lowercase).

**New categories list:**
- Mid-Term Camp
- Easter Camp
- Summer Camp
- End Year Camp
- Day Camps
- Little Explorers
- Kenyan Experiences
- Homeschooling
- Archery
- Birthday Parties
- Corporate Events
- Kitty
- Others (shows custom input)

### 2. "Others" Option for Department
Add "Others" to the department dropdown in both Budget and Expense forms. When selected, show a text input with the same smart capitalisation behavior.

### 3. Expenses Linked to Budgets (Required)
Make the "Link to Budget" field **required** instead of optional in the Expense form. Only active budgets will be shown. When an expense is approved, auto-update the linked budget's `spent_amount`. This enforces that every expense is tracked against a budget allocation, enabling over/under-budget analysis.

The expense category and department will auto-fill from the selected budget to maintain consistency.

### 4. Enhanced P&L with Activity Breakdown + Potential vs Actual Revenue
Add a new report view in the Reports tab: **Activity P&L**. This shows:
- **Revenue by activity/event**: breaks down camp registration revenue by `camp_type`
- **Expenses by activity**: matches budget category expenses to activities
- **Per-activity profit/loss**: revenue minus expenses per activity
- **Potential vs Actual revenue**: "If all registrations were fully paid" vs "actual amount collected"
- Filterable by date range (uses existing date picker)

Also add a **Potential vs Actual** summary card to the existing P&L Statement showing:
- Total charged (all registrations)
- Total collected (actual payments)
- Outstanding amount
- Collection rate percentage

This analysis will also appear as summary cards on the Accounts Dashboard.

## Technical Details

### Files to Edit

**`src/components/portals/accounts/BudgetManagement.tsx`**
- Replace `categories` array with activity-based list + Kitty + Others
- Add `customCategory` state; show Input when "Others" selected with auto-capitalise handler
- Same for departments: add "Others" + `customDepartment` state
- On save: use custom value if "Others" was selected

**`src/components/portals/accounts/ExpenseManagement.tsx`**
- Same category/department changes as Budget
- Make `budget_id` required (remove "None" option, add to validation)
- When a budget is selected, auto-fill category and department from that budget
- On expense approval (`handleApproveExpense`): call `financialService.updateBudgetSpent()` to increment the budget's `spent_amount`

**`src/services/financialService.ts`**
- Add `updateBudgetSpent(budgetId, amount)` method to increment `spent_amount` and update status to `exceeded` if over allocation

**`src/services/financialReportService.ts`**
- Add `generateActivityProfitLoss(dateRange)` method: groups camp registration revenue by `camp_type`, matches expenses by category, calculates per-activity P&L
- Add `generatePotentialVsActual(dateRange)` method: sums `total_amount` of all registrations (potential) vs actual payments collected

**`src/components/portals/accounts/reports/ActivityProfitLoss.tsx`** (new)
- Table/chart showing per-activity revenue, expenses, and net profit
- Potential vs Actual summary cards
- Export to CSV/PDF

**`src/components/portals/accounts/FinancialReports.tsx`**
- Add "Activity P&L" tab to the existing tabs

**`src/components/portals/accounts/AccountsDashboard.tsx`**
- Add "Potential Revenue" and "Collection Rate" summary cards

