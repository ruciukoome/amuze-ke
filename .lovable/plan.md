

# Make Confirmation Emails Location-Aware with CMS Customisation

## Problem
The confirmation email sent after camp registration has two issues:
1. **Camp Information is hardcoded** to "Karura Forest" with wrong times (shows "8AM-5PM / 8AM-12PM" instead of the correct session times)
2. **Location is ignored** — the forms already send `location` in `registrationDetails` but the Edge Function doesn't use it
3. **No CMS control** — marketers cannot customise the camp info shown in emails

## Solution

### 1. Update the Edge Function to use location-aware camp info

The `send-confirmation-email/index.ts` currently has a hardcoded block (lines 250-264) for camp types. Replace it with dynamic, location-specific content:

- Accept `location` from `registrationDetails` (already sent by forms)
- For **Karura Gate F**: Show correct times (Full Day: 9AM-3PM, Half Day: 9AM-1PM) and Karura-specific activities
- For **Ngong Sanctuary**: Show flat timing (9AM-1PM), and Ngong-specific activities (archery, nature walks, etc.)
- Also update the footer "Location" line (line 324) to reflect the selected location, not just "Karura Forest, Gate F"

### 2. Add `location` to the request interface

Add `location?: string` to the `ProgramConfirmationRequest.registrationDetails` interface so the Edge Function properly types it.

### 3. Make email camp info CMS-customisable

Add an "Email Content" tab to the **CampFormEditor** where marketers can customise per-location email content:
- Location name, time, activities list, and "what to bring" — for each location
- Store this in the existing CMS `formConfig` metadata under `emailContent`

### 4. Load CMS config in the Edge Function

When building the camp info section, the Edge Function will check if CMS-managed email content was passed in the request body. The forms will load the CMS config and pass the relevant `emailContent` along with the registration details. If no CMS content exists, fall back to sensible defaults.

## Files to Change

| File | Change |
|------|--------|
| `supabase/functions/send-confirmation-email/index.ts` | Add `location` to interface; replace hardcoded camp info with location-aware content; update footer location line |
| `src/components/forms/HolidayCampForm.tsx` | Pass `emailContent` from CMS config in email request body |
| `src/components/forms/DayCampsProgram.tsx` | Same — pass `emailContent` |
| `src/components/forms/LittleForestProgram.tsx` | Same — pass `emailContent` and location |
| `src/components/portals/marketing/editors/CampFormEditor.tsx` | Add "Email Content" tab with per-location email customisation fields |

## Correct Default Times

- **Karura Gate F**: Full Day 9:00 AM - 3:00 PM, Half Day 9:00 AM - 1:00 PM
- **Ngong Sanctuary**: 9:00 AM - 1:00 PM (no half/full day distinction)

## Deployment Note
After updating the Edge Function, it must be redeployed via `supabase functions deploy send-confirmation-email`.

