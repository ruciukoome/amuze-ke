
# Home CMS — Card Sections + Hide/Delete Controls

Two additions to the existing Home Page tab in Content Management:

1. A new **"Cards / Grid"** custom section type that lets you build a row of cards (like *Choose Your Adventure*), each with optional image, title, write-up, and a link to any existing page.
2. Clearer, always-visible **Hide/Show and Delete** controls on the section list so you can hide built-ins (Hero, Announcements, Programs, Calendar, Testimonials) or fully delete custom sections when revamping.

Everything reuses the existing `about_section` + `scope='home'` storage — no DB migration.

---

## 1. New "Cards / Grid" section kind

Extend `HomeSectionEditor.tsx` so the **Section Kind** dropdown adds a third option alongside *Built-in* and *Custom (text/image)*:

- `custom_cards` — Cards / Grid section

When this kind is selected the editor shows:

- **Section header** — eyebrow, title, subtitle (each with `FieldLabel` + `TypographyControls`, same as today).
- **Layout** — columns per row (2 / 3 / 4), background color.
- **Cards list** — a repeater with add / remove / drag-reorder. Each card has:
  - Image (upload to `content-images` bucket, same helper as the custom editor) — optional
  - Title (with typography popover)
  - Write-up / short body (with typography popover)
  - Link target — a `<Select>` populated from an internal route list (Home, About, Programs, each Program detail, Camps, Experiences, Parties, Team Building, Gallery, Blog, Contact, etc.), plus an **"External URL"** option that reveals a URL input
  - Link label (defaults to "Learn more")
  - Optional badge / eyebrow text on the card

Stored in `metadata.cards: Array<{ id, image_url, title, body, link_type: 'internal'|'external', link_to, link_label, badge, typography }>` and `metadata.columns: 2|3|4`. `section_kind = 'custom_cards'`.

## 2. Public renderer

New `src/components/home/CardsGridSection.tsx`:

- Renders the section header via the same `SectionHeader` pattern used in `Index.tsx`.
- Renders cards in a responsive Tailwind grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-N`) using the existing card visual language (rounded, subtle shadow, hover lift — matches *Choose Your Adventure*).
- Each card is wrapped in `<Link to=...>` for internal routes or `<a href target=_blank rel=noopener>` for external.
- Applies per-field typography via `typographyToStyle`.
- No new colors or fonts — uses existing semantic tokens (`bg-card`, `text-foreground`, `text-muted-foreground`, `border`, `shadow-sm`).

`Index.tsx` renders `custom_cards` sections through `CardsGridSection` instead of `CustomHomeSection`.

## 3. Hide / Delete UX on the section list

In `ContentManagement.tsx` Home tab, update each row in `renderContentList` for home sections to show three explicit action buttons:

- **Show / Hide** toggle button (eye icon) — one click flips `metadata.visible` via `cmsService.updateContent` and dispatches `cms-content-updated`. Works for both built-in and custom entries. If a built-in section has never been overridden yet, the toggle first creates its `home-<kind>` record with `visible=false`.
- **Edit** (existing) — opens `HomeSectionEditor`.
- **Delete** — only enabled for `custom` and `custom_cards`. For built-ins the button is disabled with a tooltip: *"Built-in sections can only be hidden, not deleted."* This prevents accidentally removing structural sections while still allowing a full revamp of any custom section.

The row already shows a **Hidden / Visible** badge; keep it and make sure it reflects the toggle immediately (optimistic update, per project rule).

## 4. Small preview refinements

`LivePreviewPanel` already auto-refreshes on `cms-content-updated`. The Show/Hide toggle dispatches the same event, so the preview reflects hide/delete/reorder within the existing 600 ms debounce — no changes needed there.

---

## Technical notes

- No schema changes. Everything stored in `content_items` with `content_type='about_section'`, `metadata.scope='home'`.
- Reuses `content-images` Supabase storage bucket for card images.
- Internal route list lives in a new tiny constant `src/lib/homeLinkOptions.ts` so it can be extended without touching the editor.
- Drag-reorder inside the cards repeater uses the same `@dnd-kit` setup already in the About manager.
- No design token, color, font, or global CSS changes (respects project design constraints).

## Deliverables

**New**
- `src/components/home/CardsGridSection.tsx`
- `src/lib/homeLinkOptions.ts`

**Edited**
- `src/components/portals/marketing/editors/HomeSectionEditor.tsx` — add `custom_cards` kind, cards repeater, columns/layout, link picker
- `src/pages/Index.tsx` — route `custom_cards` to `CardsGridSection`
- `src/components/portals/marketing/ContentManagement.tsx` — Show/Hide toggle button, Delete-disabled-for-builtins, tooltip copy
