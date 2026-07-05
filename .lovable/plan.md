
# Homepage CMS + Typography Parity with About Page

Bring the homepage (`/`) to the same CMS capability level as the About page: each existing section becomes editable (text + images + typography per field), removable/hideable, and reorderable, and marketers can insert brand-new custom sections anywhere on the home page.

## 1. Sections covered on the homepage

`src/pages/Index.tsx` currently renders, in order:

1. `InteractiveHero` — rotating hero slides
2. `Announcements` — announcement cards
3. `ProgramsOverview` (inside `#programs`)
4. `YearlyCalendar`
5. `Testimonials`

Each becomes a CMS-managed "home section" with:
- Visibility toggle (show / hide without deleting)
- Order (drag to reorder)
- Text fields with inline `TypographyControls` next to every label (title, subtitle, eyebrow, body, CTA labels)
- Image upload where applicable (hero slides, custom sections)
- Delete for custom sections; built-in sections can be hidden but not deleted

## 2. Reuse the About page pattern

The About page already stores its layout as CMS "sections" fetched via `cmsService.getAboutSections()` and rendered through `CustomAboutSection`. We mirror this exactly:

- New CMS content type: `home_section` (stored in the same `content_items` table already used by About — no schema change).
- Each row's `metadata` carries: `sectionKey` (`hero` | `announcements` | `programs` | `calendar` | `testimonials` | `custom`), `visible`, `order`, `background` (color or `image_url` + `align`), and `typography.<fieldKey>` (title/subtitle/eyebrow/body/cta).
- `cmsService` gets `getHomeSections()` / `updateHomeSection()` / `reorderHomeSections()` helpers alongside the existing About equivalents.
- A one-time seed inserts the five built-in sections in the correct order if none exist (so the current homepage keeps rendering unchanged on first load).

## 3. Editors (Marketing Portal)

Add a new **"Home Page"** tab in the marketing portal that lists home sections with drag handles, visibility switches, and per-section edit dialogs — same UX as the existing About sections manager.

Editors used per section:
- **Hero** — reuse existing `HeroSlideEditor.tsx`; add `<FieldLabel typography>` on headline, subheadline, badge, primary CTA, secondary CTA. Slide image already supported.
- **Announcements** — existing `AnnouncementEditorDialog` handles individual announcements; the home section editor only exposes the section-level title/subtitle + typography + visibility.
- **Programs Overview** — new lightweight editor for the section heading/intro copy + typography; program cards themselves already have `ProgramEditor` / `ServiceItemEditor`.
- **Yearly Calendar** — section heading/intro + typography + visibility only.
- **Testimonials** — section heading/intro + typography; individual quotes stay in `TestimonialEditor`.
- **Custom Section** — new `HomeCustomSectionEditor.tsx` cloning `AboutSectionEditor`'s fields: eyebrow, title, subtitle(s), body, image + alignment (left/right/center), background color, and typography controls on every text field.

All text fields use the existing `FieldLabel` + `TypographyControls` from `src/components/portals/marketing/editors/shared/`.

## 4. Public rendering (`src/pages/Index.tsx`)

Refactor `Index.tsx` to:

1. Load `cmsService.getHomeSections()` (with the same `cms-content-updated` refresh listener About uses).
2. Iterate visible sections in `order` and render:
   - Built-in keys map to existing components (`InteractiveHero`, `Announcements`, `ProgramsOverview`, `YearlyCalendar`, `Testimonials`) with new optional `sectionMeta` prop for heading/intro + typography.
   - `custom` renders through a new `CustomHomeSection.tsx` (mirrors `CustomAboutSection.tsx` — same background/alignment/typography behavior).
3. Each existing homepage component gains a small header block that reads `metadata.typography.title` / `subtitle` / `eyebrow` and applies via `typographyToStyle(...)`.

If the CMS returns no sections yet, `Index.tsx` falls back to today's hard-coded order so nothing breaks pre-seed.

## 5. Global CSS

No changes beyond what was already done for the About typography pass. Inline styles emitted by `typographyToStyle` continue to win over the public heading defaults.

## Technical notes

- No new tables, no migration. Reuses `content_items` with a `type = 'home_section'` filter.
- Ordering uses the existing `order`/`display_order` integer column already present on About sections.
- Drag-reorder uses the same `@dnd-kit` setup the About manager uses.
- `sectionKey` is a metadata string, not an enum — new built-in section types can be added later without a migration.
- Custom section image alignment reuses the exact left/right/center logic from `CustomAboutSection`.

## Deliverables

**New**
- `src/components/home/CustomHomeSection.tsx` (public renderer for custom sections)
- `src/components/portals/marketing/editors/HomeSectionsManager.tsx` (list + reorder + visibility)
- `src/components/portals/marketing/editors/HomeCustomSectionEditor.tsx`
- `src/components/portals/marketing/editors/HomeBuiltInSectionEditor.tsx` (heading/intro + typography for announcements/programs/calendar/testimonials)

**Edited**
- `src/pages/Index.tsx` — CMS-driven section iteration
- `src/services/cmsService.ts` — `getHomeSections`, `updateHomeSection`, `reorderHomeSections`, seed helper
- `src/components/InteractiveHero.tsx`, `src/components/Announcements.tsx`, `src/components/forms/ProgramsOverview.tsx`, `src/components/YearlyCalendar.tsx`, `src/components/Testimonials.tsx` — accept optional `sectionMeta` and apply `typographyToStyle`
- `src/components/portals/marketing/editors/HeroSlideEditor.tsx` — wrap text fields with `FieldLabel` + `TypographyControls`
- Marketing portal shell (wherever About sections tab lives) — add "Home Page" tab wired to `HomeSectionsManager`
