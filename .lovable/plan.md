# Birthday Parties: align with the Amuse Celebrations Rate Card

## What changes for parents and staff

1. New prices per child
   - Little Explorers (2 and under): KES 1,200 at every group size (was 1,000)
   - Pick & Play: KES 1,000 at every group size (unchanged)
   - Amuse Party / Adventure Package: KES 1,700 (up to 15), 1,500 (16-40), 1,300 (41+) (was 1,600 / 1,400 / 1,200)
   - Ultimate Celebration / Ultimate Adventure: KES 2,300 / 2,100 / 1,900 (was 2,100 / 1,900 / 1,700)

2. Extras are all priced on request
   - Face painting and balloon art lose their KES 700 per child price.
   - Choosing any extra makes the booking "Book only": the parent gets a quotation, staff are notified, and the date is not locked until staff lock it.
   - The extras list on the page and in the form follows the rate card's partner list (face painting, balloon art, clowns, photo booth, bouncy castle, mascot appearances and the rest of the card's page 6), plus archery at Ngong only.
   - The extras note uses the card's wording: extras come from vetted partners, are coordinated by Amuse, quoted with the party and paid on top of the package price.

3. Forest entry
   - Entry is included in every package except Pick & Play, at Karura and at Ngong Road Forest Sanctuary (today the form only says this for Karura).
   - For Pick & Play at either forest, the form and page say entry is paid separately at the gate. The online amount stays at KES 1,000 per child, as now.
   - Adults: the number of adults is still recorded on the booking but no longer forces "Book only". Adults are not charged online; their forest entry is paid at the gate.
   - Gate-fee disclaimer: whenever gate fees are not part of the amount (adults attending, or Pick & Play at a forest), the estimate and the Pay in full step show "This payment does not include forest gate fees, which are paid at the gate." The same line appears on the invoice, the quotation and the confirmation email. The wording is editable in the Parties editor.

4. Page wording
   - Quick answer, quick facts, packages note, "what's included", the price question in the FAQ, the search description and the price data read by search engines all show the new figures and price ranges (KES 1,300-1,700 and KES 1,900-2,300).
   - New line: every forest booking includes at least one nature-based activity, such as a nature walk or bushcraft.

5. Online payment
   - "Pay in full" charges the new rates; the payment check on the server uses the same rates and rejects an amount worked out from the old ones.
   - Quotations, invoices, confirmation emails, staff views and exports pick up the new rates automatically because they read the same saved prices.

6. Existing bookings
   - Bookings already made keep the amount saved with them. Nothing is re-priced.

## Steps

1. Update the default party prices, extras and forest-entry rule, and the default page wording.
2. Regenerate the payment function's copy of the pricing so the server prices identically.
3. Update the price tests to the new figures and add tests for: every extra forces "Book only"; adults with no entry rate stay payable and set the gate-fee flag; forest entry shown as included at Ngong; Pick & Play entry paid at the gate.
4. Add a one-time SQL file that updates the saved Parties page so the live site and the editor show the new rates, extras and wording.
5. Check the page and the form in the browser: each package at each group size, an extra switching the booking to "Book only", and the forest-entry notes at Karura and Ngong.

## What you will need to do afterwards

- Run the new SQL file once on the live database.
- Redeploy the parties payment function.
- Until both are done, the live page keeps showing and charging the old rates.

## Points I am assuming (tell me if any is wrong)

- Tigoni is not treated as a forest venue, so no forest-entry note appears there.
- Staff edits made to the Parties page in the editor since 10 December are kept; the SQL only replaces the prices, the extras and the sentences that quote the old figures.
- The field "adults to add to the bill" is reworded to "adults attending", since adults are no longer billed online. If a forest-entry rate per adult is ever set in the editor, adults are charged at that rate and the disclaimer covers only Pick & Play.

## Technical details

- `src/utils/partiesPricing.ts`: new `rates` in `DEFAULT_PARTIES_PRICING`; all extras `price: null`; extend the extras list to the rate card's partner extras (keys kept for face-painting, balloon-art, archery, decor, catering, photography so saved bookings still resolve); add a `forest` flag on venues (karura-f and ngong true) and make `parkEntryIncluded` in `estimateParty` use it, plus an `entryAtGate` flag (Pick & Play at a forest venue, or adults > 0 with `adultEntryRate` null). With `adultEntryRate` null, adults no longer push to `quoted`, so `payable` stays true; the server re-check in `parties-payment` follows from the synced helper. Disclaimer text lives in `formConfig.messages` and is passed to invoice/quotation notes and the confirmation email. `normalizePartiesPricing` already merges saved values over defaults by key, so new extras appear without a saved entry.
- `src/hooks/usePartiesPageConfig.tsx`: default copy (quickAnswer, quickFacts, packagesNote, included, extrasNote, price FAQ, metaDescription); bump `PARTIES_CONTENT_VERSION` only if the merge needs it, otherwise rely on the SQL.
- `src/components/forms/PartiesProgram.tsx`: entry note uses the estimate flags instead of the `karura-f` check; JSON-LD offers come from the saved rates already.
- `bun run sync:parties`, then `bun run test:parties`; update `scripts/tests/parties.test.ts`.
- `supabase/legacy-sql/20261215_parties_rate_card.sql`: a guarded `update content_items ... where slug = 'parties-page' and metadata ? 'pricing'` (two rows share this slug; only the one holding `pricing` is touched) using `jsonb_set` for `pricing.packages[*].rates` and `pricing.extras`, and for the content fields that quote prices; wrapped in a `$do$` block that raises when no row or more than one row matches.
- Live state confirmed today: the saved row (updated 2026-12-10) still holds rates 1000 / 1000 / 1600-1400-1200 / 2100-1900-1700 and KES 700 on face painting and balloon art, so a code-only change would not alter the live page.
- Memory for Birthday Parties is already updated with the new rates and the on-request rule.
