# Birthday Parties: page, form, pricing, payment and slot locking

## What stays as it is
The address /group-activities/parties, the Parties.tsx wrapper, navigation, footer and sitemap entries, the react-hook-form + zod setup, profile auto-fill, the sign-up dialog, security checks, lead capture, consent and refund dialogs, the loading skeleton, usePartiesPageConfig and its live update, partiesService list/get/update, staff export helpers, child rows, the custom-venue field and the contact fields. The design system is untouched.

## Content pack: what it contains and what it does not
The uploaded Birthday_Parties.docx contains only the SEO pack, the quick answer, the "facts to quote" table and the structured-data notes. It has no body copy for: Choose by age, the packages table descriptions, What's included / what parents bring, the extras table (beyond the two priced extras in your message), Where we host, How to book, and the list of "Questions parents ask".

Build step 1 therefore is: use the full pack if you send it; otherwise I write those sections only from facts in the pack and your message (prices, ages, venues, rules, refund terms, payment), keep them short, and list each drafted section for your review. Nothing will be invented about activities, durations or what parents bring; those fields stay empty and hidden on the page until filled in the editor.

## 1. Information page (all editable in the Parties editor)
- SEO: title, meta description, keywords, canonical (same address) and the three image alt texts from the pack.
- JSON-LD: Service provided by Amuse, area served Nairobi, a price offer per package in KES per child, and FAQPage built from the FAQ list (omitted while the list is empty).
- H1 "Birthday parties in the forest, or at your home" with the quick answer beneath it.
- Sections in the pack's order: Quick facts, Choose by age (2 and under, 3-15, 16+), Packages and prices (table with the three size tiers and a US$ guide at KES 130 = US$1), What's included and what parents bring, Make it extra special (extras table), Where we host, How to book, cancellation terms, Questions parents ask.
- The three existing cards (Karura, We Come to You, Overnight Camping) stay, with new wording.
- Rules stated on the page: no sound systems at Karura Gate F; archery at Ngong only; overnights never at Karura.
- Links to Weekend Tamasha, holiday camps and Team Building.
- A content-version marker (as on Team Building) so an older saved page keeps its picture but not its old wording.

## 2. Form
- Packages: Little Explorers, Pick & Play, Amuse Party (labelled Adventure Package for 16+), Ultimate Celebration (Ultimate Adventure for 16+).
- The age band comes from the child's date of birth on the party date. Little Explorers is offered only for 2 and under; the others for 3+. A selection that no longer fits is cleared with a message.
- "Number of children" (required) and "Adults to add to the bill" (optional) replace the guests number.
- Extras checklist replaces "Special Activities (Rock Climbing, Kayaking)": face painting and balloon art priced from the editor; the others marked "on request".
- "Special needs" becomes "Medical or allergy notes".
- Venues: Karura Gate F, Ngong Sanctuary, At my home/garden (existing custom-venue field), Overnight camping, and Tigoni kept until you confirm.
- Occasion defaults to Birthday and becomes optional.
- Validation: overnight is quote-only and cannot be combined with Karura; archery extras only at Ngong; start time before end time.

## 3. Pricing (rates saved in the editor, not in code)
- One self-contained pricing helper, src/utils/partiesPricing, used by the form, the editor preview and the payment function (same sync-and-parity approach as Team Building).
- Per child: Little Explorers 1,000; Pick & Play 1,000; Amuse Party 1,600 / 1,400 / 1,200; Ultimate Celebration 2,100 / 1,900 / 1,700 for 0-15 / 16-40 / 41+ children.
- Estimate = children x tier rate + fixed-price extras + billed adults x forest entry rate. Note shown: park entry is included for Karura bookings except Pick & Play.
- "On request" extras, overnight and travel charges show as "quoted" and switch off Pay in full.
- US$ guide shown beside the KES total.

## 4. Two ways to submit
- Pay in full (only when the whole amount is calculable): save the booking, open Paystack, then a new server function re-prices from the saved rates, verifies the payment, marks the booking paid, locks the slot, creates the invoice and QR code and sends the confirmation. The Paystack webhook forwards party payments to the same function, so a closed browser tab does not lose the payment.
- Book only: saved as an enquiry, no lock, quotation emailed to the client, staff notified as today. Staff can mark paid or lock later.
- Both capture the lead. Email failure never blocks the booking.
- If two families pay for overlapping slots, the second is paid but flagged as a conflict for staff to rebook or refund, with a clear message to the client (same handling as Team Building).

