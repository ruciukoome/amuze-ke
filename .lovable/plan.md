## Problem

In the Accounts portal → Client Statements, every attendance record is collapsing into a single "Unknown" row with 3,311 visits, empty Parent Name / Contact, and all children concatenated. The stats (`1 Total Client`) confirm the grouping — not the display — is broken.

## Root cause (verified by reading `ClientStatements.tsx`)

The primary path loads `camp_attendance` (only `id, check_in_time, child_name, registration_id`) and then joins parent info from `camp_registrations`. When that registrations lookup returns no rows for the accounts role (RLS on `camp_registrations` restricts the accounts user), every record falls back to:

```
parent_name: 'Unknown', email: '', phone: ''
```

`getParentKey('', '', 'Unknown')` then returns the literal string `'unknown'` for every record — so all 3,311 attendances group into a single client. The fallback to `accounts_action_items` (which does carry parent_name/email/phone directly) only runs when `attendance.length === 0`, so it never fires here.

## Fix (scoped to `src/components/portals/accounts/ClientStatements.tsx` only)

Enrich each attendance record with parent info from `accounts_action_items` whenever the `camp_registrations` join is missing that record — without changing the ledger math, exports, dialogs, or any other component/page.

1. In `loadData`, also load `accounts_action_items` without the `status='pending'` filter into a second query (keep the existing pending-only query for the outstanding badge/summary), and build a map keyed by `registration_id` → `{ parent_name, email, phone, camp_type }` from that fuller set (falling back to the pending list when a full-set query isn't available).
2. In the primary-path mapper (lines ~191-246), when `reg` is missing OR `reg.parent_name`/`phone`/`email` are blank, populate the returned record's `parent_name`, `email`, `phone`, and `camp_type` from the action-items map for that `registration_id`. Only fall back to `'Unknown'` / `''` when neither source has the value.
3. Guard `getParentKey` so a record with no phone, no email, AND parent name equal to `'Unknown'` (or blank) uses `registration_id` as the key instead of the literal `'unknown'`. This prevents any residual unknown records from all collapsing into a single row.
4. Leave the existing action-items-only fallback branch, dedup logic, payment math, `buildStatementLines`, exports (PDF/CSV/Print/Download All), and the detail dialog untouched.

## Verification

- Reload Client Statements as the accounts user. Expect: Total Clients matches the real family count (not `1`), each row shows Parent Name + phone/email, Children column lists only that family's children, Balance/Charged/Paid remain internally consistent with the ledger.
- Confirm Pending Collections, Invoices, Dashboard totals, and other Accounts tabs are unchanged (no shared state touched).
