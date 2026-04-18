

## Investigation

The user is asking whether the password reset flow will work correctly on the production domain `amuse.co.ke`. Let me check what's already in place and what needs to be verified/changed.

### What exists now (from `src/pages/ResetPassword.tsx` and `src/hooks/useClientAuth.tsx`)

1. **Reset password page**: `/reset-password` route is registered in `src/App.tsx` and renders `ResetPassword.tsx`. The page:
   - Listens for the Supabase `PASSWORD_RECOVERY` event
   - Shows a "set new password" form with confirm field + Zod validation
   - Calls `supabase.auth.updateUser({ password })`
   - Redirects to `/` on success
   - Shows an "invalid/expired link" message if no recovery session is detected

2. **Reset request**: `useClientAuth.resetPassword(email)` calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' })`.

So the **page exists** and the **redirect URL is dynamic** — it uses whatever origin the user is on when they click "Forgot password". If they request the reset from `https://amuse.co.ke`, the link in the email will return them to `https://amuse.co.ke/reset-password`.

### What still needs to be done for production

For the reset link to actually work on `amuse.co.ke`, two things must be configured in Supabase Auth settings (Cloud → Auth → URL Configuration):

1. **Site URL** must be set to `https://amuse.co.ke` (production domain).
2. **Redirect URLs** allowlist must include:
   - `https://amuse.co.ke/reset-password`
   - `https://amuse.co.ke/**` (recommended wildcard so OAuth + signup confirmation also work)
   - The current Lovable preview URL (so testing keeps working)

If the redirect URL is not in the allowlist, Supabase will silently fall back to the Site URL, and the recovery token may not arrive at `/reset-password` correctly.

### Optional polish

- The current `ResetPassword.tsx` redirects to `/` after success. That's fine but we could redirect to `/my-profile` instead so signed-in users land somewhere useful. (Skip unless the user wants it.)

## Plan

This is mostly a configuration check — the code is already correct. Two small actions:

### 1. Confirm code is production-ready (no changes needed)
- `/reset-password` route exists ✓
- `resetPasswordForEmail` uses dynamic origin ✓
- Page handles `PASSWORD_RECOVERY` event and updates password ✓
- Invalid/expired token shows a clear message ✓

### 2. Action required by the user in Cloud → Auth settings
After the site is published to `amuse.co.ke`:
- Set **Site URL** to `https://amuse.co.ke`
- Add to **Redirect URLs** allowlist:
  - `https://amuse.co.ke/reset-password`
  - `https://amuse.co.ke/**`
  - Keep the existing Lovable preview URL too

No file edits are required. I'll confirm this in chat and provide the exact values to add.

