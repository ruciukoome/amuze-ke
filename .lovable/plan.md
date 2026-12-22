# Close the privacy and access gaps

## What I checked just now
- **Database access.** The old rule that lets any signed-in person read, edit and delete bookings is in the project's history, and so is the fix dated 8 October 2026. A harmless test against the live database shows the fix's staff check exists there, and a visitor who is not signed in sees no bookings, payments or staff roles. That points to the fix having been run, but it does not prove the old rules were removed: only a look at the live rules as an administrator can.
- **Sign-up is open on purpose** for parents (to see their own bookings). Staff sign-ups wait for approval. The fix is what stops a parent account from seeing other families.
- **Forms.** No booking form mentions privacy beside its submit button; only the photo consent and refund terms appear.
- **Privacy policy.** The live page shows a version saved in the content editor. It does not mention lawful basis, the ODPC, the right to object, data portability, transfers outside Kenya, or the 7-year period.
- **Retention.** Nothing in the system removes or anonymises old records.
- **Cookies.** Confirmed: the banner saves the choice under one name and page tracking looks for another, so the site's own page tracking never switches on. Closing the banner with the X saves nothing.
- **ODPC registration.** Cannot be seen from the project.

## Step 1 — Confirm the database lock (first, needs you)
I will give you one short read-only query to paste into your database's SQL editor. It lists the live access rules for bookings, payments, invoices and attendance.
- If only the staff, parent-own and public-booking rules appear: confirmed closed, nothing to run.
- If any older "anyone signed in" rule appears: I prepare a small script that removes only those leftover rules, so newer rules added since October are not disturbed, and you run it once.

I will not re-run the October script blindly, because it clears every rule on those tables and could undo later work.

## Step 2 — Privacy note on every booking form
A short line directly above each submit button: what the details are used for (processing the booking, your child's safety on the day, payment and contact about the booking) with a link to the Privacy Policy. Same small grey text style as existing form notes; no layout change.

Covers: Holiday Camps, Homeschooling, Weekend Tamasha, Little Forest, Kenyan Experiences, Team Building, Parties, School Adventures, the Contact form and parent sign-up.

## Step 3 — Privacy policy
Add the missing sections to the starting text:
- Lawful basis for each use (contract, consent, legal duty, legitimate interest)
- Right to object and right to data portability
- Right to complain to the Office of the Data Protection Commissioner, with its contact details
- Transfers outside Kenya (hosting, email and payment providers) and the safeguards
- Retention, matched to Step 5
- Cookies and tracking, rewritten to match what the site really does (Step 4)

Because your live policy is a saved version, the Privacy Policy editor gets an **Add missing sections** button. Staff review the new sections and save; nothing on the live page changes until then.

This wording is a draft. Please have your legal adviser confirm it before saving.

## Step 4 — Cookies and tracking
- One saved choice shared by the banner and page tracking.
- The site's own page tracking stays off until a visitor presses Accept, and stops again if they decline.
- The visitor reference the tracking stores in the browser is only created after Accept and is removed on Decline.
- Earlier choices already saved by visitors are honoured, so nobody is asked twice.
- A "Cookie settings" link in the footer to change the choice later.
- The banner text is corrected to say what is actually stored.

Separately, Lovable's own visitor statistics are switched on for this project, including clicks. They use no cookies and identify no one, and the banner does not control them. The policy will describe them and the one necessary hosting cookie. Tell me if you would rather have them switched off.

## Step 5 — Retention
- A new staff-only screen under Governance lists bookings older than 7 years, by programme and year.
- An administrator can anonymise a selected batch: names, phone numbers, emails, child details and medical notes are blanked; amounts, dates and receipts stay so the accounts remain correct.
- Nothing is removed automatically, and every batch is recorded with who ran it and when.
- This needs one setup script run once on your database, which I will prepare.

## Step 6 — ODPC registration (yours)
I cannot register or check this. The policy will not claim a registration number until you give me one.

## Not changed
Colours, fonts, layouts, prices, booking and payment behaviour, and how staff screens work.

## Still open from before
Earlier saved versions of the code still hold the three screenshots; the project still needs to be set to private.

## Technical details
- Step 1 query: `select tablename, policyname, roles, cmd, qual from pg_policies where schemaname='public' and tablename in (...)`. Evidence so far: `rpc('is_approved_staff')` resolves on the live API (unknown function returns PGRST202); anon head-count on `camp_registrations` and `user_roles` is 0. Cleanup script, if needed, drops only policies whose `qual` is `true` for `authenticated` on those tables.
- Step 2: shared `PrivacyNotice` component in `src/components/forms/`, text from one constant; added beside the submit button in each form listed.
- Step 3: new default sections in `PrivacyPolicy.tsx` and `LegalPageEditor.tsx` from one shared list in `src/lib/privacyPolicySections.ts`; `missingPolicySections(saved)` drives the editor button; test for it.
- Step 4: `src/lib/cookieConsent.ts` (`getConsent`, `setConsent`, subscribe; reads legacy `cookieConsent` and `amuse-cookie-consent`); `usePageTracking` and `siteAnalyticsService` gate on it, `amuse_visitor_id` created only when accepted and cleared on decline; tests: no tracking without Accept, legacy keys honoured, decline clears the id.
- Step 5: `supabase/legacy-sql/…_retention.sql` with `retention_candidates()` and `anonymise_registrations(ids uuid[])` (admin-only, security definer, logs to `retention_log`, skips rows with open balances); Governance screen reads and calls them.
- Lovable analytics: `visitor_analytics_enabled` and `click_tracking_enabled` are both true; site is not published through Lovable at the moment, so this applies once it is.
