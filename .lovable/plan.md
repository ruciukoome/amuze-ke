# Fix backdated attendance for newly added coaches

## What changes
- Keep the existing Coach Attendance layout and controls unchanged.
- Show every active coach on any selected past date, including dates that already have a saved register. Coaches without a saved entry for that date will appear as **Unmarked** rather than disappearing.
- Preserve the existing save behavior: a newly visible coach sends no previous record version, the database creates that coach's entry when explicitly marked, and the saved result replaces the temporary row after success.
- Do not backfill unselected coaches or change existing attendance records, roster snapshots, reports, permissions, or audit history.

## Technical work
- Update the daily-register merge in `CoachAttendance.tsx` to remove the past-date snapshot filter while retaining stored entries and alphabetical ordering.
- Reuse `coachEditOf` so new rows retain `version: null` and existing rows retain their current version for stale-save protection.
- Extract the register merge into a small testable helper if needed; no visual redesign.
- Add regression tests for: a newly added active coach appearing on an already-saved past date; correct new-record versus existing-record versions; and the database persisting an explicitly marked new coach without adding other unselected coaches.

## Verification
- Run the coach attendance unit and SQL tests plus TypeScript checks.
- Exercise the actual past-date workflow with isolated data: save one date, add a coach, return to that date, mark the coach present, reload, and confirm the entry remains saved.
- Confirm the existing desktop/mobile register layout and current controls remain unchanged.

No database migration is needed: the existing `coach_attendance_save` function already supports explicitly adding an active coach to a previously saved date.
