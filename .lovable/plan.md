I found four likely root causes to address together:

1. **Paid clients still show as unpaid / receipt not recognized**
   - The Paystack verification and webhook currently update `payment_status`, but do not fully sync `billing_doc_type`, `invoice_number`, `converted_to_invoice_at`, or make payment inserts robust against duplicate/partial payment constraints.
   - I will make Paystack verification/webhook reconciliation idempotent and ensure a successful full payment always changes the camp registration to `paid`, records the completed payment, and marks the billing document as `paid`.

2. **Register & Pay sometimes behaves like Register Only**
   - Some forms still have a placeholder “payment integration coming soon” path, and the payment button relies on async React state (`submitType`) which can race and submit as `register`.
   - I will make the clicked button pass the action directly into submission (`register` vs `pay`) and wire camp payment redirection consistently where Paystack is expected. If Paystack cannot open, the user will get a clear payment-start failure, not a false “paid”/quotation flow.

3. **Two children paid, but only one child visible for attendance**
   - Attendance only shows children whose `selectedDates` includes the selected attendance date. In the screenshot, one child has `2026-06-02`, while the other has `2026-05-25`, so only the child expected on the selected day appears.
   - I will improve the attendance view so staff can see when a registration has other children on other dates, and avoid confusion by adding a clear “other registered children/dates” indicator or fallback search result when a parent/registration is searched.

4. **“Failed to load registrations” / errors when several staff log in and check in/register children**
   - Attendance currently loads all active registrations, then all attendance rows for those IDs in one `.in(...)` call. This can fail when the ID list gets large or concurrent staff actions increase load.
   - I will make the attendance loading resilient by narrowing the query to the selected date where possible, chunking large attendance lookups, adding safer error messages, and preventing duplicate check-in conflicts from breaking the whole workflow.

**Files I expect to update**
- `src/components/forms/HolidayCampForm.tsx`
- `src/components/forms/LittleForestProgram.tsx`
- possibly `src/components/forms/DayCampsProgram.tsx` if it is still accessible despite Day Camps being hidden
- `src/components/portals/admin/camp/AttendanceMarkingTab.tsx`
- `src/services/attendanceService.ts`
- `src/services/campRegistrationService.ts`
- `supabase/functions/paystack-verify/index.ts`
- `supabase/functions/paystack-webhook/index.ts`
- a new database migration if needed for payment idempotency, attendance uniqueness, or safer reconciliation

**Validation after implementation**
- Confirm Pay Now opens Paystack from the registration form instead of falling back to Register Only.
- Confirm a verified payment updates registration status to `paid` and records a completed payment without duplicates.
- Confirm attendance can load without the “Failed to load registrations” toast under larger datasets.
- Confirm staff can identify all children under the same registration, even when not all are expected on the selected date.