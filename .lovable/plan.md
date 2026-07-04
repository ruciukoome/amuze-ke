
# Inline Typography Controls in CMS

Replace hard-coded global font/color rules with per-field typography controls the marketing team can adjust from the CMS. Every editable text field on public-facing content gets a small control cluster next to it. Whatever the user sets wins; unset fields fall back to today's defaults (Playfair + forest-900 for headings, etc.).

## 1. Shared control component

Create `src/components/portals/marketing/editors/shared/TypographyControls.tsx`:

- Compact popover trigger (Type icon) that sits inline next to any label/input.
- Reads/writes a small `TypographyStyle` object:
  ```ts
  type TypographyStyle = {
    fontFamily?: 'playfair' | 'inter' | 'serif' | 'sans' | 'mono';
    fontSize?: 'xs'|'sm'|'base'|'lg'|'xl'|'2xl'|'3xl'|'4xl'|'5xl';
    fontWeight?: 'light'|'regular'|'medium'|'semibold'|'bold';
    align?: 'left'|'center'|'right';
    color?: string; // hex; brand swatches + custom picker
  };
  ```
- UI: font-family dropdown (5 curated options), size dropdown (Tailwind scale tokens), weight dropdown, alignment toggle group, color = 6 brand swatches (`forest-900 #2b4321`, primary, secondary, accent, muted-fg, white) + native color picker for custom.
- Reset button clears the object so global defaults resume.

Create `src/lib/typography.ts` with:
- `TYPOGRAPHY_FONTS`, `TYPOGRAPHY_SIZES`, `TYPOGRAPHY_WEIGHTS` maps.
- `typographyToStyle(style?: TypographyStyle): React.CSSProperties` producing inline `style` (fontFamily, fontSize in rem, fontWeight, textAlign, color). Returns `{}` when undefined.
- `<TypographyText as="h2" style={style} className="...">children</TypographyText>` helper so public pages don't repeat spread logic.

## 2. Storage shape (no schema changes)

All editors already persist metadata via `cmsService.updateContent` / `updateExperiencePageConfig` / `updateCampPageConfig` / `updateProgramFormConfig`. Add a single sibling key per text field:

```
metadata: {
  ...existing,
  typography: {
    title:    { fontFamily:'playfair', fontSize:'3xl', color:'#2b4321', ... },
    subtitle: { ... },
    eyebrow:  { ... },
    body:     { ... }
  }
}
```

No migration required — missing keys just fall through to defaults.

## 3. Editor integration (all editors)

For each editor listed, add `<TypographyControls />` inline next to each text/heading input:

- `AboutSectionEditor.tsx` — eyebrow, title, subtitle, body
- `HeroSlideEditor.tsx` — headline, subheadline, CTA label
- `CampPageEditor.tsx` — hero title, hero subtitle, section titles
- `ExperiencePageEditor.tsx`, `KenyanExperiencesPageEditor.tsx`, `HomeschoolingPageEditor.tsx`, `PartiesPageEditor.tsx`, `SchoolAdventuresPageEditor.tsx`, `TeamBuildingEditor.tsx`, `LittleForestEditor.tsx` — title, subtitle, section headings
- `ProgramEditor.tsx`, `ServiceItemEditor.tsx`, `ActivityDetailEditor.tsx`, `TeamMemberEditor.tsx`, `TestimonialEditor.tsx`, `BlogPostEditor.tsx`, `CreativeBlogEditor.tsx`, `LegalPageEditor.tsx`, `CampFormEditor.tsx`, `ProgramFormEditor.tsx`, `SiteSettingsEditor.tsx`, `AnnouncementEditorDialog.tsx` — same treatment for their visible text fields
- `src/components/content/RichTextEditor.tsx` — no change (already has its own toolbar)

Each editor keeps a local `typography` object in state, reads existing values from metadata on load, and writes back on save under `metadata.typography.<fieldKey>`.

## 4. Public-page rendering

Update the corresponding renderers to consume `metadata.typography.<key>` and pass it through `typographyToStyle`:

- `src/components/about/CustomAboutSection.tsx`, unified `About.tsx` sections
- `Hero.tsx` / `InteractiveHero.tsx`
- Camp/Experience/Program page components (via existing config hooks in `src/hooks/use*PageConfig.tsx`)
- `Testimonials.tsx`, `TeamSection.tsx`, `TeamMemberCard.tsx`, `ServiceItem` renders, `ProgramHighlights.tsx`, `AnnouncementCard.tsx`, `BlogPost.tsx`, legal pages, `SiteSettings`-driven strings

Pattern:
```tsx
<h2
  className="text-3xl font-bold"
  style={typographyToStyle(config?.typography?.title)}
>
  {config.title}
</h2>
```

## 5. Global CSS override behavior

Keep the existing `body.is-public h1/h2/h3 { Playfair + #2b4321 }` rule in `src/index.css` as the default. Because `typographyToStyle` emits inline `style`, any CMS-set values automatically win over the stylesheet — no `!important` battles needed for `font-family`, `font-size`, `font-weight`, `text-align`. The one exception is `color`, where the current rule uses `color: #2b4321 !important` on `.text-primary/.text-forest-*` helpers. Update that block so the color rule is scoped by tag (`h1/h2/h3`) and drops `!important`, letting inline CMS colors win while unset fields still render forest-900.

## Technical notes

- Font tokens map to the fonts already loaded (Playfair Display, Inter). No new font packages.
- Sizes emit `rem` values, not Tailwind classes, so they always beat class-based defaults.
- `TypographyControls` is memoized and closed by default — zero visual noise in editors until opened.
- Field key naming (`title`, `subtitle`, `eyebrow`, `body`, etc.) is standardized in `src/lib/typography.ts` so editors and renderers stay in sync.
- No DB migration, no new tables, no API changes.

## Deliverables

**New**
- `src/lib/typography.ts`
- `src/components/portals/marketing/editors/shared/TypographyControls.tsx`
- `src/components/portals/marketing/editors/shared/TypographyText.tsx`

**Edited (editors)** — every file under `src/components/portals/marketing/editors/*` except `MediaUploader.tsx` and `AnnouncementEditorDialog.tsx` media-only fields

**Edited (public renderers)** — About sections, Hero, Testimonials, TeamSection/TeamMemberCard, ProgramHighlights, AnnouncementCard, BlogPost, ServiceItem, camp/experience/program page components, LegalPage, `src/index.css` (scope color rule)
