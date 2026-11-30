# Expected headcount and client-chosen location on Party and Team Building bookings

## What I found

- The Party form already asks "Number of Guests", and the Team Building form already asks for Adults and Children. Both are saved with the booking.
- Both forms only offer a fixed list of locations (Party: Karura Gate F, Tigoni. Team Building: Karura Gate F, Karura Gate A, Tigoni, Ngong). A client cannot propose their own venue.
- In Program Registrations, the Team and Parties tabs show only name, email, phone, status and booking date. Opening a booking shows contact details, children, consent, status and notes. The headcount, event date, location, package and add-ons are saved but never shown to staff, and they are missing from the CSV and PDF exports.

So most of the work is letting clients name their own venue and making the saved details visible to staff.

## What will change

### Party form
- Rename "Number of Guests" to "Expected Number of People" with a short hint that it is the total of children and adults attending. It must be a whole number of at least 1.
- Location list gains "A different location (I will provide the venue)". Choosing it reveals a required "Your preferred location" box for the venue name, area or address.

### Team Building form
- Keep Adults and Children, and show a live "Total expected: N people" line under them. Both must be whole numbers, with at least 1 person in total.
- Same "A different location" choice and required venue box as the Party form.

### Staff view (Program Registrations, Team and Parties tabs)
- Each booking card in the list shows, at a glance: event date, expected people (Team Building: total with adults/children split), and location. A client-provided venue is marked "Client venue" so staff can spot it.
- Opening a booking adds an "Event Details" section: occasion, package, event date, expected people, location (with the client's venue text), and the add-ons chosen.
- CSV and PDF exports for these two tabs gain Event Date, Expected People, Location and Client Venue columns.
- Other tabs (Experiences, Homeschool, Schools) are untouched.

### Confirmation email
- The client's chosen venue and expected headcount are passed to the existing confirmation email details. The email layout is not redesigned.

## One step for you

The app's database currently accepts only the fixed list of locations for these two forms, so a new SQL file will be provided for you to run once (as with earlier updates). It adds a place to store the client's venue and lets "other" be saved as a location. Until it is run, bookings with the fixed locations keep working as today; the "different location" choice would fail to submit.

## Technical details

- `src/utils/eventBookingDetails.ts` (new): shared pure helpers — location label maps for both forms, `OTHER_LOCATION = 'other'`, `expectedPeople(registration)` (parties: `guests_number`; team building: `adults_number + children_number`, tolerating text or number columns), `locationDisplay(registration)` returning label and `isClientVenue`, and headcount validation. Used by forms, staff view and exports so labels never drift.
- `PartiesProgram.tsx`, `TeamBuildingProgram.tsx`: extend the zod `location` enum with `other`; add `customLocation` (trimmed, max 200) with a `superRefine` requiring it when `location === 'other'`; headcount validated as positive integer. Layout and styling follow existing fields.
- `programRegistrationService.ts`: `partiesService.create` and `teamBuildingService.create` write `custom_location` (null unless `other`).
- `ProgramRegistrationsManager.tsx`: list summary line, "Event Details" block in `RegistrationDetails`, and search also matching `custom_location`.
- `exportService.ts`: extra columns in `exportProgramToCSV` / `exportProgramToPDF` when the rows are party or team-building bookings.
- `supabase/legacy-sql/20261130_event_custom_location.sql`: `ALTER TABLE ... ADD COLUMN IF NOT EXISTS custom_location text` on `parties_registrations` and `team_building_registrations`; drop any existing CHECK on `location` (looked up by definition, since the live constraint names are not confirmed) and recreate one that also allows `other`; add a CHECK that `custom_location` is non-empty when `location = 'other'`. No policy or grant changes.
- Tests: `scripts/tests/event-booking-details.test.ts` covering headcount totals, required venue when "other" is chosen, and label resolution for old rows.
- AGENTS.md: one rule that party/team-building headcount and venue display go through `eventBookingDetails`.
- Verification: public forms checked in the browser at desktop and mobile for the new choice and validation; staff view checked with fixtures, since a staff session is unavailable in the sandbox.

## Optional ideas

- The Party form also collects event timing and start/end time, which are currently not saved with the booking (only in the lead record). They could be stored and shown to staff too.
- Let Marketing edit the location list for these forms from the CMS.
