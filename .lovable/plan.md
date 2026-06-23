## Fixes

### 1. Ground registration submission failure (`record "new" has no field "parent_email"`)
The Phase 2 automation migration (`20260628_marketing_automations.sql`) added an INSERT trigger on `public.camp_registrations` that reads `NEW.parent_email` / `NEW.parent_name`. The `camp_registrations` table doesn't have those columns — parent details live inside the `form_data` JSON (the program_registrations trigger already handles this via `NEW.form_data->>'parent_email'`).

**Fix:** add a new migration that drops and re-creates the `camp_registrations_automation_enroll` trigger function to source the email/name from `form_data` (same pattern as program_registrations):
- `_email := NEW.form_data->>'parent_email'`
- `_name  := coalesce(NEW.form_data->>'parent_name', NEW.form_data->>'parentName')`
- Skip enrollment if `_email` is null.

Also patch the original migration file in repo so re-runs are correct.

### 2. Ngong Sanctuary pricing not mirrored on the ground form
Public `HolidayCampForm` now treats Ngong Sanctuary like Karura: Half Day KES 1,500 / Full Day KES 2,500 (+ Archery KES 1,000). The admin ground form still shows the old flat "Full Day KES 2,000 / Archery KES 1,000".

**Fix:** update `SESSIONS_NGONG` in both:
- `src/components/portals/admin/camp/GroundRegistrationTab.tsx`
- `src/components/portals/admin/camp/QuickGroundRegistration.tsx`

to:
```ts
const SESSIONS_NGONG = [
  { value: 'full',    label: 'Full Day (9 AM-3 PM)', price: 2500 },
  { value: 'half',    label: 'Half Day (9 AM-1 PM)', price: 1500 },
  { value: 'archery', label: 'Archery Only (45 mins)', price: 1000 },
];
```

No UI/design changes, no schema changes beyond the trigger fix.

### Also noted (not changing unless asked)
Console also shows `Error resolving registration payments: Bad Request` from `getAllRegistrations`. That's a separate pre-existing payments-resolver issue and isn't tied to the two reported problems — leaving it alone for this pass. Let me know if you want it investigated next.