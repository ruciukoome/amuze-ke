

# Multi-Location Support with Archery Option

## Overview
Add a "Location" dropdown to all registration forms (public-facing and admin ground registration) with CMS-configurable location options. The Ngong Sanctuary location introduces a standalone "Archery" activity at KES 1,000 per 45-min session.

## What Changes

### 1. Database: Add `location` column to `camp_registrations`
- Add a nullable `location` text column to the `camp_registrations` table via migration
- Default value: `'Kurura Gate F'` (the current/original location)

### 2. CMS: Add location options to CampFormEditor
- Add a new "Locations" section in the CampFormEditor where admins can manage the list of available locations (default: `["Kurura Gate F", "Ngong Sanctuary"]`)
- Store location options in the existing CMS `formConfig` metadata alongside pricing, fields, etc.
- The `useCampFormConfig` hook and `defaultCampConfigs` will include default locations

### 3. Public Registration Forms: Add location dropdown
- **HolidayCampForm**: Add a location `Select` dropdown above the children section. When "Ngong Sanctuary" is selected, show an additional "Archery Only" option per child (KES 1,000/session, 45 mins)
- **DayCampsProgram**: Same location dropdown and archery option
- **LittleForestProgram**: Same location dropdown and archery option
- The selected location is saved into the registration record

### 4. Archery-Only Option (Ngong Sanctuary)
- When location is "Ngong Sanctuary", each child gets an additional activity toggle: "Archery Only (45 mins) - KES 1,000"
- If archery-only is selected for a child, the date selection remains the same but the session type is replaced with a fixed "Archery Session" at KES 1,000
- This is stored in the child data as a session type `archery` with price 1,000

### 5. Admin Ground Registration: Add location dropdown
- **GroundRegistrationTab**: Add location `Select` dropdown in the form, saved to the registration
- **QuickGroundRegistration**: Same location dropdown
- When "Ngong Sanctuary" is selected, show the archery-only option per child

### 6. Admin Registration List: Show location column
- **AllRegistrationsTab**: Add a "Location" column to the registrations table
- Add a location filter dropdown alongside existing camp type and payment filters

## Technical Details

### Migration SQL
```sql
ALTER TABLE camp_registrations
  ADD COLUMN IF NOT EXISTS location text DEFAULT 'Kurura Gate F';
```

### Files to Create/Modify

| File | Change |
|------|--------|
| `public/supabase/migrations/20250302_add_location.sql` | New migration adding location column |
| `src/types/campRegistration.ts` | Add `location?: string` to `CampRegistration`; add `activityType?: 'camp' \| 'archery'` to `CampChild` |
| `src/utils/defaultCampConfigs.ts` | Add default `locations` array to form configs |
| `src/hooks/useCampFormConfig.tsx` | Add `locations` to `CampFormConfig` interface |
| `src/components/portals/marketing/editors/CampFormEditor.tsx` | Add Locations management tab/section |
| `src/components/forms/HolidayCampForm.tsx` | Add location dropdown + archery option |
| `src/components/forms/DayCampsProgram.tsx` | Add location dropdown + archery option |
| `src/components/forms/LittleForestProgram.tsx` | Add location dropdown + archery option |
| `src/components/portals/admin/camp/GroundRegistrationTab.tsx` | Add location dropdown + archery option |
| `src/components/portals/admin/camp/QuickGroundRegistration.tsx` | Add location dropdown + archery option |
| `src/components/portals/admin/camp/AllRegistrationsTab.tsx` | Add location column + filter |
| `src/services/campRegistrationService.ts` | Pass through `location` field |

### Archery Pricing Constant
```typescript
const ARCHERY_SESSION = { value: 'archery', label: 'Archery Only (45 mins)', price: 1000 };
```

When a child selects archery-only at Ngong Sanctuary, their price calculation uses KES 1,000 per selected date instead of the half/full day rates.

