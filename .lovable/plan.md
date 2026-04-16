

## Problem

After signing in via Google One Tap, visiting a registration form (e.g., Easter Camp) still shows:
1. The **"Sign in with Google" inline prompt** in the form (the banner at the top of the form)
2. The **"Sign Up Benefits" dialog** after 4 seconds

This happens because the form checks `isSignedIn` immediately on mount, but auth state is still loading at that point (`isSignedIn` is temporarily `false`). By the time auth resolves, the dialog timer is already set and the sign-in banner is already rendered.

The navbar itself is correct — it has no sign-in button and properly guards the profile dropdown with `!authLoading && isSignedIn`.

## Fix

Apply the `authLoading` guard to both `HolidayCampForm.tsx` and `ProgramRegistrationForm.tsx`:

### 1. HolidayCampForm.tsx

- **Destructure `isLoading: authLoading`** from `useClientAuth()` (currently only gets `isSignedIn` and `profile`)
- **Benefits dialog timer**: Change the `useEffect` to wait for `authLoading` to resolve before starting the 4-second timer. Auto-close the dialog if `isSignedIn` becomes true.
- **Inline sign-in banner**: Change `{!isSignedIn && (` to `{!isSignedIn && !authLoading && (` so it doesn't flash while auth is loading.

### 2. ProgramRegistrationForm.tsx

- Same three changes as above: destructure `authLoading`, guard the timer, and guard the inline sign-in section.

### Changes summary

```
Before (both forms):
  useEffect(() => {
    if (!isSignedIn && !sessionStorage...) {
      const timer = setTimeout(...)
    }
  }, [isSignedIn]);

After:
  useEffect(() => {
    if (authLoading) return;
    if (isSignedIn) { setShowBenefitsDialog(false); return; }
    if (!sessionStorage...) {
      const timer = setTimeout(...)
    }
  }, [isSignedIn, authLoading]);

Before: {!isSignedIn && (<sign-in banner>)}
After:  {!isSignedIn && !authLoading && (<sign-in banner>)}
```

Two files modified. No new files. No design changes.

