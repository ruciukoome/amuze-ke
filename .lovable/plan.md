

# Fix: Unpaid Check-ins Not Creating Pending Collection Items

## Root Cause

There are **two issues** preventing records from appearing in Pending Collections:

### Issue 1: RLS Policy Too Restrictive
The `accounts_action_items` table INSERT policy only allows users with `accounts`, `admin`, or `ceo` roles. However, the Daily Operations View (where check-ins happen) is also used by users with `coach` or `marketing` roles. When these users check in an unpaid child, the action item insert **silently fails** because:
- The attendance record is inserted first (succeeds)
- The action item insert fails due to RLS (error is caught but attendance already persists)
- The user sees the child as checked in, but no pending collection is created

**Fix**: Add `coach` and `marketing` roles to the INSERT policy for `accounts_action_items`, since these roles perform check-ins from Daily Operations.

### Issue 2: Ground Registration (Walk-in) Missing Action Item Creation
The `QuickGroundRegistration` component auto-marks attendance for walk-in registrations but never calls `accountsActionService.createUnpaidCheckInItem()`. So walk-in registrations with unpaid status never appear in Pending Collections.

**Fix**: After successful ground registration, if payment status is not `paid`, create the action item for each child.

## Changes

| File | Change |
|------|--------|
| `public/supabase/migrations/20250305_fix_action_items_insert_policy.sql` | New migration: drop and recreate the INSERT policy to include `coach` and `marketing` roles |
| `src/components/portals/admin/camp/QuickGroundRegistration.tsx` | After registration + attendance creation, call `createUnpaidCheckInItem()` for each child if unpaid |
| `src/components/portals/admin/camp/DailyOperationsView.tsx` | Improve error handling so action item failures don't silently swallow — log a warning toast if action item creation fails while preserving the successful check-in |

### Migration SQL
```sql
DROP POLICY IF EXISTS "Accounts can insert action items" ON public.accounts_action_items;

CREATE POLICY "Staff can insert action items" ON public.accounts_action_items
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'accounts'::app_role) OR
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role) OR
    public.has_role(auth.uid(), 'coach'::app_role) OR
    public.has_role(auth.uid(), 'marketing'::app_role)
  );
```

This migration must also be run in the Supabase SQL Editor.

