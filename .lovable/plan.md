## Goal
On Marketing Portal → Content → **Navigation** tab, let staff (a) rename any nav tab label and (b) reorder tabs, without changing which page each tab links to or breaking any routes/dropdowns.

## What exists today
- `navigation_settings` table already has `label` and `display_order` columns.
- `NavigationManager.tsx` currently only toggles `is_visible`.
- `Navbar.tsx` renders each item with **hardcoded labels** and a **hardcoded order**, using `navSettings[nav_key]` only to decide visibility.
- `navigationService` already has `updateNavigationOrder`; needs a `updateNavigationLabel` method.

## Plan

### 1. Extend `NavigationManager.tsx` (Marketing → Content → Navigation)
For each row, add:
- **Editable label** — inline text input with Save/Cancel (only enables when changed). Writes via `navigationService.updateNavigationLabel(nav_key, label)`.
- **Reorder controls** — Up / Down arrow buttons that swap `display_order` with the neighbor, then persist via `navigationService.updateNavigationOrder(...)`. (Arrows are simpler and more reliable on mobile/tablet than drag-and-drop, and match existing admin patterns.)
- Keep existing visibility switch untouched.
- Log both actions through `auditLogService` (`navigation_label_changed`, `navigation_order_changed`).

### 2. Extend `navigationService.ts`
Add:
```ts
updateNavigationLabel(nav_key: string, label: string): Promise<boolean>
```
`updateNavigationOrder` is already present and will be reused.

### 3. Refactor `Navbar.tsx` to render from settings
- Load full `NavigationSetting[]` (not just a visibility map). Store `{ key, label, is_visible, display_order }`.
- Build a **static renderer registry** keyed by `nav_key` — one entry per tab that knows how to render its link or mega-menu (camps, schools, groups, about, experiences, home, announcements, gallery, contact, schedules, etc.). The registry owns the route + JSX shape; the CMS owns the **label** and **order** only.
- Desktop `<ul>` and mobile menu both map over `settings.filter(is_visible).sort(display_order)` and call the registry's renderer, passing the CMS `label` in place of the hardcoded string.
- Dropdown sub-items (Easter Camp, Homeschooling, etc.) stay hardcoded — this task is about top-level tabs only. Routes and page functionality are untouched.

### 4. RLS / DB
No schema change needed. `label` and `display_order` columns already exist and the existing UPDATE policy on `navigation_settings` already covers marketing/admin/ceo roles, so label + order edits will work with no migration.

### 5. Safety guarantees
- Nav keys (`home`, `camps`, `about`, …) remain the stable identity — only `label` text is user-editable. Routing, dropdown contents, and page components are never touched.
- If a `nav_key` in the DB is unknown to the registry (future additions), it is skipped rather than crashing.
- If DB is unreachable, Navbar falls back to the registry's default labels and default display order so the public site never breaks.

## Technical details
- Files edited:
  - `src/services/navigationService.ts` — add `updateNavigationLabel`.
  - `src/components/portals/marketing/NavigationManager.tsx` — add label editor + up/down reorder buttons; still uses existing switch.
  - `src/components/Navbar.tsx` — introduce a small `navRegistry` (nav_key → { defaultLabel, render(label) }), load full settings, sort + filter, render dynamically for both desktop and mobile menus.
- No new dependencies. No migration. No design-system changes (uses existing shadcn `Input`, `Button`, icons already in the project).
