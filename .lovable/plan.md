

# Fix: Enable RLS on `leads` table

## Problem
The `leads` table has RLS policies defined but RLS is not actually enabled, so all policies are ignored. This is a security gap — not a submission blocker.

## Fix
A single migration to enable RLS:

```sql
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
```

## Impact on Public Forms
**None** — the existing `leads_insert_public` policy allows `anon` and `authenticated` inserts with `WITH CHECK (true)`, so public form submissions will continue to work after RLS is enabled.

## File
| File | Change |
|------|--------|
| `public/supabase/migrations/20250304_enable_leads_rls.sql` | New migration: `ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;` |

This migration must also be run in the Supabase SQL Editor.

