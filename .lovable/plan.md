## Goal

Make the Camp Registrations → **Reports** tab return correct, attendance-aligned numbers when a day is selected, and add quick **Today** / **Yesterday** presets. The Camp Analytics page (sidebar) uses the same component, so the same fix flows through. No other pages are touched.

## Root cause of "Camp analytics seems off"

In `src/components/portals/admin/camp/CampReportsTab.tsx`:

- `filterByDateRange` compares `new Date(reg.created_at)` against `startDate` / `endDate`.
- When the user picks a single day via the calendar (or we synthesize a "Today" preset), both bounds land at `00:00:00`. `isWithinInterval(regDate, { start, end })` then excludes every registration created later than midnight — i.e. effectively all of today's records → cards show 0 / wrong.
- Presets like `this-month` use `endOfMonth` (which is 23:59:59.999) so they happen to work; that's why only "today / custom single-day" looks broken.

Fix: normalise `startDate` to `startOfDay` and `endDate` to `endOfDay` inside the filter (and when presets set them). Pure presentation/data-shaping change.

## Changes — single file: `src/components/portals/admin/camp/CampReportsTab.tsx`

1. **Extend the preset union and dropdown**
   - `type DatePreset = 'all' | 'today' | 'yesterday' | 'this-month' | 'last-month' | 'last-3-months' | 'this-year' | 'custom';`
   - Add two `<SelectItem>`s ("Today", "Yesterday") at the top of the Quick Select list.

2. **Set ranges for the new presets** (in the existing `useEffect` on `datePreset`)
   - `today` → `startOfDay(now)` … `endOfDay(now)`
   - `yesterday` → `startOfDay(subDays(now,1))` … `endOfDay(subDays(now,1))`
   - Also wrap the existing `this-month`, `last-month`, `last-3-months`, `this-year` end bounds in `endOfDay(...)` for consistency (no behaviour change for those).

3. **Fix the filter to be inclusive of the full end day**
   - In `filterByDateRange`, normalise: `const s = start ? startOfDay(start) : undefined; const e = end ? endOfDay(end) : undefined;` then use `s` / `e` in the comparisons.
   - This makes the existing Camp Analytics calendar (custom single day) correct as well.

4. **Default the view to "Today"** so opening Reports immediately matches the Attendance tab's per-day stats (user expectation: "When you choose Today, the stats should not be different from those of the attendance of that day").
   - Change initial state to `useState<DatePreset>('today')`.

5. **Imports**
   - Add `startOfDay`, `endOfDay` to the existing `date-fns` import.

## Out of scope (per user: do not touch other pages)

- Attendance tab, Daily Ops, exports, financial reports, accounts portal — untouched.
- No DB / RLS / service changes; all logic stays client-side on data already loaded by `campRegistrationService.getAllRegistrations()`.

## Verification

- Open Camp Registrations → Reports: defaults to **Today**; cards reflect today's registrations (matching the Attendance dashboard's Expected/Paid/Unpaid counts for today).
- Switch to **Yesterday**: shows only yesterday's registrations.
- Switch to **Custom Range** and pick a single past day: now returns that day's data instead of 0.
- Camp Analytics sidebar entry (which renders the same component) inherits the fix.
