# Weekend Tamasha: parent or adult joining a child's activity

## What the parent will see

On the Weekend Tamasha form, when a parent ticks Archery, Painting or Trampoline for a child on a day, a second tick box appears directly under that activity:

```text
[x] Archery (10 arrows)                      KES 600
    [ ] An adult is joining too             + KES 600
[x] Painting                                 KES 700
    [x] An adult is joining too             + KES 700
[ ] Rope course (2 rounds or less)           KES 600      (no adult option)
```

- The adult box appears only for Archery, Painting and Trampoline. Rope course, bike training and the 3-hour themed Tamasha never show it.
- Venue rules stay as they are: Archery and Trampoline are at Ngong only, so at Sigiria the adult option appears on Painting only.
- Unticking the child's activity, or switching to another variant (for example 10 arrows to 45 minutes), clears the adult tick for it.
- The day total, the child total and the amount to pay update immediately, and "Register and pay" charges the full amount including adults.
- One adult per child per activity. Additional children keep using "Add Child" as today.

## Rules

- Adults can only do Archery, Painting and Trampoline. This list is fixed and is not editable in the Marketing editor, the same way venue availability is fixed.
- An adult can only join an activity the child is booked on that day; an adult cannot be booked alone.
- The adult price is its own figure per activity, editable in the Weekend Tamasha editor. It starts equal to the child price (Archery 600 / 1,000, Painting 700, Trampoline 300) until changed.
- The price is saved with the booking, so later price edits never change an existing booking.

## Where staff will see it

- Daily Operations and attendance registers: the child's day reads, for example, "Archery (10 arrows) + Adult: Archery (10 arrows) + Painting".
- Registration details, confirmation email, invoice and client statement: the adult line is included in the activities list and in the day's amount. An attended day bills the child's and the adult's activities together; an unattended unpaid day bills nothing, as today.
- Ground Registration and Quick Ground Registration (walk-ins): when staff pick Archery, Painting or Trampoline for a Tamasha child, an "Adult joining" tick box appears and adds the adult price.

## Marketing editor

In the Weekend Tamasha editor, the price rows for Archery (both options), Painting and Trampoline get an extra "Adult price" field. The form wording "An adult is joining too" becomes an editable label alongside the other button and label texts.

## Build steps

1. Add the adult rules to the shared Tamasha helper: which activities allow adults, adult price per option, validation, day total and the saved booking snapshot.
2. Add the adult price fields and label to the Tamasha settings and the Marketing editor.
3. Add the tick boxes and totals to the public form.
4. Add the "Adult joining" tick box to both walk-in registration screens.
5. Check that registers, registration details, statements and the confirmation email show the adult line and the right amount.
6. Add tests for the rules: adults only on Archery, Painting and Trampoline; adult needs the child's activity; totals include the adult price; saved prices survive a later price change.
7. Update the saved Weekend Tamasha business rules and check the form in the preview on desktop and phone sizes.

## Technical details

- `src/utils/weekendTamasha.ts`: add `ADULT_TAMASHA_GROUPS = ['archery','painting','trampoline']`, optional `adultPrice` on `TamashaOption` (merged from CMS via `mergeTamashaOptions`, falling back to `price`), `tamashaOptionAllowsAdult`, and extend `validateTamashaDay`, `tamashaDayTotal` and `buildTamashaChildBooking` with an adult-selection argument. `toggleTamashaOption` callers prune adult ids no longer selected.
- Snapshot per child, no schema change (children are stored as JSON): `selectedSessionRates[date]` includes the adult amount; `selectedActivities[date]` gains entries labelled `Adult: <option name>`; new `adultActivities[date]` (option names) and `adultSessionRates[date]` for explicit reporting. Because registers, `RegistrationDetailsDialog`, `clientStatement.tamashaDayCharge` and `send-confirmation-email` already read `selectedActivities` and `selectedSessionRates`, they pick up adults without logic changes; step 5 verifies this, and the email function needs no redeploy unless that check shows otherwise.
- `src/types/campRegistration.ts`: add the two optional fields.
- `WeekendTamashaProgram.tsx`: form state `adultActivities: Record<date, string[]>` per child in the zod schema, with validation through the helper.
- `GroundRegistrationTab.tsx`, `QuickGroundRegistration.tsx`: boolean per child per day, shown only when the chosen session allows adults.
- `useWeekendTamashaConfig.tsx`, `WeekendTamashaEditor.tsx`: `adultPrice` inputs and the label text.
- Tests beside the existing Weekend Tamasha tests.

## Assumptions to confirm

- Adult price starts the same as the child price and can be changed in the editor.
- One adult per child per activity. If two adults often join, see below.

## Optional ideas

- A small number selector (1 to 3 adults) instead of a single tick box.
- "Copy dates and activities from Child 1" for families with several children.
