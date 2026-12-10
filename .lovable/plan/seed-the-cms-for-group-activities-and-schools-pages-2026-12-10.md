# Seed the CMS for Group Activities and Schools pages

## Goal

When staff open the editor for any of these six pages, every box already holds exactly what the public page shows today, so editing starts from the real text instead of old or sample wording.

- Schools: Homeschooling, Little Forest Explorers, School Adventures
- Group Activities: Weekend Tamasha, Team Building, Birthday Parties

## What I found (checked against the live saved content)

| Page | Saved in CMS | Public page shows | Editor opens with |
|---|---|---|---|
| Team Building | Old wording from Jan 2026 | New built-in profile (saved text is ignored, only the picture is used) | New profile, but nothing is saved until someone presses Save |
| Birthday Parties | Old "Parties & Celebrations" wording from Jan 2026 | New built-in rate card (saved text ignored, picture kept) | Same as above |
| Homeschooling | Old "Homeschooling Programs (Ages 4-16)" with retired packages | New Explorers / Adventure programme, mixed with the old saved activities list and form labels | The old title and retired packages, so the editor does not match the page |
| School Adventures | Saved Jan 2026 | Saved content | Saved content, but the editor's own sample text differs from the page's |
| Little Forest | Saved Nov 2026 | Saved content | Saved content, form wording merged slightly differently |
| Weekend Tamasha | Saved 4 Dec 2026, current | Saved content | Saved content |

Two more gaps:

- The **Forms** tab lists "Homeschooling", "School Experience", "Team Building" and "Parties" form cards from 2025. No public form reads them any more, so editing them changes nothing.
- The Homeschooling page shows "The Five Learning Segments", the signature activity and the commitment note, and the form uses "Preferred Day" and "Session Dates" labels, but the Homeschooling editor has no boxes for them.

## What will be done

1. **One source of wording per page.** Each editor will load its content through the same rule the public page uses, so an editor can never show something different from the page. The duplicate sample text inside the Homeschooling and School Adventures editors is removed.
2. **Seed the saved content.** For each of the six pages, the content the public page shows right now is written into the CMS: staff-saved text and pictures are kept, anything missing is filled from the page's current wording, and old retired wording that the page already ignores is replaced. After this, the saved content, the public page and the editor are identical.
3. **Homeschooling editor completed.** Add boxes for the five learning segments, the signature activity, the commitment note and the two missing form labels, so everything visible on that page can be edited.
4. **Forms tab made truthful.** The four unused form cards will open the real page editor at its Form section, which is the wording the public forms actually use. No saved data is deleted.
5. **Check.** For each page, compare the public page before and after seeding (must be unchanged) and confirm the editor shows the same text.

The public pages will look exactly the same after this; only what is stored and what the editors show changes.

## What you will need to do

Run one SQL file once (same way as the earlier files). It only updates a page if nobody has edited it since the file was produced, so a recent staff edit is never overwritten.

## Not included

- Camp pages and camp forms, Kenyan Experiences, and the home page.
- Prices, booking rules, payments and layouts stay as they are.

## Optional ideas

- Some headings and labels on these forms are fixed in the page and not editable anywhere, for example "School Registration", "Age Ranges", "Location", "Add-Ons", "Register Now", "Register Your Little Explorer". They can be made editable in a follow-up.
- The Kenyan Experiences and Day Camps cards in the Forms tab have the same "edits nothing" problem and can be handled the same way.

## Technical details

- Export a single `merge…Config(saved)` and default from each hook (`useHomeschoolingPageConfig`, `useSchoolAdventuresPageConfig`, `useLittleForestConfig`; Team Building, Parties and Tamasha already export theirs) and have both the hook and the editor call it. Verify in build that `WeekendTamashaEditor` loads through `mergeWeekendTamashaConfig`.
- Drop the stray nested `pageConfig.pageConfig` key found in the Homeschooling, School Adventures and Kenyan rows when merging.
- New script `scripts/seed-cms-pages.ts` (`bun run seed:cms`): reads the six published `experience_page` rows with the public key, runs each through its merge function, and writes `supabase/legacy-sql/20261211_seed_cms_pages.sql` with one guarded update per page (`where slug = … and updated_at = <value read>`), plus an insert when a row is missing. Team Building and Parties rows get the current `contentVersion` so saved text starts being honoured.
- Homeschooling: the seeded row carries `pricePerSession` packages so it is no longer treated as legacy; activities, what's included and form labels keep the values the public page shows today.
- `ContentManagement.tsx`: the `homeschooling-form`, `school-experience-form`, `team-building-form` and `parties-form` cards open the matching page editor with its Form tab selected; `program_form` rows stay untouched.
- Tests: for each page, `merge(seeded)` deep-equals `merge(current saved)`; editor and hook defaults are the same object; a legacy Homeschooling row still resolves to the new programme.
- One AGENTS.md rule: editors and public pages share one merge function per page.
