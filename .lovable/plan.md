# Record and show Participation/Permission Form consent in the admin portal

Right now the public camp forms require the parent to read and accept the Parent/Guardian Permission (Participation) form before submitting, but that acceptance is only remembered on the client's own profile — it is never saved on the registration, so admins cannot see it. Photography & Video consent, by contrast, is stored on the registration and shown in the details dialog.

This work stores the permission-form acceptance on each camp registration and surfaces it to staff the same way photography consent is surfaced.

## What changes

1. **Store the consent on the registration**
   - Add two fields to camp registrations: whether the participation/permission form was accepted, and the timestamp of acceptance.

2. **Public forms save it**
   - Holiday/Seasonal Camp form and Little Explorer (Little Forest) form send the acceptance plus timestamp with the registration. The required tick box stays exactly as it is today — no UI change for clients.

3. **Ground (walk-in) registration captures it**
   - Add a required tick box to the ground registration flow so staff confirm the parent has read and accepted the permission form, with a link/dialog to view the form text (reusing the existing permission dialog). Submission is blocked until it is ticked, matching the public forms.

4. **Admin visibility — All tab**
   - In the registration details dialog, add a "Participation / Permission Form" section directly beside the existing Photography & Video Consent block, using the same badge style: "Accepted" (with date) / "Not recorded".
   - Add a "Permission Form Accepted" column option to the custom export dialog (CSV and PDF) so it can be included in downloads.

5. **Older registrations**
   - Registrations created before this change will show "Not recorded". No back-filling, since the acceptance date is not known.

## Technical notes

- Migration adds `participation_consent_given BOOLEAN NOT NULL DEFAULT FALSE` and `participation_consent_at TIMESTAMPTZ` to `public.camp_registrations` (no new table, so no new grants/RLS needed).
- `src/types/campRegistration.ts` gains the two optional fields.
- Forms updated: `src/components/forms/HolidayCampForm.tsx`, `src/components/forms/LittleForestProgram.tsx` (map `participationConsent` into the insert payload), and `src/components/portals/admin/camp/GroundRegistrationTab.tsx` (new required checkbox + `ParticipationConsentDialog` reuse).
- Admin UI: `src/components/portals/admin/camp/RegistrationDetailsDialog.tsx` (new badge section) and `CustomExportDialog.tsx` (new export key + formatter).
- No design-system or color changes; existing badge/section patterns and tokens are reused.
