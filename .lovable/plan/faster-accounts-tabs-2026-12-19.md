# Faster Accounts tabs

## Goal
Make the Dashboard, Pending Collections, Client Statements, Financial Reports, Invoices, Payments and Expenses open quickly, without changing how any balance, total or report is calculated.

## What slows Accounts down today
- Every time a tab is opened it downloads its records again from scratch, even if another Accounts tab loaded the same records seconds earlier.
- The Dashboard waits for nine separate downloads (including the full camp bookings list twice) before showing anything.
- Each report downloads all invoices, payments, expenses, budgets and every camp booking again whenever the report, the date range or the activity filter changes. Profit & Loss downloads invoices and payments twice.
- Pending Collections blanks its table and re-downloads the complete family ledger on every change, and each change made by any staff member triggers a full reload straight away.
- Client Statements always re-downloads the complete family ledger on opening, even when it was loaded a moment ago.
- On Accounts screens the complete family ledger (six full tables) is downloaded again every minute.

## What will change for staff
1. **Tabs open on what was last loaded.** Returning to a tab shows the previous figures at once with a small "Updating" note, then refreshes quietly. Nothing is labelled final until the refresh finishes.
2. **One download shared by all Accounts tabs.** Invoices, payments, expenses, budgets, pending items and camp bookings are loaded once and reused across the Dashboard, lists and reports. Saving, editing or deleting a record refreshes only what it affects.
3. **Dashboard appears sooner.** It reuses the shared records, reads camp bookings once instead of twice, and shows cards as soon as their figures are ready.
4. **Reports switch instantly.** Changing report, date range or activity recalculates from records already loaded instead of downloading again. Exports use the same figures as the screen.
5. **Pending Collections stays on screen.** The list no longer blanks while refreshing; changes from other staff are grouped into one refresh. Collecting a payment still requires a freshly verified family balance, exactly as now.
6. **Client Statements opens from the loaded ledger** and refreshes in the background; the Refresh button still forces a full reload.
7. **Family ledger safety refresh every five minutes** instead of every minute on Accounts, as already done on Daily Ops. It still refreshes straight after payments, attendance, invoices and when staff return to the window.

## What stays the same
- All formulas: revenue, outstanding, collection rate, AR Aging, P&L, statements and family credit.
- All-time totals still use every record; nothing is limited to recent months on Accounts.
- Layout, colours and wording, apart from the small "Updating" note.
- No database change and nothing to deploy.

## One thing to check first
The Dashboard and the invoice, payment and expense lists are read in a single request each, not page by page like the family ledger. The first step is to count the live records. If any of those tables is larger than one request can return, today's figures are already short, and loading them completely will correct them — I will report any figure that moves and why before finishing.

## Build order
1. Count live records per table and compare today's Dashboard and report figures before any change (baseline).
2. Add the shared Accounts record store with complete, page-by-page reads that fail loudly instead of returning an empty list.
3. Move the Dashboard, Invoices, Payments and Expenses onto it with show-last-then-refresh.
4. Move the reports onto it so date, activity and report changes recalculate in memory.
5. Pending Collections and Client Statements: keep rows on screen, group refreshes, reuse the loaded ledger.
6. Tests and preview checks; compare every figure with the baseline.

## Technical details
- New `src/services/accountsData.ts` + `src/hooks/useAccountsData.ts`: react-query keys per dataset (`invoices`, `payments`, `expenses`, `budgets`, `action-items`), user-scoped, `staleTime` 60 s, `placeholderData` keeping previous rows, shared in-flight requests; camp bookings keep using `campRegistrationService.getAllRegistrations({})` and `registrationCache`.
- Loaders paginate with `.order('id').range()` in 1,000-row pages and throw on error (same rule as `budgetUsage`); failed or partial loads are never cached or shown as complete. Existing `financialService` writers invalidate the matching keys; one realtime channel per dataset with coalesced invalidation.
- `financialReportService`: `fetchFinancialData` and `generateARAgingReport` accept preloaded datasets; report components take data from the hook and memoize by date range and activities. Calculation code is untouched.
- `AccountsDashboard`: derives from the shared datasets; selects stay equivalent; no change to the registration fallback or pending-balance scope.
- `PendingCollections`: `loading` only on first load; realtime handler debounced; `ledger.refetch()` on mount replaced by cached data unless stale; `canCollect`/`balancesReady` gating unchanged.
- `ClientStatements`: initial `refetch({ throwOnError: true })` replaced by cached ledger + background refresh; manual refresh unchanged.
- `useFamilyLedger` callers in Accounts pass `refetchInterval: 300_000`.
- Tests in `scripts/tests/accounts-data.test.ts`: complete pagination, failed/empty loads not retained, one download shared by two consumers, invalidation after writes, report output identical for preloaded vs freshly fetched data. Existing 55 camp tests re-run.
- Preview checks with stand-in records at desktop and phone size: one request per dataset across tab switches, rows kept during a held refresh, collection button disabled until balance verified.
- AGENTS.md rule for the shared Accounts store; roadmap.md entries.

## Optional ideas (not in this plan)
- Have the database return ready-made Dashboard totals so the browser downloads no rows at all — fastest, but needs a script run on the live database.
- Use one shared balance calculation for the Dashboard, AR Aging, Pending Collections and the daily email, which currently differ after part-payments or family credit.
- Align the Dashboard's revenue figure with the reports, which treat a camp payment recorded in two places differently.
