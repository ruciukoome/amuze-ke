# Packing list emails for Homeschooling, Weekend Tamasha, Little Forest Explorers and Experiences

## Goal

Give these four pages the same "What to Pack & Prepare" email the seasonal camps already have: a second email sent right after the booking confirmation, with wording your team edits inside each page's existing editor in the Marketing portal. The starting wording comes from the attached document.

## What families receive

**Homeschooling**
- The standard list from the document (water bottle, snack and packed lunch, muddy-friendly clothes and warm sweater, closed shoes, hat and sunscreen, change of clothes in a labelled bag, raincoat and gumboots, labelled daily medication).
- The rain note, always included.
- The "Biking day!" section, shown only when a booked date is a Friday, naming those Fridays.

**Weekend Tamasha**
- The standard list from the document (water bottle, snacks or a picnic, play clothes and closed shoes, hat and sunscreen, raincoat on rainy-season weekends).
- The "Biking day!" section, shown only for a child booked on Bike training. It already includes the hire line (KES 580 per bike, paid to the forest, Lead Facilitator guides on arrival).

**Experiences**
- The overnight list grouped as in the document: Sleeping, Clothes, Wash bag, Outdoors, Health, Documents, Leave at home.
- A "Please complete before departure" list (medical form, consent form, emergency contacts).
- Extra items by trip, chosen from the experience the family picked: Coast gets swimwear and a towel; Mt Kenya and Western get a heavy jacket, warm hat and thermal layers. Each trip's extra items are editable.
- The closing line about leaving phones, tablets and valuables at home.

**Little Forest Explorers**
- The editor is added with the email switched off and the list empty, as you chose. Nothing is sent until your team types the list and switches it on.

## When emails are sent, each with its own On/Off switch

Every packing email editor (the seasonal camps and the four pages) gets a "Sending times" block. Each time has its own switch and its own editable wording, so your team can turn any one off without touching the others.

| Sending time | Camps | Homeschooling | Weekend Tamasha | Little Forest | Experiences |
|---|---|---|---|---|---|
| On booking (full list) | On, as today | On | On | Off | On |
| 6:00 PM the evening before | Off | On | On | Off | Off |
| 14 days before | not offered | not offered | not offered | not offered | Off |
| 3 days before | not offered | not offered | not offered | not offered | Off |
| Day after return (feedback) | not offered | not offered | not offered | not offered | Off |

- The evening-before wording for Homeschooling and Weekend Tamasha starts from the document's short "quick check" reminders, including the bike line on Fridays or when Bike training is booked.
- Camps get the evening-before switch too, starting Off so camp families receive nothing new until your team writes the reminder and turns it on.
- The Experiences timed reminders start Off because that form is a quote request with preferred dates, not confirmed trip dates. Once switched on they count from the first preferred date. The feedback message has a box for the feedback link.
- A family booked for several days gets one evening-before reminder per booked day, never the same one twice.
- Cancelled bookings get no reminders.

## What your team can edit

A new "Packing List Email" section in each page's editor (Homeschooling, Weekend Tamasha, Little Forest Explorers, Experiences), in the same style as the camp one:
- On/Off switch for each sending time, plus the wording of each reminder
- Email subject and opening line
- The list items, one per line
- Rain note (Homeschooling)
- Biking section wording, and which weekdays count as bike days (Homeschooling starts with Friday; Little Forest starts with none)
- Per-trip extra items and the "before departure" list (Experiences)
- Closing reminders

The shared "Biking day!" wording from the document is the starting text on Homeschooling and Weekend Tamasha.

## Same rules as the camp packing email

- It is a separate second email; the confirmation email is not changed.
- It is sent for online bookings and for future dates booked by staff at the gate. As with camps, it is not sent for a walk-in on the same day, or when every booked day has passed.
- The wording always comes from what was saved in the editor.
- If the packing email fails, the booking and the confirmation email are unaffected.
- The seasonal camp packing email stays exactly as it is.

## Left out because the system does not support it today

