

## Goal

Add email/password sign-up and sign-in alongside the existing Google sign-in, so clients without Google accounts can still register, save their profile, and benefit from one-time consent + auto-fill.

## Approach

Supabase Auth already supports email/password out of the box — no migration needed. The `client_profiles` table is keyed on `auth_user_id`, so it works for both Google and email users without changes.

We'll extend the existing auth surface (hook + dialog) to support a second sign-in method, and let users pick.

## Changes

### 1. `src/hooks/useClientAuth.tsx`
Add three methods to the context:
- `signUpWithEmail(email, password, fullName)` — calls `supabase.auth.signUp()` with `emailRedirectTo: window.location.origin + window.location.pathname` and passes `full_name` in `options.data` so it lands in `user_metadata` (the existing `fetchProfile` flow auto-creates the `client_profiles` row from this).
- `signInWithEmail(email, password)` — calls `supabase.auth.signInWithPassword()`.
- `resetPassword(email)` — calls `supabase.auth.resetPasswordForEmail()` with `redirectTo: window.location.origin + '/reset-password'`.

All three return `{ error }` so the UI can show toast messages.

### 2. New: `src/components/EmailAuthDialog.tsx`
A dialog with three tabs (using existing `Tabs` component): **Sign In**, **Sign Up**, **Forgot Password**.
- Sign In: email + password → `signInWithEmail`
- Sign Up: full name + email + password (min 8 chars) → `signUpWithEmail`, shows "Check your email to confirm" message on success
- Forgot Password: email → `resetPassword`, shows confirmation message
- Zod validation on all forms
- Closes on successful sign-in / sign-up

### 3. New: `src/pages/ResetPassword.tsx` + route in `App.tsx`
Public route at `/reset-password`. Reads recovery token from URL hash, shows a "set new password" form, calls `supabase.auth.updateUser({ password })`, then redirects to `/`.

### 4. Update `src/components/SignUpBenefitsDialog.tsx`
Add a second button below "Sign in with Google":
```
─── or ───
[Sign in / Sign up with email]
```
Clicking it closes the benefits dialog and opens the new `EmailAuthDialog`.

### 5. Update `src/components/GoogleSignInButton.tsx` (or wrap it)
Where the form's inline guest banner currently shows only the Google button, add a secondary "Use email instead" link that opens `EmailAuthDialog`. This keeps the Google-first hierarchy but gives non-Google users a clear path.

### 6. Auth confirmation note
Email sign-up requires email verification by default in Supabase. The benefits dialog and sign-up tab will both note: "We'll send you a confirmation link." If the user wants to skip verification, they can disable it in Cloud → Auth settings — we'll mention this option but default to verification on.

## Files

- **Create**: `src/components/EmailAuthDialog.tsx`, `src/pages/ResetPassword.tsx`
- **Edit**: `src/hooks/useClientAuth.tsx`, `src/components/SignUpBenefitsDialog.tsx`, `src/components/GoogleSignInButton.tsx`, `src/App.tsx` (add route)

No DB migration. No design-token changes. The existing `client_profiles` auto-create flow in `useClientAuth` already handles email users because it reads `user_metadata.full_name` and `user_metadata.email`, which `signUp({ options: { data: { full_name } } })` populates.