## 5. Slot locking
- Reuse the existing locked-dates table by adding: program ('team-building' default, or 'parties'), start_time and end_time. Team Building rows and its one-lock-per-day rule are unchanged.
- Party rule, enforced in the database: a new party lock is rejected when it overlaps another live party lock at the same venue and date, or when the venue already has its "max parties per day" (editor setting, default 1 for Karura Gate F).
- The public reads availability only through a function that returns fully booked days and taken time ranges, never notes or booking links.
- Date picker: fully booked days are struck through using the existing disabled-dates prop; on a partly booked day the taken times are listed and an overlapping time is refused.
- Availability is re-checked by an insert trigger at submit, which also forces public submissions to unpaid enquiries.
- Home/garden parties lock only when staff lock them.
- Staff date manager in the Parties editor: lock (venue, date, times, note) and release (with reason), reusing the Team Building manager.

## 6. Database and portals
- Migration on parties_registrations keeping existing columns, rows and policies: children_count, adults_billed, package, extras, estimated_total, payment_status, paystack_reference, quote_number, qr_code, paid_at, date_conflict; status gains enquiry/paid; package and venue checks widened; occasion made optional.
- partiesService.create saves the new fields, with a fallback to the old shape until the migration is applied.
- Staff booking list, details panel and CSV/PDF export show the new fields; staff can mark paid and lock a slot from the booking.
- Accounts: the Team Building quotations screen is extended to list party enquiries and quotations as well; quotation and invoice services are extended, not duplicated.
- Refund dialog: a party variant with your terms (full refund 7+ days before, 50% within 7 days, none within 48 hours or no-shows, park fees non-refundable, severe weather = reschedule). Other forms keep their current policy text.

## 7. Checks before I report done
- Tests for pricing tiers, age bands and package filtering, quoted-vs-payable rule, overlap and per-day limit logic, and parity between the form's pricing and the payment function.
- Lint on changed files, the existing test suites, build and check:sitemap.
- Browser run of the page (content, JSON-LD), live estimate, both submit paths with stubbed payment, a blocked slot and the conflict message.
- Real payments, the hosted database and a staff session cannot be exercised from here; I will say so.

## Steps you will need to do afterwards
Run the new SQL file on the hosted database, deploy the new parties payment function, and redeploy paystack-webhook and send-confirmation-email. Until then the form falls back to enquiry-only.

## Open points (please answer; defaults in brackets are what I will use)
1. Can you send the body copy (activities per package, what parents bring, extras list, FAQs)? [Draft from known facts only; leave unknown parts empty.]
2. Should Tigoni stay as a party venue? [Kept.]
3. Forest entry rate for billed adults: what amount? [Editable field, empty; while empty, adding adults makes the booking quote-only.]
4. Should a paid party at Karura Gate F also block Team Building on that day, and the reverse? [No, each programme locks separately.]
5. Tier by number of children: 15 children pays the 0-15 rate, 16 pays the 16-40 rate? [Yes.]
6. "From KES 700 each" for face painting and balloon art: per child or per party? [Per child, multiplied by number of children.]
7. Ngong Sanctuary: is park entry included there too? [Not stated as included.]
8. 16+ label: based on the birthday child's age? [Yes.]
9. Max parties per day at Ngong? [No limit; overlap rule only.]

## Technical details
- New: src/utils/partiesPricing.ts, scripts/sync-parties-pricing.ts, scripts/tests/parties.test.ts, supabase/functions/parties-payment/index.ts (single file), supabase/legacy-sql/20261208_parties_bookings.sql, a parties lock service built on a shared lock helper.
- Changed: PartiesProgram.tsx, usePartiesPageConfig.tsx, PartiesPageEditor.tsx, Parties.tsx (SEO/JSON-LD only), RefundPolicyDialog.tsx (variant prop), programRegistrationService.ts, eventBookingDetails.ts, ProgramRegistrationsManager.tsx, TeamBuildingQuotations.tsx, TeamBuildingDateManager.tsx (generalised), teamBuildingLockService.ts (program filter), quotationService.ts, invoiceService.ts, paystack-webhook, send-confirmation-email, package.json scripts, AGENTS.md.
- SQL: ALTER team_building_locked_dates ADD program/start_time/end_time; recreate the partial unique index scoped to program = 'team-building'; parties lock trigger takes an advisory lock on (venue, date) before checking overlap and the daily maximum read from the saved Parties config; SECURITY DEFINER read function parties_unavailable_slots(venue) granted to anon; grants and RLS as in the Team Building file.
