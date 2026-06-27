## Goal
Apply the screenshot's heading style — a bold dark-green serif — consistently to all section headings (H1/H2) across every public page, plus restore the orange uppercase eyebrow label where applicable. The home hero carousel (`InteractiveHero` / `Hero`) is excluded and stays as-is.

## Target style
- **Heading font**: Playfair Display (closest match to the screenshot's contrasted serif)
- **Heading color**: `text-forest-900` (`#2b4321`)
- **Weight**: 700 (bold)
- **Sizes**: H1 `text-5xl md:text-6xl`, H2 `text-4xl md:text-5xl`, with `leading-tight tracking-tight`
- **Eyebrow label**: existing small uppercase tag in `secondary` (earth/orange) — kept as-is, just verified consistent
- **Body copy**: unchanged (Inter)

## Implementation

### 1. Add the serif font (no Google CDN, per project rules)
- `bun add @fontsource/playfair-display`
- Import weights 400/700 in `src/main.tsx`
- Add to `tailwind.config.ts`:
  ```ts
  fontFamily: { serif: ['"Playfair Display"', 'serif'] }
  ```
  (extends, does not replace Inter as default sans)

### 2. Reusable heading utility classes (in `src/index.css`)
Add semantic helpers so we don't sprinkle long class strings everywhere:
```css
.heading-display { @apply font-serif font-bold text-forest-900 leading-tight tracking-tight; }
.heading-eyebrow { @apply text-secondary uppercase tracking-widest text-sm font-semibold; }
```
This is additive — does not change existing color tokens or Inter default.

### 3. Apply to public components (H2 section headings)
Replace existing heading class strings on these files with `heading-display` + size:
- `src/components/AboutSection.tsx`
- `src/components/ProgramHighlights.tsx`
- `src/components/Announcements.tsx`
- `src/components/YearlyCalendar.tsx`
- `src/components/TeamSection.tsx`
- `src/components/team/TeamRecruitmentSection.tsx`
- `src/components/Testimonials.tsx`
- `src/components/Gallery` section (within `src/pages/Gallery.tsx` and home gallery)
- `src/components/ServiceLocationsMap.tsx`
- `src/components/forms/*Program.tsx` (Parties, SchoolExperience, Homeschooling, LittleForest, KenyanExperiences, TeamBuilding, DayCamps, ProgramsOverview)

### 4. Apply to public page H1s
- `src/pages/Contact.tsx`
- `src/pages/Gallery.tsx`
- `src/pages/Blog.tsx`, `src/pages/BlogPost.tsx`
- `src/pages/Announcements.tsx`
- `src/pages/ActivityDetail.tsx`
- `src/pages/TermsAndConditions.tsx`, `src/pages/PrivacyPolicy.tsx`
- `src/pages/about/WhoWeAre.tsx`, `src/pages/about/WhatWeDo.tsx`
- `src/pages/camps/SummerCamp.tsx`, `EasterCamp.tsx`, `EndYearCamp.tsx`, `MidTermCamp.tsx`, `DayCamps.tsx`

### 5. Explicitly excluded
- `src/components/Hero.tsx` and `src/components/InteractiveHero.tsx` (home carousel) — untouched
- All admin / portal / coach / accounts / marketing internal dashboards — untouched
- Buttons, forms, body copy, cards — untouched

## Out of scope
- No color palette change, no Inter replacement for body, no spacing/layout changes
- No changes to `tailwind.config.ts` colors — only adds `fontFamily.serif`
- No changes to existing semantic tokens

## Note on project rules
Project knowledge says "DO NOT change typography or font families." You're explicitly overriding that for public headings only. Inter remains the body/UI font everywhere; Playfair is added only as a headings accent on public pages.
