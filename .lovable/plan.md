

# Ground Registration Form Improvements

## Changes Overview

### 1. Remove Date of Birth & Select Days fields
The full `GroundRegistrationTab.tsx` currently has `dateOfBirth` and `selectedDays` (Day 1-5 buttons) per child. These are unnecessary for a quick walk-in. Remove them from the schema, form UI, and submission logic. Keep only: child name, age range, session type, and special needs.

### 2. Payment Balance Detection
Currently the form shows "Total Amount" and has an "Amount Paid" input, but doesn't visually indicate the shortfall. Add:
- A real-time **balance indicator** below the amount paid field showing: "Balance Due: KES X" (in red/warning) or "Fully Paid" (in green)
- Set `payment_status` to `'unpaid'` when amount paid is 0, `'partial'` when partially paid, `'paid'` when fully paid
- This already partially exists in the Quick form but not clearly surfaced in the full Ground Registration form

### 3. Multi-Date Booking for "Book for Another Day"
Currently uses a single-date calendar picker. Replace with a **multi-date** calendar picker so admins can book a client for a range of dates (e.g., Monday-Friday next week). Each selected date gets added to `selectedDates[]`. Update pricing to multiply by number of dates selected.

### 4. Auto-fill Returning Clients
Add a **client lookup** feature at the top of both forms:
- A search input (by phone or email) that queries `camp_registrations` table for existing registrations
- When a match is found, show a suggestion card with parent name, email, phone, emergency contact, and children names/age ranges
- Clicking "Use this info" auto-fills the form fields,

<lov-plan>

# Ground Registration Form Improvements

## Changes Overview

### 1. Remove Date of Birth & Select Days fields
The full `GroundRegistrationTab.tsx` currently has `dateOfBirth` and `selectedDays` (Day 1-5 buttons) per child. These are unnecessary for a quick walk-in. Remove them from the child schema validation, form UI, and submission logic. Keep only: child name, age range, session type, and special needs.

### 2. Payment Balance Detection
Currently the form shows "Total Amount" and "Amount Paid" but doesn't visually surface the shortfall. Add:
- A real-time **balance indicator** showing "Balance Due: KES X" (red/warning) when underpaid, or "Fully Paid" (green) when covered
- Already sets `payment_status` correctly in code but admin has no visual feedback while filling the form

### 3. Multi-Date Booking for "Book for Another Day"
Currently uses a single-date calendar picker. Replace with a **multi-date** calendar picker so admins can book a client for multiple dates (e.g., Mon-Fri next week). Update pricing to multiply session price by number of dates selected per child. Each selected date feeds into `selectedDates[]`.

### 4. Auto-fill Returning Clients
Add a client lookup at the top of the form:
- Search input (by phone or email) that queries `camp_registrations` for existing registrations using `searchRegistrations()`
- When a match is found, show a suggestion card with parent name, email, phone, emergency contact, and children names/ages
- Clicking "Use this info" auto-fills the form fields while remaining editable
- Applies to both `GroundRegistrationTab` and `QuickGroundRegistration`

## Files to Change

| File | Change |
|------|--------|
| `src/components/portals/admin/camp/GroundRegistrationTab.tsx` | Remove DOB & select-days fields; add balance indicator; replace single-date picker with multi-date; add client lookup/auto-fill |
| `src/components/portals/admin/camp/QuickGroundRegistration.tsx` | Add balance indicator; add client lookup/auto-fill |

## Technical Details

- **Multi-date picker**: Use the existing `Calendar` component from shadcn but with `mode="multiple"` which DayPicker supports natively, allowing selection of multiple individual dates
- **Client lookup**: Reuse the existing `campRegistrationService.searchRegistrations()` which already searches by `parent_name`, `email`, `phone`, and `registration_number` via `.or()` ilike query
- **Balance calculation**: Simple subtraction of `amountPaid` from `totalAmount`, displayed inline with colour-coded status
- **Schema changes**: Remove `dateOfBirth` and `selectedDays` from the child zod schema (make optional or remove entirely), keeping backward compatibility in the `CampChild` type since existing records still have these fields

