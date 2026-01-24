
# Security Enhancement Plan for Registration Forms

## Overview
This plan adds two layers of security to all registration forms without modifying existing functionality:
1. **Rate Limiting** - Prevents Denial of Service (DoS) attacks via an Edge Function middleware
2. **Duplicate Submission Prevention** - Stops users from submitting the same form multiple times

---

## Current State Analysis
- Forms use `isSubmitting` to disable buttons during processing (basic UI protection)
- No server-side rate limiting exists
- No fingerprinting or hash-based duplicate detection
- The `express-rate-limit` package is installed but unused
- Existing visitor/session ID infrastructure in `siteAnalyticsService.ts` can be leveraged

---

## Implementation Architecture

```text
+------------------+     +---------------------+     +------------------+
|  Registration    |---->|  Rate-Limit Edge    |---->|  Supabase        |
|  Form (Client)   |     |  Function           |     |  Database        |
+------------------+     +---------------------+     +------------------+
       |                         |
       |  Submission Hash        |  IP + Window Check
       v                         v
+------------------+     +---------------------+
|  localStorage    |     |  rate_limits table  |
|  Recent Subs     |     |  (server-side)      |
+------------------+     +---------------------+
```

---

## Part 1: Client-Side Duplicate Prevention

### New Service: `src/services/formSecurityService.ts`
Creates a utility service that:
- Generates a SHA-256 hash of form data (email + phone + children/participants)
- Stores recent submission hashes in localStorage with timestamps
- Blocks submissions if identical data was sent within a configurable window (default: 5 minutes)
- Provides a `canSubmit(formData)` check that returns `true/false`
- Provides `recordSubmission(formData)` to store after success

### Form Updates
Each registration form will:
1. Import `formSecurityService`
2. Call `canSubmit()` before starting submission
3. Show a user-friendly message if duplicate detected
4. Call `recordSubmission()` after successful submission

**Forms to update:**
- `HolidayCampForm.tsx`
- `DayCampsProgram.tsx`
- `LittleForestProgram.tsx`
- `KenyanExperiencesProgram.tsx`
- `HomeschoolingProgram.tsx`
- `SchoolExperienceProgram.tsx`
- `TeamBuildingProgram.tsx`
- `PartiesProgram.tsx`
- `QuickGroundRegistration.tsx`
- `GroundRegistrationTab.tsx`

---

## Part 2: Server-Side Rate Limiting

### New Edge Function: `supabase/functions/rate-limit-check/index.ts`
A lightweight function that:
- Receives the visitor ID and form type
- Checks a `rate_limits` table for recent submissions from this visitor
- Returns `{ allowed: true/false, retryAfter: seconds }`
- Uses a sliding window algorithm (e.g., max 3 submissions per 5 minutes per visitor)

### Database Migration: `public/supabase/migrations/20250325_rate_limiting.sql`
Creates:
- `rate_limits` table with columns: `id`, `visitor_id`, `form_type`, `ip_address`, `submitted_at`
- Index on `(visitor_id, form_type, submitted_at)`
- Auto-cleanup job or TTL policy to remove records older than 1 hour
- RLS policy allowing anonymous inserts

### Service Update: `src/services/formSecurityService.ts`
Add method `checkServerRateLimit(visitorId, formType)` that:
- Calls the edge function before each submission
- Returns rate limit status
- Gracefully fails open (allows submission if edge function is unreachable)

---

## Part 3: Optional Server-Side Duplicate Prevention

### Add submission hash to database
- Store a hash of key form fields (email + timestamp rounded to minute) in the registration tables
- Add a unique partial index to catch near-simultaneous identical submissions
- This catches network-retry edge cases where the same request is sent twice

---

## Technical Details

### Submission Hash Generation
```typescript
// Example hash generation
async function generateSubmissionHash(data: FormData): Promise<string> {
  const key = `${data.email}|${data.phone}|${JSON.stringify(data.children || data.participants)}`;
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(key));
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
```

### Rate Limit Configuration
- Window: 5 minutes
- Max submissions per window: 3
- Configurable per form type (camps may allow more than parties)

---

## Files to Create
1. `src/services/formSecurityService.ts` - Client-side security utilities
2. `supabase/functions/rate-limit-check/index.ts` - Server-side rate limiting
3. `public/supabase/migrations/20250325_rate_limiting.sql` - Database table for rate limits

## Files to Modify
1. `supabase/config.toml` - Register new edge function
2. All 10 registration form components (minimal changes to call security checks)

---

## User Experience
- If duplicate detected: "You've already submitted this registration. Please wait a few minutes or contact us if you need to make changes."
- If rate limited: "Too many submission attempts. Please wait X seconds before trying again."
- All checks happen before the form submission starts, so the user gets immediate feedback

---

## Security Notes
- Client-side checks are convenience only; they can be bypassed
- Server-side rate limiting is the authoritative protection layer
- Rate limits fail open to prevent blocking legitimate users if the edge function is down
- Hash-based duplicate detection does not store sensitive data (only the hash)
