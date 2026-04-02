

# Fix Walk-in Partial Payment Errors and Data Inconsistencies

## Issues Found

### Issue 1: Walk-in "Try again later" error with partial payment
**Root cause**: When the user enters a partial amount and submits, the registration is created successfully in the database. But somewhere during the post-registration steps (payment recording, action item creation, etc.), an error occurs. Despite the error, `recordSubmission()` at line 281 records the form hash. When the user retries (even immediately, with or without partial amount), the **client-side duplicate detection** blocks it with a message like "You've already submitted this registration X minutes ago" — or the **server-side rate limiter** returns "Too many submission attempts. Please try again later."

The real failure with partial payment is likely in `financialService.createPaymentFromRegistration()` — the `payments` table has a unique constraint `idx_payments_unique_registration ON payments(registration_id, source)`, but the registration ID changes each attempt so that shouldn't be the issue. More likely, the issue is that the registration succeeds but `recordSubmission` is called at line 281 BEFORE all the async work completes, and the registration appears to fail because a later step (like `accountsActionService.createUnpaidCheckInItem`) throws.

**Fix**: Move `recordSubmission()` to AFTER all critical operations complete (after attendance marking, payment recording, and action item creation). Also, ensure errors in non-critical steps (action items, email) don't bubble up as registration failures. The current try/catch at line 285 catches everything, including errors from `createPaymentFromRegistration`, and shows "Registration failed" — but the registration already succeeded at that point.

### Issue 2: Duplicate charges in Client Statements (Lillian example)
**Root cause**: Failed-then-retried walk-ins create multiple `camp_registrations` entries for the same child. The deduplication in Client Statements only deduplicates within the same `registration_id` — different registration IDs for the same child create separate charge lines. Lillian has 4 charges of KES 2,500 (4 separate registrations) instead of 1.

**Fix**: This is a data issue from Issue 1. Once Issue 1 is fixed, no new duplicates will be created. For the statement logic, we can also deduplicate by parent+child+camp_type+date (not just registration_id+child) to handle existing duplicate data.

### Issue 3: Partial payment from walk-in not reflected in Pending Collections
**Root cause**: The DB trigger `create_accounts_action_item_on_checkin` always sets `amount_paid = 0` (line 67 of the migration). The client-side `createUnpaidCheckInItem` does pass `amountPaid`, but there's a race between the DB trigger (fires on attendance insert) and the client-side call. Whichever creates the action item first wins, and the other is blocked by the duplicate check. The trigger always wins because it fires synchronously during the INSERT, setting `amount_paid = 0`. The client-side call then finds an existing item and returns it without updating the amount.

**Additional issue**: The trigger uses `reg.total_amount` (full family total) as `amount_due` per child, instead of dividing by number of children.

**Fix**: 
1. Update the DB trigger to calculate per-child amount and include the registration's partial payment amount
2. Update the client-side `createUnpaidCheckInItem` to UPDATE existing items with the correct `amount_paid` instead of just returning them

### Issue 4: Balance mismatch between Client Statements and Pending Collections
**Root cause**: Two related problems:
- Client Statements derives `amount_paid` for partial payments as `childAmount * 0.5` (line 207 — a hardcoded 50% estimate), while Pending Collections uses the actual `amount_paid` from `accounts_action_items`
- Payments recorded through Pending Collections update `accounts_action_items.amount_paid` and registration `payment_status`, but Client Statements doesn't read from the `payments` table — it derives payments from `payment_status` only
- The trigger sets `amount_due = total_amount` (family total) per child, inflating Pending Collections totals

**Fix**: 
1. Client Statements should read actual payments from the `payments` table instead of estimating
2. Fix the trigger's `amount_due` calculation to be per-child

## Plan

### Step 1: Fix QuickGroundRegistration error handling
**File: `src/components/portals/admin/camp/QuickGroundRegistration.tsx`**
- Restructure the `onSubmit` to separate critical (registration creation) from non-critical (payment record, action items, email) operations
- Only call `recordSubmission()` after the registration insert succeeds (move it right after line 199)
- Wrap `financialService.createPaymentFromRegistration` in its own try/catch so it doesn't kill the whole flow
- Show success toast once registration is created; log warnings for secondary failures

### Step 2: Fix `createUnpaidCheckInItem` to update existing items
**File: `src/services/accountsActionService.ts`**
- When `checkExistingItem` finds an existing item and `amountPaid > 0`, update the item's `amount_paid` before returning it

### Step 3: Fix DB trigger to use per-child amount
**File: New migration `public/supabase/migrations/20260402_fix_action_item_trigger_amounts.sql`**
- Update `create_accounts_action_item_on_checkin` to:
  - Parse `children` JSON and count children to divide `total_amount`
  - Use `amount_due = total_amount / child_count` per child

### Step 4: Fix Client Statements partial payment estimation
**File: `src/components/portals/accounts/ClientStatements.tsx`**
- Instead of `childAmount * 0.5` for partial payments, query the `payments` table to get actual amounts paid per registration
- Load payments alongside attendance and registrations in `loadData()`
- Use actual payment amounts for the ledger lines

### Step 5: Deduplicate Client Statements by parent+child+date
**File: `src/components/portals/accounts/ClientStatements.tsx`**
- Change the deduplication key from `registration_id::child_name` to `parent_phone::child_name::camp_type` (or similar) to handle duplicate registrations from failed retries

### Step 6: Apply same fix to GroundRegistrationTab
**File: `src/components/portals/admin/camp/GroundRegistrationTab.tsx`**
- Same error handling restructure as Step 1

## Expected Results
- Walk-in registrations with partial payment will no longer show "Try again later"
- Partial amounts entered during walk-in will be correctly recorded in Pending Collections
- Client Statements will show actual payment amounts (not estimates)
- Balance in Client Statements will match Pending Collections outstanding
- Duplicate registrations from failed retries won't create duplicate charges

