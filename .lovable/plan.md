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

## What your team can edit

A new "Packing List Email" section in each page's editor (Homeschooling, Weekend Tamasha, Little Forest Explorers, Experiences), in the same style as the camp one:
- On/Off switch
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

- WhatsApp messages
- The 6:00 PM evening-before reminder, the 14-day and 3-day reminders, and the day-after feedback message
- Medical and consent form tracking, and the form link
- Meeting point and meeting time, and each child's name on Experiences (that form collects a group leader, participant counts and preferred dates only)
- The "own bike or hire" question on Tamasha (the email shows both lines instead)
- Blocking bookings in Homeschool breaks or on Tamasha closed dates (dates already follow your published calendar)
- Changing bike wording in camps, parties, team building, leads and quotes

## After the build

The email function must be redeployed for families to start receiving the new emails; until then only the editors change. I will tell you when that step is ready.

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
