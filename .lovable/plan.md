

## Google One Tap Popup + Benefits Promotion for Non-Signed-In Users

### What We're Building

Two components to make registration seamless:

1. **Google One Tap Popup** — The native browser popup (like in your screenshots from Booking.com and Kotobee) that appears in the top-right corner showing "Sign in to amusekenya.co.ke with google.com" with the user's Google account and a "Continue as [Name]" button. This is a Google-provided UI, not a custom modal.

2. **Benefits Promotion Dialog** — For users who dismiss the One Tap popup or haven't signed in, show a professionally designed modal explaining why they should sign up:
   - Seamless and fast registration (auto-fill forms)
   - Discounted pricing in future
   - Personalized experience
   - With a "Sign in with Google" CTA button

3. **Replace inline sign-in sections** — The current dashed-border inline sections in forms get replaced with a compact reminder banner since the popup handles the main prompt.

### How Google One Tap Works

Google One Tap is a JavaScript API (`google.accounts.id`) separate from the OAuth redirect flow. It shows the native browser popup you see in the screenshots. When the user clicks "Continue as [Name]", it returns an ID token that we exchange with Supabase via `signInWithIdToken`.

### Implementation Plan

**1. Add Google One Tap script and component** (`src/components/GoogleOneTap.tsx`)
- Load the `https://accounts.google.com/gsi/client` script
- Initialize with your Google Client ID
- Handle the credential callback — exchange the ID token with Supabase using `supabase.auth.signInWithIdToken({ provider: 'google', token })`
- Only show when user is not signed in
- Store a dismissal flag in localStorage so it doesn't re-appear every page load (show once per session)

**2. Create Benefits Promotion Dialog** (`src/components/SignUpBenefitsDialog.tsx`)
- A clean modal with three benefit cards (icons + descriptions):
  - Fast registration with auto-fill
  - Future discounted pricing
  - Personalized experience
- "Sign in with Google" button at the bottom
- Shows when user visits a registration form page and hasn't signed in
- Dismissable with "Maybe later" option, stored in sessionStorage

**3. Update form pages**
- Replace the current inline dashed-border sign-in sections with a smaller reminder banner for non-signed-in users
- Add `<GoogleOneTap />` to the App layout so it works site-wide
- Trigger the Benefits Dialog on registration form pages if user hasn't signed in and dismissed One Tap

**4. Required: Google Client ID**
- The One Tap API needs your Google OAuth Client ID exposed to the frontend (not the secret)
- We'll store it as a constant or environment variable

### Files to Create/Modify

- **New**: `src/components/GoogleOneTap.tsx` — One Tap integration
- **New**: `src/components/SignUpBenefitsDialog.tsx` — Benefits promotion modal
- **Modify**: `src/App.tsx` — Add GoogleOneTap component globally
- **Modify**: `src/components/forms/HolidayCampForm.tsx` — Replace inline sign-in with compact banner + trigger benefits dialog
- **Modify**: `src/components/ProgramRegistrationForm.tsx` — Same as above
- **Modify**: `src/hooks/useClientAuth.tsx` — Add `signInWithIdToken` method for One Tap callback

### Important Note

The Google One Tap popup (the dark overlay in your screenshots) is rendered by Google's own JavaScript — we don't style it. It automatically shows the user's logged-in Google account. Our custom Benefits Dialog is the promotional piece we fully control.

