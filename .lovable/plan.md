

# Add Email Notifications to Ground Registration Form

## Overview
Add confirmation email sending (both client and admin notification) to the Quick Ground Registration form used by admins for walk-in clients. This follows the exact same pattern already used by all other registration forms.

## What Changes

**Single file edit**: `src/components/portals/admin/camp/QuickGroundRegistration.tsx`

After the successful registration (line ~161, after the `toast.success` call), add a call to `supabase.functions.invoke('send-confirmation-email', ...)` with the walk-in registration details. This will trigger:
1. A confirmation email to the client's email address
2. A parallel admin notification email to amusekenya@gmail.com

## Technical Details

### Code Changes

1. **Add Supabase import** at the top of the file:
   ```typescript
   import { supabase } from '@/integrations/supabase/client';
   ```

2. **Add email invocation** inside the `onSubmit` handler, after the successful registration block (after `toast.success` on line 161), before `recordSubmission`:
   ```typescript
   // Send confirmation + admin notification emails
   try {
     const campLabel = CAMP_TYPES.find(c => c.value === data.campType)?.label || data.campType;
     await supabase.functions.invoke('send-confirmation-email', {
       body: {
         email: data.email,
         programType: data.campType,
         registrationDetails: {
           parentName: data.parentName,
           campTitle: `${campLabel} (Walk-in)`,
           registrationId: registration.id,
           registrationNumber: registration.registration_number,
           children: data.children.map(child => ({
             childName: child.childName,
             ageRange: child.ageRange,
             selectedDates: [new Date().toISOString().split('T')[0]],
             selectedSessions: { [new Date().toISOString().split('T')[0]]: data.sessionType },
             price: sessionPrice,
           })),
         },
         invoiceDetails: {
           totalAmount,
           paymentMethod: 'cash_ground',
         },
       },
     });
   } catch (emailError) {
     console.error('Email notification failed:', emailError);
     // Don't block registration success if email fails
   }
   ```

### Why this is safe
- The email call is wrapped in a try/catch so email failures won't break the registration flow
- The `send-confirmation-email` function already handles both client and admin emails
- The Edge Function is already a public endpoint (no JWT required), and is already deployed
- No changes needed to other forms or the Edge Function itself
- Ground registration already has a higher rate limit (10/5min) configured in the rate-limit-check function

