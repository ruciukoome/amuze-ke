# Camp Registrations speed-up: Phase two

Goal: make the Camp Registrations tabs open quickly and stay quick when switching between them, without changing how the screens look or what gets recorded. Phase one made search, check-in and check-out fast; this phase cuts how much is downloaded when a tab opens.

## What staff will notice

1. Daily Ops and Attendance open on recent bookings only
   - Today both tabs download every camp booking ever made before the list is complete.
   - They will load bookings made in the last 6 months. On the Attendance tab the 6 months are counted back from the date being marked.
   - The existing status line above the list will say that recent bookings are shown, with a "Load older bookings" link that brings in everything, as today.
   - Nobody gets lost: pressing Enter or the search button still searches every booking, and scanning a QR code still finds a booking that is not in the loaded list.
   - All Registrations, History, Reports and Payments keep loading everything, since they are used for looking back.

2. Switching tabs no longer starts again from an empty list
   - Each tab downloads its own list today, and a list is only reused for 30 seconds.
   - The last loaded list will appear immediately when a tab is opened, then refresh quietly in the background. The status line shows "Updating" until the refresh has finished, so totals are never presented as final while still loading.
   - After a booking or payment is changed, the list still refreshes, but the previous rows stay on screen while it does.

3. Family credit stops slowing the gate down
   - Opening Daily Ops starts downloading the whole family ledger (six tables) at the same moment as the booking list, and repeats that full download every minute while the tab is open.
   - The credit figures will start loading only once the booking list is on screen, so the list appears first.
   - The every-minute full download on Daily Ops becomes every five minutes. Credit still refreshes after a check-in, a payment, a change made on another device, and when staff return to the window.
   - The credit rules do not change: the figure is still worked out from the complete family ledger and shows "Checking family credit…" until verified.

## What does not change

- Screen layout, colours, buttons and wording, apart from the one status-line note and link above.
- What is saved: attendance, pending collections, invoices, payments and emails.
- Receipts, statements, Pending Collections, Client Statements and the family credit rules.
- No database change and nothing to deploy.

## Choice to confirm

- The 6-month window is my suggestion. A shorter window (for example 3 months) loads faster; a longer one shows more without the extra click. Tell me if you prefer a different length.

## Technical details

- `src/services/campRegistrationService.ts`
  - `getAllRegistrations` already accepts `startDate` (filters `created_at`) and keys the cache on the filters. Daily Ops and Attendance pass `startDate` = reference day minus the window; "Load older bookings" calls it without `startDate`.
  - Window length and the start-date calculation live in a small pure helper (new `src/utils/registrationWindow.ts`, Kenya-local date, built with the existing local-date helpers, never `parseISO`).
- `src/services/registrationCache.ts`
  - Keep the last successful non-empty result per key after the 30 s freshness window. Add a `peekCachedList(key)` read and change invalidation to mark entries stale instead of deleting them, so `invalidateCacheOnWrites` still forces a refresh while screens keep the previous rows. Hung or failed loads are still dropped; empty results are still never kept.
  - A full (no `startDate`) result also satisfies a windowed request for the same other filters, by filtering in memory.
- `DailyOperationsView.tsx`, `AttendanceMarkingTab.tsx`, `AllRegistrationsTab.tsx`
  - On mount or filter change: render the peeked list immediately, report progress as updating through `useRegistrationLoadProgress`, then replace with the refreshed list. Completion is still reported only after registrations and attendance finish (existing AGENTS.md rule).
  - Daily Ops and Attendance keep rows merged in from an all-records search or QR lookup when the windowed list refreshes.
  - `RegistrationLoadStatus` gets an optional note and action for the "recent bookings / Load older bookings" line, using existing text and link styles only.
- `src/hooks/useFamilyLedger.ts`
  - New options `enabled` and `refetchInterval` (defaults unchanged, so Pending Collections, Client Statements and the QR payment dialog behave as now). Daily Ops passes `enabled` once its first batch is on screen and a 5-minute interval. Realtime, focus refresh and `refreshSoon` stay.
  - The ledger loader itself is not narrowed to one family: the AGENTS.md rule requires the fully loaded statement so ambiguous contacts fail closed.
- AGENTS.md: one rule for the recent-bookings window and the keep-stale-rows cache behaviour. roadmap.md: Phase two items.

## Verification

- Tests beside the existing ones in `scripts/tests`: window start date (including Attendance past dates and month ends); cache returns the previous list while refreshing, refreshes after a registration write, never keeps empty or failed loads, and serves a windowed request from a full list; ledger options keep defaults for other screens.
- Existing camp tests (registration-search, attendance-performance, family-credit, qr-check-in-payment, camp-receipt) and the typecheck entry.
- Preview check with stand-in data, desktop and phone: Daily Ops requests only the window; "Load older bookings" loads the rest; Enter search and QR find an older booking; switching Daily Ops → All → Attendance shows rows at once and refreshes in the background; the credit request starts after the list appears and is not repeated each minute; check-in still refreshes credit.
- Not measurable from here: real loading time on the live site, and whether live updates from other devices are switched on in the hosted database. The 5-minute refresh is kept as the safety net for that reason.

## Optional ideas

- Database indexes on booking creation date and attendance date, as a one-time SQL script, if the live tables are large.
- A shorter "today's bookings only" view on Daily Ops based on the booked dates rather than the booking date.
