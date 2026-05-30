## Problem

Each camp form pulls a single `availableDates` list (via `getCalendarDatesForCampType`) and shows the same dates regardless of which location the parent picks. So when Karura's Easter Camp runs in April but Ngong's runs in June, both location options show the union — clients see Ngong dates while "Karura" is selected, and a Ngong session scheduled 2 months later either collides visually with Karura's or never appears as distinct. There is no per-location date scoping.

The good news: `calendar_events` already has a `location` column and the events service already returns `location` on every event. We just aren't using it downstream.

## Solution: scope camp dates by selected location

Make "location" the primary filter for which dates a parent (or admin doing ground reg) can pick. Each calendar event already belongs to one location; the registration form asks the calendar "what dates exist for this camp type at *this* location?" and re-asks whenever the location dropdown changes.

This also fixes the "starts 2 months later" case automatically — Ngong's June event lives as its own calendar entry with its own dates, and only surfaces once the parent selects Ngong.

### Behaviour after the change

- Parent opens Easter Camp form → location defaults to first option (Kurura Gate F) → date picker shows only Kurura's Easter dates.
- Parent switches to Ngong Sanctuary → date picker reloads and shows only Ngong's Easter dates (which may be months later, or empty if not yet published).
- If a location has no upcoming dates for that camp type, show an inline notice ("Ngong Sanctuary dates for Easter Camp are not yet published — check back soon") instead of an empty picker.
- Admin Ground Registration follows the same rule.
- Public Calendar and Programs pages are unchanged — they still show all locations together.

### CMS side (Marketing → Calendar event editor)

No schema change needed. The event editor already lets marketing pick a `location` per event. We will:
- Make `location` required when the event type is a camp.
- Add a small hint on the Camp Form Editor's Dates tab: "Dates are now managed per-location in the Calendar. Add one calendar event per location."
- The flat `availableDates` array stays as a fallback for camp types that don't yet have any location-scoped events, so nothing breaks for existing data.

## Files to change

```text
src/services/calendarService.ts
  - getCalendarDatesForCampType(campFormKey, location?) accepts an optional
    location; when provided, filter matchingEvents by event.location === location
    (case-insensitive trim). Returns [] when no events match that location.

src/hooks/useCampFormConfig.tsx
  - Add useCampDatesForLocation(campType, location) that calls the updated
    service and returns { dates, isLoading }. Refetches when location changes.

src/components/forms/HolidayCampForm.tsx
  - Replace `config.availableDates` passed to <DateSelector> with the
    location-scoped list.
  - Clear already-picked dates when location changes.
  - Render a muted "no dates published yet" notice when the list is empty.

src/components/forms/DayCampsProgram.tsx
src/components/forms/LittleForestProgram.tsx
  - Same treatment: scope dates to selectedLocation.

src/components/portals/admin/camp/QuickGroundRegistration.tsx
src/components/portals/admin/camp/GroundRegistrationTab.tsx
  - Same: when admin picks a location, reload dates for that location only.

src/components/portals/marketing/editors/CampFormEditor.tsx
  - Add an info banner on the Dates tab pointing marketing to the Calendar
    for location-specific scheduling. Flat fallback unchanged.
```

## Out of scope

- No DB migration (calendar_events.location already exists).
- No changes to pricing, payment flow, attendance, or PDF exports.
- No change to the public Calendar or Programs pages.
- No change to email confirmation templates (they already render the chosen location).
