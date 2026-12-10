# Seed Homeschooling content into the CMS

## Result
The Homeschooling CMS editor will open with the complete content currently shown on the public page, ready to edit. Seeding will not change the public wording, packages, prices, form behaviour, images, or other programme pages.

## Current state
- The live `homeschooling-page` entry exists, but its saved content does not yet contain the complete merged configuration shown publicly.
- The public page and editor already share `mergeHomeschoolingConfig`, and the editor has controls for page content, packages, learning segments, form text, and SEO.

## Changes
1. Generate a refreshed, Homeschooling-only SQL seed from the current live entry, using the same merge rule as the public page and editor.
2. Include the page title, subtitle, description, existing image, both packages and prices, five learning segments, signature activity, commitment note, activities, included items, all form headings and labels, buttons, messages, and SEO text.
3. Preserve staff edits and the existing image. Update only `homeschooling-page`; do not reseed the other five pages.
4. Guard the update with the live entry's current `updated_at` value so a newer staff edit is skipped rather than overwritten. Insert only if the Homeschooling entry is missing.
5. Verify the saved result is idempotent and produces exactly the same public content before and after seeding. Check that the editor loads the seeded values and can save a text change using isolated test data.

## Technical details
- Extend the existing CMS seed utility to support selecting only `homeschooling-page`.
- Generate `supabase/legacy-sql/20261211_seed_homeschooling_page.sql`; no database schema changes are needed.
- Update the CMS seed tests for the single-page option and run the relevant tests and checks.
- The SQL must be run once on the live database after generation. If it reports that Homeschooling was skipped because of a newer edit, regenerate it before running again.
