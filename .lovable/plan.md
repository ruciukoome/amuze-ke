# Make Schools and Group Activities form headings and labels editable

## Result
Staff can change form headings, field labels and section labels from each page’s existing CMS **Form** tab. The public forms keep their current wording and appearance until staff save a change.

## Confirmed findings
- School Adventures has fixed text for **School Registration**, **Age Ranges**, **Location** and **Add-Ons**, despite already reading other labels from its page configuration.
- Homeschooling has a fixed **Register Now** heading and **Add-Ons** label.
- Little Forest has a fixed **Register Your Little Explorer** heading.
- Team Building already has an editable form title, but several field and section labels remain fixed.
- The existing editors expose different sets of form settings; the School Adventures, Homeschooling and Little Forest editors already render their configured field labels.

## Changes
1. **Complete the form text settings across all six pages:** School Adventures, Homeschooling, Little Forest Explorers, Weekend Tamasha, Team Building and Birthday Parties. Audit each registration form for remaining fixed headings, field labels, section labels and form action captions, and connect those to its page configuration. Keep already-editable text working as it does now.
2. **Add the missing controls to each CMS Form tab.** Include a clearly labelled Form heading setting and editable section labels, alongside the existing field labels and buttons. The examples above must each have a working control on the relevant page.
3. **Preserve the current public wording as defaults.** Populate every new control with the wording currently shown on its form. Merge older saved configurations with the new defaults without replacing staff edits, prices, pictures or existing settings.
4. **Keep saved CMS content aligned.** Extend the existing CMS seed process to include the new text settings and regenerate the guarded seed file from fresh saved content. Running that file remains a separate, explicit step; opening an editor must not depend on it having been run.
5. **Verify editing end to end.** Change representative headings and labels in each editor, save, reopen and confirm the public form displays the saved wording. Use a real staff session if available; clearly report any checks limited to stand-in data. Also confirm older saved entries still show today’s defaults and run the relevant existing regression tests.

## Boundaries
- No changes to the public forms’ layout, colours or typography.
- No changes to booking rules, required fields, option identifiers, prices, dates, payments or submission behaviour.
- Editing labels does not rename stored booking fields or alter required-field indicators.
- This covers registration form text, not unrelated page write-ups, shared sign-in screens or consent/refund policy wording.

## Technical approach
- Store new text settings under each existing `formConfig`, using the page’s current title, field and button conventions and adding section-label settings where needed.
- Update the six configuration types/defaults/merge functions, their public forms and their existing editors together. Merge field entries deeply enough to retain saved labels and fill newly introduced settings.
- Reuse `cmsService.updateExperiencePageConfig` and the current CMS refresh mechanism; no new database tables or migration are required.
- Extend `scripts/cms-seed.ts` through the shared page merge functions so seeded values and editor defaults stay consistent.
