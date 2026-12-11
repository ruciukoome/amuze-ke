# Daily Coach Attendance

## Confirmed scope
- One designated staff member marks attendance for all coaches; this is not coach self-check-in.
- A coach can have several activity and venue assignments on the same day.
- Start with new attendance entries at launch. Use the November workbook as a design reference only; do not import historical marks or its True/False column.
- Preserve the existing Amuse Kenya appearance and keep this separate from children's attendance, booking payments and payroll.

## 1. Daily register
Provide a single daily register within staff Daily Operations, with the same register accessible from HR attendance rather than a duplicate workflow.

- Select a date, search/select coaches and filter by venue or activity.
- Mark each coach Present or Absent, with Unmarked shown separately until someone records a decision. Do not automatically treat missing entries as absence.
- Add several assignments to a present coach: activity/program, venue and optional notes. A coach can attend Little Explorers at one venue and Homeschooling at another on the same date.
- Support bulk marking of explicitly selected coaches and applying a shared activity/venue; allow individual corrections before saving.
- Show saving, saved and failed states without clearing the register. Retain who marked or corrected each entry and when.
- Provide a simple roster manager for coaches who do not yet have a staff account; linking a roster entry to an existing staff profile must be explicit, not based only on a matching name.

## 2. Activity and venue keys
Keep activities and venues as separate choices, rather than mixing both into one code field.

- Activities: Little Explorers (L.E), Homeschooling (HS), Training (T), Procurement and Inventory (P&I), Tamasha, Camp, School Trip, Birthday and Team Building.
- Include the workbook's supporting categories such as Bike Training, Painting Session and Site Visit, with editable labels and an Other option requiring a description.
- Include Ngong Sanctuary (N.S), Tigoni and Sigiria as venue choices; confirm mappings against existing venue records before seeding, without silently merging distinct locations.
- Keep Gates and Bridges (G&B) available as an inactive legacy option, with staff able to reactivate it if work resumes. Verify whether Azariah belongs to an activity or venue before classifying it; do not guess.
- Use labelled activity badges and a visible legend, so colour is not the only way to identify an assignment. Preserve the project's palette and styling.
- Do not infer overtime or pay from attendance marks; notes can capture context without introducing payroll calculations.

## 3. Dashboard
Add a dedicated coach-attendance dashboard backed by real register data.

- Filter by day/date range, coach, venue and activity; all figures and reports use the same filters.
- Show distinct present coach-days, absent coach-days and assignment count. In the daily register, also show unmarked coaches from the active roster.
- Count a coach once per date for attendance even when they have multiple assignments. Assignment totals remain separate.
- Show daily trends and activity/venue breakdowns, with clickable totals opening the underlying rows.
- Clearly label cross-venue attendance as non-additive: a coach working at two venues appears in both venue breakdowns but only once in the overall coach-day total.
- Do not invent historical unmarked/absence totals or a rate denominator for days without a saved roster snapshot.

## 4. Downloadable reports
- Excel and PDF exports of the currently filtered records.
- Detailed rows: date, coach, daily attendance status, activity, venue, notes and marking staff member.
- Monthly coach-by-day view with labelled activity keys, plus daily and venue summaries.
- Keep coach-day totals separate from assignment rows so several activities cannot inflate attendance totals.
- Empty and loading states must not present incomplete totals as complete results.

## Technical implementation
The inspected HR attendance screen is a placeholder and its employee service currently returns mock/empty attendance data. Build a dedicated shared coach register instead of relying on those mock methods or rewriting unrelated HR modules.

- Verify live staff/profile sources, approved-staff permissions and database connectivity before choosing final links and deploying any migration.
- Add a coach roster, one attendance record per coach/date, child assignment rows for activity/venue, configurable keys and an audit trail. Preserve daily roster snapshots where needed for reliable historical unmarked counts.
- Use transactional saves, uniqueness safeguards and stale-record checks to prevent duplicates or overwriting another staff member's corrections.
- Enforce write authorization in the database for the designated marker and authorized administrators; reuse existing access/delegation rules rather than creating a parallel role system. Ordinary coaches cannot mark other coaches.
- Include explicit table grants and row-level security in the same migration; never expose staff attendance publicly.
- Use fully paginated reads, shared summary/export helpers and timezone-safe Kenya calendar dates.
- Reuse the existing design controls and support stacked mobile filters, contained scrolling tables and reachable save actions.
- Record the shared-register architecture in AGENTS.md during implementation.

## Verification
- Tests for several assignments on one day, distinct coach-day counting, combined coach/date/venue filters, explicit absence versus unmarked, bulk saves, duplicate prevention and permission restrictions.
- Confirm saving and correction read back from the live signed-in register; check concurrent-update protection.
- Compare dashboard drill-down rows with Excel/PDF totals and test desktop/mobile marking and downloads.
- Verify database grants and policies after migration. Report any live-access or deployment limitation rather than claiming an unverified end-to-end result.

## Exclusions
No November attendance import, unused tick box, payroll integration, automatic overtime calculation, child attendance changes or unrelated HR redesign.
