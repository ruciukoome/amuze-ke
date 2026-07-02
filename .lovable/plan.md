## Goal

Consolidate `/about/who-we-are`, `/about/what-we-do`, and `/about/team` into a single `/about` page composed of stacked sections, while keeping existing CMS content intact. Add an "Advanced Sections" CMS that lets marketing add fully custom sections (title, 1–2 subtitles, background color, image with alignment) to the About page.

## 1. Unified About page

Create `src/pages/About.tsx` rendering, in order:

1. **Who We Are** — reuse existing content from `WhoWeAre.tsx` (intro + Pillars temple + Purpose/Mission/Vision + PillarDialog). Extract into `src/components/about/WhoWeAreSection.tsx`.
2. **What We Do** — reuse existing content from `WhatWeDo.tsx` (intro paragraph + service cards grid). Extract into `src/components/about/WhatWeDoSection.tsx`.
3. **Custom sections (advanced CMS)** — render any published `about_custom_section` items ordered by `order`, interleaved by `order` value with the built-ins (built-ins get default orders 10, 20, 90 for Team) so marketers can slot custom sections anywhere.
4. **Meet Our Team** — refactor `TeamSection.tsx` to show only the first 4 members by default with a "See the rest of the team" toggle that reveals the remainder in the same grid. Preserve modal, recruitment section, CMS load logic.

Routing (`src/App.tsx`):
- Add `/about` → `About`.
- Keep `/about/who-we-are`, `/about/what-we-do`, `/about/team` as redirects to `/about#who-we-are` etc. (hash scroll) so existing SEO/back-links keep working. Add anchor IDs on each section.
- Update Navbar "About" links to point to `/about` (single entry) plus optional in-page anchor sublinks.

SEO: single `<SEOHead>` on `/about` with consolidated title/description; keep legacy pages minimal (301-style client redirect via `<Navigate replace>`).

## 2. Advanced Sections CMS

**Data**: reuse existing `content_items` table via `cmsService` with a new `content_type = 'about_custom_section'`. No schema migration needed — metadata is JSON.

`metadata` shape:
```
{
  subtitle1: string,
  subtitle2?: string,
  background_color: string,   // hex, e.g. "#f5f5f0"
  text_color?: string,        // optional, default forest-900
  image_url?: string,
  image_alignment: 'left' | 'right' | 'center',
  order: number,
  published: boolean
}
```
`title` uses `ContentItem.title`; body copy uses `ContentItem.content` (rich text / plain).

**Editor**: new `src/components/portals/marketing/editors/AboutCustomSectionEditor.tsx` modeled on `AboutSectionEditor.tsx`:
- Title input
- Subtitle 1 input (required)
- Subtitle 2 input (optional)
- Content textarea
- Background color picker (native `<input type="color">` + hex text field)
- Image upload (reuse existing storage upload helper used by other editors) + URL fallback
- Image alignment radio (Left / Center / Right)
- Display order number
- Published toggle

**Listing/management**: add an "About Sections" panel entry in the Marketing portal's Content Manager tab (next to the existing About Sections editor) that lists custom sections with edit/delete/reorder. Keep the existing pillar/intro editor untouched.

**Render component**: `src/components/about/CustomAboutSection.tsx`
- Full-width `<section>` with `style={{ backgroundColor }}`.
- Two-column layout when image present: image on chosen side; center alignment renders image above text, centered.
- Renders title (h2 Playfair), subtitle1 (lead), optional subtitle2 (muted), then content.
- Mobile: image stacks above content regardless of alignment.

Anchor id derived from slug so it's linkable.

## 3. Files to add / change

Add:
- `src/pages/About.tsx`
- `src/components/about/WhoWeAreSection.tsx`
- `src/components/about/WhatWeDoSection.tsx`
- `src/components/about/CustomAboutSection.tsx`
- `src/components/portals/marketing/editors/AboutCustomSectionEditor.tsx`
- `src/components/portals/marketing/AboutCustomSectionsManager.tsx` (list + CRUD wrapper)

Change:
- `src/pages/about/WhoWeAre.tsx`, `WhatWeDo.tsx`, `Team.tsx` → thin `<Navigate to="/about#..." replace />` redirects.
- `src/App.tsx` → add `/about` route.
- `src/components/Navbar.tsx` → consolidate About dropdown to single link (+ anchor items).
- `src/components/TeamSection.tsx` → 4-member preview + "See the rest" toggle (keep CMS load intact).
- `src/services/cmsService.ts` → add `getAboutCustomSections()` helper filtering by `content_type = 'about_custom_section'` ordered by `metadata->>order`.
- Marketing portal Content Manager tab → surface the new manager.

## 4. Non-goals / preserved

- Existing pillar/intro/services CMS records unchanged and continue to render.
- Design tokens (forest palette, Playfair headings) unchanged.
- No DB migration; uses existing `content_items` table.
- Team modal, recruitment section, and CMS loader untouched apart from the 4-preview toggle.

## Open question

For the legacy URLs (`/about/who-we-are` etc.), do you want them to redirect to the new `/about` page (recommended, keeps SEO simple) or continue to render standalone versions in parallel? Default in this plan: redirect.
