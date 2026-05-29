# Fix Google One Tap sign-up

## What's likely going on

The One Tap component (`src/components/GoogleOneTap.tsx`) loads the GSI script and calls `prompt()`, but the prompt is failing silently for a few stackable reasons:

1. **Preview iframe restrictions.** Lovable's preview runs inside a sandboxed iframe on a `*.lovable.app` subdomain. Google's One Tap (and FedCM) refuses to render in cross-origin iframes unless explicitly allowed, and the preview origin isn't registered in your Google Cloud OAuth client's **Authorized JavaScript origins**. This alone makes the prompt invisible in preview while still working on the published domain.
2. **`sessionStorage` "dismissed" flag is sticky.** Once `isNotDisplayed()` / `isSkippedMoment()` fires (which happens every time on preview), we write `google_one_tap_dismissed=true` and never try again for the whole session — even after the user signs out or navigates. So the user has no way to see it again without clearing storage.
3. **Missing FedCM opt-in.** Google has migrated One Tap to FedCM. Without `use_fedcm_for_prompt: true`, Chrome increasingly suppresses the prompt and the `notification` callback returns dismissed/skipped immediately.
4. **No nonce on `signInWithIdToken`.** Supabase's `signInWithIdToken` for Google requires a nonce that matches the one passed to GSI's `initialize`. Without it, even if One Tap shows and the user taps it, the exchange can be rejected.
5. **Only mounted on routes inside `<ClientAuthProvider>`.** `GoogleOneTap` is rendered inside `App.tsx` which is fine, but it bails if `GOOGLE_CLIENT_ID` looks like a placeholder. The configured ID looks real, so this is just worth confirming.

## Plan

### 1. Verify the environment first (no code change)
Ask the user to:
- Open the **published** URL and confirm whether One Tap appears there. If yes → it's purely a preview-iframe / Google Cloud origins issue, and the rest below still helps but the "fix" is adding the preview origin to Google Cloud Console → OAuth client → Authorized JavaScript origins (`https://id-preview--92601e35-7fdd-439f-9870-89512bd7cbd2.lovable.app` and `https://92601e35-7fdd-439f-9870-89512bd7cbd2.lovable.app`).
- This is a config step we can't do from code.

### 2. Make `GoogleOneTap.tsx` more robust
- Add `use_fedcm_for_prompt: true` to `google.accounts.id.initialize(...)`.
- Generate a cryptographic `nonce` + its SHA-256 hash; pass the hashed nonce to `initialize`, pass the raw nonce to `signInWithIdToken` via `useClientAuth`.
- Stop writing the "dismissed" flag on `isNotDisplayed()` (that's an environment failure, not a user dismissal). Only persist dismissal on `isDismissedMoment()`. Use `sessionStorage` keyed per-route so navigation can re-trigger.
- Log the actual failure reason from `notification.getNotDisplayedReason()` / `getSkippedReason()` to the console so we can see *why* Google refused in preview.
- Skip mounting entirely when the app is running inside an iframe whose top origin differs (preview), to avoid noisy console errors — but keep it active on the real domain.

### 3. Extend `signInWithIdToken` in `useClientAuth.tsx`
- Accept an optional `nonce` parameter and forward it to `supabase.auth.signInWithIdToken({ provider: 'google', token, nonce })`.

### 4. Tell the user what to configure in Google Cloud
The code changes above won't make One Tap show in preview unless the preview origins are added to the OAuth client. We'll surface that as a clear instruction with the exact origins to paste.

## Files touched

- `src/components/GoogleOneTap.tsx` — FedCM opt-in, nonce, better dismissal logic, iframe guard, diagnostic logging.
- `src/hooks/useClientAuth.tsx` — accept optional `nonce` on `signInWithIdToken`.

## Out of scope

- No changes to Supabase auth provider settings, redirect URIs, or the OAuth client ID itself.
- No changes to email/password signup, profile creation trigger, or the `account_type='client'` flow (those work; the recent `'not_required'` CHECK fix stands).
- No UI/styling changes.