- WhatsApp messages (email only)
- Medical and consent form tracking and the form link; the 14-day and 3-day reminders go to every booking rather than only families with forms outstanding
- Meeting point and meeting time, and each child's name on Experiences (that form collects a group leader, participant counts and preferred dates only)
- The "own bike or hire" question on Tamasha (the email shows both lines instead)
- Blocking bookings in Homeschool breaks or on Tamasha closed dates (dates already follow your published calendar)
- Changing bike wording in camps, parties, team building, leads and quotes

## After the build

Two things need setting up on your backend before families receive anything new; until then only the editors change. I will give you the exact steps when they are ready.
- Redeploy the confirmation email function (for the on-booking packing emails on the four pages).
- Add the new reminder function, one small record table and an hourly schedule (for the timed reminders).

## Technical details

- Extend `supabase/functions/send-confirmation-email/packingList.ts` (pure, no Deno APIs) with a second, simpler shape for programme pages: `ProgramPackingConfig` (enabled, subject, intro, items or grouped sections, note, bikeBlock title/items, bikeWeekdays, bikeActivityIds, beforeDeparture, tripExtras keyed by circuit id, closing), `defaultProgramPackingConfig(program)`, `normalizeProgramPackingConfig(saved, program)` and `buildProgramPackingEmail(input)`. The existing camp exports and their output stay untouched.
- Programmes: `homeschooling`, `weekend-tamasha`, `little-forest`, `kenyan-experiences`. Date-based programmes reuse the existing "days after Kenya today" filter and date-only parsing. Experiences uses the preferred dates the form will now pass (`preferredDates` as YYYY-MM-DD) and the `circuit` it already sends.
- Tamasha bike detection: a child's per-date `selectedActivities` containing the `bike-training` activity (including the folded "Adult: ..." entries is not needed, adults cannot book it).
- Storage: `packingEmail` inside each page's existing `pageConfig` (the `experience_page` content item each editor already saves through `cmsService.updateExperiencePageConfig`), so no database change. Each page's `merge…Config` helper keeps and normalizes the new field.
- `index.ts`: after the confirmation is sent, when `programType` (or `registrationDetails.campType`) is one of the four programmes, read that page's published content item, normalize, build and send through the same Resend path and `email_deliveries` tracking (`notification_type: "packing_list"`), inside the existing try/catch.
- Editor: a new `ProgramPackingEmailFields` component beside `PackingEmailFields`, reusing its line-list and weekday-picker controls (exported from that file), placed in each editor's Form Config / Booking Form tab.
- Run `bun run sync:packing-email` to regenerate the inline block (sync script's export list gains the new functions) and keep the single-file deployment test passing.
- Tests in `scripts/tests/packing-email.test.ts`: Homeschool Friday vs Wednesday, rain note always present, Tamasha with and without bike training, Experiences coast / Mt Kenya / Mara extras, Little Forest off by default, past-only dates produce no email, malformed saved config falls back to defaults, camp output unchanged.
- Update the Packing List Email memory note and the AGENTS.md packing rule to cover programme pages.
- Timed reminders: a new single-file `send-packing-reminders` function, run hourly by a schedule set up the way the existing campaign schedule is. Each run works out Kenya's date and hour, and at 18:00 sends evening-before reminders for bookings with a day tomorrow; the 14-day, 3-day and day-after checks run once a day. It reads wording and switches from the saved configs only.
- `sendTimes` in every packing config: `{ onBooking, eveningBefore, days14, days3, dayAfter }`, each `{ enabled, subject, message }`. The existing camp `enabled` flag is read as `sendTimes.onBooking.enabled` so saved camp settings keep working.
- A new `packing_reminder_log` table (registration id, kind, session date, sent at) with a unique key on those three, written before sending, so a retry or overlapping run cannot send twice. Staff read-only; only the function writes.
- Reminder text builders live in `packingList.ts` beside the list builders, are inlined into both functions by the sync script, and are covered by tests: each switch off sends nothing, Friday/bike lines, one reminder per day, duplicates rejected, cancelled bookings skipped.
- First build step: confirm which tables hold Homeschooling, Tamasha, Little Forest and Experiences bookings and their dates and status, since the reminder function must read them directly.
