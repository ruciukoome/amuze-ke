# Team Building: package tiers on the booking form

## What changes for a client

The booking form gets a new "Package" choice, and the price is worked out from the package, the group size and the venue, exactly as on the new rate card.

| Package | Length | Activities | Up to 15 | 16 – 40 | 41+ |
| --- | --- | --- | --- | --- | --- |
| Team Starter | 2–3 hours | Any 2 | 1,000 | 1,000 | 1,000 |
| Team Challenge | Half day | Up to 5 | 1,700 | 1,500 | 1,300 |
| Team Ultimate | Half or full day | 5 + 1 add-on | 2,300 | 2,100 | 1,900 |

Rules the form applies:

- Karura Gate A adds KES 1,000 per person to any package.
- "Your own venue" offers Team Starter only, plus the single KES 2,000 event fee.
- Team Starter at a forest venue: KES 1,000 per person, Pay in full allowed, with a clear note that forest entry is paid separately at the gate.
- Team Challenge and Team Ultimate show "forest entry included".
- Team Ultimate asks the client to pick its one included add-on: archery (Ngong only), canvas or T-shirt painting, or mountain biking. It costs nothing extra. Any further add-ons stay "quoted by our team".
- The package sets the length: Starter is 2–3 hours, Challenge is half day, Ultimate lets the client choose half or full day.
- Overnight stays a separate choice and is always quoted, as are Bracken Hurst and all quoted extras. These still go through "Book only" with a quotation.
- The live estimate shows the working, for example "50 people × KES 1,300 (Team Challenge, 41+ rate)", so the client sees which size band applied.
- Minimum group of 15 and all existing venue rules (no archery at Karura, no sound systems at Gate F, no overnights at Karura) stay as they are.

## What changes for staff

- Team Building editor, Venues & Rates: a package table with the three size-band prices per package, the two size limits (15 and 40), an "extra per person" amount per venue (Gate A: 1,000), the own-venue event fee, and the list of add-ons Ultimate may include. All rates remain editable there, none are fixed in the page.
- The public rates table on the Team Building page is drawn from these same saved rates, so the page and the calculator can never disagree. The rates note and the "How much does team building cost?" answer get the new wording (from KES 1,300 per person).
- Staff booking views, the quotation, the invoice, the confirmation email and the exports show the package, the size band and the included add-on.

## Payments

- Pay in full keeps working the same way: the amount is re-priced on the server from the saved rates, package and group size before a booking is marked paid, so an amount sent by the browser is never trusted.
- The invoice lists the package line, the Gate A extra and the event fee as separate lines.
- Older bookings made before packages existed keep their saved estimate and stay quotation-only; they are not re-priced.

## Steps

1. Extend the shared Team Building price rules with packages, size bands, venue extras and the included add-on; old saved venue rates are read safely and replaced by the new defaults.
2. Add the Package and included add-on fields to the form, link length to package, and update the live estimate and Pay in full hint.
3. Update the editor's Venues & Rates section and draw the public rates table from the saved rates.
4. Update quotation, invoice lines, email, staff views and exports.
5. Regenerate the payment check so it prices identically, and extend the Team Building tests with the rate card figures (15, 16, 40, 41 people; Gate A; own venue; Starter at a forest; Ultimate add-on at Karura rejected for archery).
6. Check the form in the browser on desktop and phone.

## After the build, you will need to

- Run one small database script (adds the included add-on field and allows the new package names).
- Redeploy the Team Building payment function.

## Technical details

- `src/utils/teamBuildingPricing.ts` stays self-contained: add `packages` (key, label, rates[3], formats, includesEntry, includesAddOn), `tierLimits`, venue `extraPerPerson` and `starterOnly` (replacing use of `perPerson` except null = quoted); `estimateTeamBuilding` returns package, tier, rate, surcharge; `tbRuleErrors` gains package/format/add-on checks. Run `sync:team-building` and `test:team-building`.
- `team_building_registrations.package` already exists; new SQL adds `included_addon text` and replaces any CHECK on `package` with starter/challenge/ultimate or NULL (NOT VALID for old rows).
- Design, colours and layout unchanged; the new fields reuse the existing select and checkbox styles.

## Assumptions to confirm

- A full-day programme is available only with Team Ultimate (the card lists Team Challenge as half day).
- Rowallan day programmes use the same package rates as Karura Gate F and Ngong.
