## Add "Absent" stat to attendance view + PDF

Single file: `src/components/portals/admin/camp/AttendanceMarkingTab.tsx`

**Logic**: `absent = totalExpected - totalPresent` (children expected today who never checked in).

### Changes

1. **Dashboard cards (line ~568–592)** — add a 5th stat card "Absent Today" showing `totalExpected - totalPresent` in an amber/orange tone (using existing semantic tokens). Adjust the grid to fit 5 cards on the row.

2. **PDF header (line 359)** — update the summary line to:
   `Expected: X | Present: Y | Absent: Z | Paid: A | Unpaid: B`

No other pages, no styling system changes, no business logic touched.
