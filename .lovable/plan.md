## Why the numbers don't match

The two views answer **different questions** about the same date filter.

**Attendance — "Wednesday, May 27, 2026"**
- Iterates every registration's `children[*].selectedDates` and counts kids **booked to attend** on that day.
- A child registered last week for today shows up here.
- Result on screen: **Expected: 75** (children booked for today).

**Camp Analytics — "Today"**
- Filters registrations by `reg.created_at` (when the booking was made, not when the child attends).
- Counts registrations and their total `children` regardless of which day those kids are booked for.
- Result on screen: **38 registrations / 53 children enrolled** (bookings created today).

So the same "Today" filter is comparing apples (kids attending today) to oranges (bookings made today). The project already has a shared helper for this exact problem — `getRegistrationEventDates` / `registrationInDateWindow` in `src/utils/registrationDate.ts` — which the Attendance/Reports flows are supposed to use so every page agrees on which day a registration belongs to.

## Fix

Make Camp Analytics bucket by **event date** (the day the child is booked to attend) instead of `created_at`, so its totals match Attendance for the same window.

### `src/components/portals/admin/camp/CampReportsTab.tsx`

1. Replace the inline `filterByDateRange` (which uses `reg.created_at`) with the shared helper:
   - Import `registrationInDateWindow` and `getRegistrationEventDates` from `@/utils/registrationDate`.
   - `filterByDateRange(regs, start, end)` → `regs.filter(r => registrationInDateWindow(r, start, end))`.
   - This aligns the registration list with Attendance Marking.

2. Fix the **children count** so "X children enrolled" only counts children whose `selectedDates` fall inside the active window (matches Attendance's `Expected`). For registrations without `selectedDates` (legacy rows), fall back to counting all `children` only when the registration's `created_at` itself sits in the window — same fallback used by `getRegistrationEventDates`.
   - New helper inside the file: `countChildrenInWindow(reg, start, end)`.
   - Pass that count into the metrics instead of relying on `exportService.calculateSummary`'s `totalChildren`.

3. Update the filter card copy from "Filter analytics by registration date" to "Filter analytics by **attendance date**" and tweak the "Current: 38 registrations (…)" subtitle to read "registrations booked for this period" so the meaning is explicit.

4. The "Total Registrations — 53 children enrolled" subtitle stays, but now the 53 will be the same as Attendance's Expected when the same date is chosen.

No DB, RLS, services, or Attendance code changes — Attendance is already the source of truth and stays untouched. Only `CampReportsTab.tsx` is modified.

### Verification after build

- Pick "Today" in Camp Analytics → `Total Registrations` and `children enrolled` should match Attendance's `Expected` for today.
- Pick a custom range covering several days → same alignment.
- "All time" still works (no window → every registration counted, every child counted).