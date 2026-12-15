# Camp Registrations speed-up: Phase one

Goal: make searching, checking in and checking out feel instant at the gate, without changing how the screens look or what gets recorded.

## What staff will notice

1. Search filters as they type
   - Daily Operations: typing in the search box narrows the list already on screen straight away, by registration number, parent name, phone, email or child name. No waiting, no pressing Enter.
   - Pressing Enter or the search button still looks through all records, for a client who is not in the loaded list.
   - All Registrations: same behaviour; typing filters the loaded list, Enter or the button searches everything.
   - Attendance tab: already filters as you type; no change.

2. Check In and Check Out respond in one step
   - The row updates as soon as the attendance record is saved, using the record the save returns, instead of asking the database a second time.
   - The follow-up bookkeeping (turning a quotation into an invoice, raising the pending collection for an unpaid child) still happens, but in the background, so the next child can be checked in immediately. If it fails, staff still see the existing warning to notify Accounts.
   - Applies to Daily Operations, the Attendance tab and QR scanning.

3. No more reload after every check-in
   - Checking a child in or out no longer throws away the loaded registration list, so switching tabs straight after a check-in does not start a full download again.
   - Family credit still refreshes after a check-in, as the credit rules require, but several check-ins in a row share one refresh instead of one each.

4. Smoother list while typing and tapping
   - The family credit figure for each row is worked out once per family and reused, instead of being recalculated for every row on every keystroke and tap.

## What does not change

- Screen layout, colours, buttons and wording.
- What is saved: attendance rows, pending collections, invoice promotion, payment status and emails.
- Receipts, statements, Pending Collections and the family credit rules.
- No database change and nothing to deploy.

## Left for Phase two

- Loading only the current season on Daily Operations instead of every past booking.
- Loading family credit only when it is needed.
- Sharing one loaded list between the tabs.

## Technical details

- `src/services/attendanceService.ts`
  - `checkIn` / `checkInForDate`: return the inserted row immediately; run `promoteRegistrationToInvoiceIfNeeded` without awaiting (errors already swallowed and logged).
  - Exclude `checkIn`, `checkInForDate`, `checkOut` from `invalidateCacheOnWrites` (attendance rows are not part of the cached registration list). The quotation-to-invoice flag on a cached row can lag by up to the existing 30 s cache lifetime.
- `src/components/portals/admin/camp/DailyOperationsView.tsx`
  - `handleCheckIn`, `handleCheckOut`: set `attendanceStatus[key]` from the returned row; drop the `hasCheckedInToday` round trip. Keep rollback on error.
  - `createUnpaidCheckInItem`: fire in the background with the existing warning toast on failure. Kept as a fallback because the live database triggers cannot be confirmed from here.
  - QR scan: check children against the loaded `attendanceStatus` first; fall back to `hasCheckedInToday` only when the booking is not in the loaded list. Patch the scanned children's status locally instead of calling `loadTodaysRegistrations()`.
  - Search: derive `childRows` through `matchesRegistrationSearch` on `searchTerm` (useMemo). Enter/button keeps `searchRegistrations` for the all-records scan, per the registrationSearch rule in AGENTS.md. Stat cards keep counting the full list.
  - Family credit: memoise a `Map<registrationId, statement>` built once per `ledger.data` + `registrations`, replacing the per-row `verifiedFamilyStatement` call in render (currently O(rows × all bookings) per render).
  - Ledger refresh after check-in: one trailing-debounced `ledger.refetch()` (about 1.5 s) shared across consecutive check-ins.
- `src/components/portals/admin/camp/AttendanceMarkingTab.tsx`
  - Same returned-row handling for `handleCheckIn`, `handleCheckOut` and QR; drop `hasCheckedInOnDate` after a successful save.
- `src/components/portals/admin/camp/AllRegistrationsTab.tsx`
  - Filter the loaded list in memory by `searchTerm` via `matchesRegistrationSearch`; Enter/button keeps the existing all-records search.
- Small pure helper (in `src/utils/registrationSearch.ts` or beside it) for filtering loaded registrations, so the rule is testable.
- AGENTS.md: one rule recording that attendance writes update local state from the returned row, keep the registration cache, and run billing fallbacks in the background.

## Verification

- Extend `scripts/tests/registration-search.test.ts`: in-memory filter matches registration number, parent, phone, email and any child's name; empty term returns everything.
- Test that attendance writes do not clear the registration cache while registration writes still do.
- Typecheck and existing camp tests (family-credit, qr-check-in-payment, camp-receipt).
- Preview check with stand-in data, desktop and phone: type-to-filter, check in, check out and QR check-in each make one attendance save and no full list reload; unpaid check-in still raises the pending collection; family credit still updates.
