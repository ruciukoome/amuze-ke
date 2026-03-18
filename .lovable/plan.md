

# Auto-Sync Camp Dates from Calendar to Registration Forms

## Problem
Marketers currently set dates in **two places**: the Calendar (event dates) and the CMS Form Editor (available dates). This is redundant and error-prone. Additionally, past dates still appear in registration forms.

## Solution
Make the registration forms automatically pull their available dates from matching calendar events, and filter out past dates. Remove the manual "Dates" tab from the CampFormEditor since it becomes unnecessary.

## How It Works

### 1. New service function: `getCalendarDatesForCampType()`
Add a function in `calendarService.ts` that:
- Loads all calendar events
- Filters by `programType` matching the camp form type (using a mapping)
- Extracts dates from either `eventDates` (specific dates) or generates dates from start/end range
- Filters out dates that have already passed (before today)
- Returns sorted array of `YYYY-MM-DD` strings

### 2. Program type mapping
Create a mapping between form `campType`/`formKey` and calendar `programType` values:

```text
Form key        → Calendar programType(s)
────────────────────────────────────────────
easter          → easter-camp
summer          → summer-camp
end-year        → end-year-camp
mid-term        → mid-term-feb, mid-term-may, mid-term-oct
day-camps       → day-camps
```

### 3. Update `useCampFormConfig` hook
After loading CMS config, also call `getCalendarDatesForCampType(formType)` to get dates from the calendar. Use calendar dates as the **primary source** — only fall back to CMS `availableDates` if no calendar events exist. Filter out past dates (before today).

### 4. Update `useLittleForestConfig` hook
Same pattern — pull dates from calendar events with `programType` matching Little Forest, filter past dates.

### 5. Update CampFormEditor
- Replace the "Dates" tab content with a read-only notice explaining that dates now come automatically from the Calendar, with a link/instruction to manage dates there
- Keep the tab visible but informational so marketers understand where dates come from

### 6. Update DateSelector component
Add a small UX improvement: if `availableDates` is empty after filtering, show a message like "No upcoming dates available for this camp" instead of the generic "No available dates configured."

## Files to Change

| File | Change |
|------|--------|
| `src/services/calendarService.ts` | Add `getCalendarDatesForCampType()` function with mapping and past-date filtering |
| `src/hooks/useCampFormConfig.tsx` | Fetch calendar dates and merge (calendar takes priority), filter past dates |
| `src/hooks/useLittleForestConfig.tsx` | Same — fetch calendar dates, filter past dates |
| `src/components/portals/marketing/editors/CampFormEditor.tsx` | Replace Dates tab with informational message pointing to Calendar |
| `src/components/forms/DateSelector.tsx` | Improve empty-state message |

## Past Date Behavior
- Registration forms: past dates are **hidden** (filtered out before rendering)
- Calendar views: past dates **remain visible** (no change to calendar display)

