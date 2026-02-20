

## Fix: System Settings and Company Settings RLS Policies + Add Maintenance Banner

### Problem

Two issues exist:

1. **RLS policy problem**: The policies on `system_settings` and `company_settings` use `FOR ALL` without a `WITH CHECK` clause, and the role values are not cast to `::app_role`. Other working tables in this project all use explicit `::app_role` casts (e.g., `'admin'::app_role`). This causes writes (INSERT/UPDATE via upsert) to silently fail or return empty results.

2. **No maintenance banner on public site**: The maintenance mode toggle saves to the database but nothing on the public-facing site reads or displays it.

---

### Step 1: Fix RLS Policies (Run in Supabase SQL Editor)

You need to run this SQL in your Supabase SQL Editor to drop and recreate the policies with proper casting and WITH CHECK clauses:

```sql
-- Fix system_settings policies
DROP POLICY IF EXISTS "Admins can manage system_settings" ON public.system_settings;

CREATE POLICY "system_settings_select"
  ON public.system_settings FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "system_settings_insert"
  ON public.system_settings FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "system_settings_update"
  ON public.system_settings FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "system_settings_delete"
  ON public.system_settings FOR DELETE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

-- Fix company_settings policies
DROP POLICY IF EXISTS "Admins can manage company_settings" ON public.company_settings;

CREATE POLICY "company_settings_select"
  ON public.company_settings FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "company_settings_insert"
  ON public.company_settings FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "company_settings_update"
  ON public.company_settings FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );

CREATE POLICY "company_settings_delete"
  ON public.company_settings FOR DELETE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role) OR
    public.has_role(auth.uid(), 'ceo'::app_role)
  );
```

This matches the exact pattern used by all other working tables in the project.

---

### Step 2: Add Maintenance Banner to Public Site

Create a new `MaintenanceBanner` component and add it to `Index.tsx`.

**New file: `src/components/MaintenanceBanner.tsx`**
- On mount, queries `system_settings` for `maintenance_mode` and `maintenance_message` using the Supabase anon key
- Since the current RLS only allows authenticated admin/ceo users to read, the banner query needs a workaround: use a **public read policy** specifically for the two maintenance keys, OR use an edge function
- Simplest approach: add one more SELECT policy allowing anon users to read only the `maintenance_mode` and `maintenance_message` keys:

```sql
CREATE POLICY "Public can read maintenance settings"
  ON public.system_settings FOR SELECT TO anon
  USING (key IN ('maintenance_mode', 'maintenance_message'));
```

- The component displays a warning banner at the top of the page with the custom message when `maintenance_mode = 'true'`
- Uses existing design tokens (warning/amber styling with existing border-radius and font)

**Modified file: `src/pages/Index.tsx`**
- Import and render `MaintenanceBanner` right after the `Navbar`, before the hero section

---

### Summary of Changes

| Action | Target |
|--------|--------|
| **You run SQL** | Fix RLS policies with `::app_role` casts and proper WITH CHECK clauses |
| **You run SQL** | Add anon SELECT policy for maintenance keys |
| **Create file** | `src/components/MaintenanceBanner.tsx` — reads maintenance settings, shows banner |
| **Edit file** | `src/pages/Index.tsx` — add MaintenanceBanner component |

