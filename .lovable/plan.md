# CMS-controlled attendee counts and ages

## Goal
Simplify attendee entry on Kenyan Experiences and Birthday Parties, while letting staff manage the new field wording and age cut-offs through the existing CMS editors.

## Kenyan Experiences form
1. Replace the repeating participant-name list with two compact number fields, defaulting to **Ages 9–12** and **Ages 13–17**.
2. Calculate and show the total participants automatically. Require at least one participant and whole, non-negative counts.
3. Use the total for the existing estimated invoice amount; include the age-band breakdown in the saved registration, lead and confirmation details instead of individual participant names.
4. Keep the current layout, contact details, profile auto-fill, dates, consent, dialogs, submission flow and visual design unchanged.

## Birthday Parties form
1. Keep one birthday-child name and the optional medical/allergy note; remove the additional-child rows and Add Child button.
2. Replace Date of Birth with a compact **Age Turning** selector from 1 through 17 and **18+**.
3. Keep total children and optional adults attending as the headcount fields.
4. Determine package eligibility from Age Turning: by default, ages 1–2 allow Little Explorers only, ages 3–15 allow the other packages, and 16+ uses the Adventure package names. Clear an incompatible selected package when the age changes.
5. Keep the current venue, date/time, extras, quotation, Paystack, lead, consent and security flows unchanged.

## CMS controls
- **Kenyan Experiences → Form Config:** edit the attendee-section heading, both band labels, placeholders, total-participant wording and short guidance. Set numeric minimum/maximum ages for the two bands; defaults remain 9–12 and 13–17.
- **Parties → Form:** edit the birthday-child, Age Turning, headcount and guidance wording.
- **Parties → Packages & Prices:** set the oldest Little Explorers age (default 2) and the first teen/Adventure age (default 16). The middle band is derived automatically.
- Validate CMS age settings before saving: whole numbers, each minimum no greater than its maximum, contiguous non-overlapping Experience bands, and Party rules that leave a valid middle band. Restrict the teen cut-off to 18 or below so the **18+** choice remains unambiguous.
- Generate numeric age-range captions from the saved cut-offs so the form cannot display ranges that disagree with its rules.
- Merge new settings with existing saved CMS content without replacing unrelated page copy, images, prices or staff edits. Saving continues to trigger the existing live CMS refresh.

## Records and compatibility
- Store Experience submissions in the existing participants JSON as age-band rows with counts; update admin details, exports, invoice calculations and email summaries to understand both these rows and older per-participant records.
- Store Age Turning in the existing party children JSON. Staff details, quotations, exports and emails show the turning age and derived band.
- Preserve old party bookings: where Age Turning is absent, continue deriving the band from the stored date of birth and party date.
- No new registration table or column is required for these JSON and CMS-config changes.

## Payment safeguards
- Extend the shared party pricing helpers to derive bands from Age Turning and the CMS age cut-offs.
- Re-sync the single-file `parties-payment` function. Server verification must re-read the saved Age Turning and current CMS rules, then re-check package eligibility and price; never trust a browser-supplied band or amount.
- Keep a date-of-birth fallback for older bookings and reject invalid or inconsistent age settings rather than guessing.

## Checks
- Unit tests for counter totals, zero/invalid counts, invoice quantities, and old/new Experience record summaries and exports.
- Party tests for default and edited cut-offs, boundary ages, 18+, invalid CMS ranges, incompatible packages, old date-of-birth records and browser/payment-function parity.
- Run the existing party test/sync checks and type checking.
- Verify CMS save, close/reopen and public-form refresh for both pages.
- Exercise complete enquiry submissions and party package changes at desktop and phone sizes with controlled test data; no real payment will be made.

## Live application
The updated `parties-payment` function must be deployed before new paid party submissions rely on Age Turning. No database migration is expected.
