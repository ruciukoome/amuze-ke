

# Surface Record Portal to Coaches with Admin Controls

## Overview
Make the Camp Registrations Manager (Daily Operations, attendance marking, QR check-in, ground registration) available to coaches -- but only when an admin explicitly grants access on a per-coach basis.

## How It Works

**For Admins:**
- A new "Coach Access" toggle appears in the User Management panel next to each user with the Coach role
- Toggling it on grants that coach access to the Record Portal tab in their sidebar
- Toggling it off revokes access immediately
- Access state is stored in a new database table (`coach_record_access`)

**For Coaches:**
- If granted access, a new "Record Portal" tab appears in their sidebar (between existing tabs)
- Clicking it loads the same CampRegistrationsManager component used by admins (Daily Operations, attendance, QR scanning, ground registration, reports)
- If access is revoked, the tab disappears on next load

## Technical Plan

### 1. Database: New `coach_record_access` table
- Migration creates a table with columns: `id`, `user_id` (references auth.users), `granted_by` (references auth.users), `granted_at`, `revoked_at` (nullable)
- RLS policies: admins can insert/update; coaches can select their own row
- A helper function `has_record_portal_access(user_id)` for efficient checks

### 2. Service: `coachAccessService.ts`
- `checkAccess(userId)`: returns boolean
- `grantAccess(userId, grantedBy)`: inserts/updates row
- `revokeAccess(userId)`: sets `revoked_at`
- `listCoachAccess()`: returns all coaches with their access status (for admin view)

### 3. Admin Portal: Add toggle to User Management
- In the approved users table, add a "Record Portal" column visible only for Coach-role users
- Render a Switch toggle that calls `grantAccess` or `revokeAccess`
- Changes are reflected immediately with optimistic UI updates

### 4. Coach Portal: Conditionally show Record Portal tab
- On Coach Portal load, call `checkAccess(userId)` to determine if the tab should show
- If granted, add a "Record Portal" tab to the Coach sidebar in `PortalSidebar.tsx`
- The tab renders `CampRegistrationsManager` inside `CoachPortal.tsx`

### 5. Files to create/modify

| File | Action |
|------|--------|
| `supabase/migrations/[timestamp]_coach_record_access.sql` | Create table, RLS, helper function |
| `src/services/coachAccessService.ts` | Create -- CRUD for access management |
| `src/components/admin/UserManagement.tsx` | Modify -- add Record Portal toggle column for coaches |
| `src/components/PortalSidebar.tsx` | Modify -- conditionally add Record Portal tab for coaches with access |
| `src/components/portals/CoachPortal.tsx` | Modify -- add `record-portal` case rendering CampRegistrationsManager |

