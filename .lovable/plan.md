## Goal

Add a new "Payment History" sub-tab inside the Camp Registrations admin area. It shows Paystack transactions in a table, defaulting to the local `payments` table (already populated by the existing `paystack-webhook` edge function) and offering a "Sync from Paystack" button that pulls the latest charges live from the Paystack API and upserts any missing rows.

Visible to Admins and Accounts roles only.

## Scope of changes

### 1. New edge function: `supabase/functions/paystack-list-transactions/index.ts`
- Secured: requires a valid JWT, then checks the caller has `admin` or `accounts` role via `has_role()`.
- Uses `PAYSTACK_SECRET_KEY` (already configured for the webhook) to call `GET https://api.paystack.co/transaction?perPage=100&page=N` (optionally with `from`/`to` date filters).
- Maps each successful transaction to a payment row shape: `reference, amount (KES), channel, status, paid_at, customer_email, customer_name, metadata.registrationId`.
- For any reference not already in the `payments` table, inserts a row (`source = 'camp_registration'` when `registrationId` resolves to a `camp_registrations` row, otherwise `source = 'paystack_external'`).
- Idempotent — relies on existing unique index `(registration_id, payment_reference)` and a pre-insert lookup on `payment_reference` to avoid duplicates on external payments.
- Returns `{ fetched, inserted, updated, skipped }` plus the live transaction list for the current page.

### 2. New service: `src/services/paystackPaymentsService.ts`
- `listLocalPayments({ scope, search, dateRange, page })` — reads from Supabase `payments` joined with `camp_registrations` (registration_number, parent_name) when `registration_id` is present. Filters by `scope = 'all' | 'camp'`.
- `syncFromPaystack({ from, to })` — invokes the new edge function via `supabase.functions.invoke`.

### 3. New component: `src/components/portals/admin/camp/PaymentHistoryTab.tsx`
- Table columns: Date, Customer, Amount (KES), Channel, Reference, Status, Registration #, Parent.
- Top bar: scope toggle (All / Camp only), search box (reference, email, parent name), date range, "Sync from Paystack" button (shows toast with counts on success).
- Row click on a camp-linked payment opens the existing `RegistrationDetailsDialog` for that registration (reuse, no changes).
- Status pill uses existing badge tokens; channel rendered with a small icon mapping (`mobile_money → Smartphone`, `card → CreditCard`, `bank/bank_transfer → Landmark`).
- Pagination: 50 per page, server-side via Supabase range.
- Skeleton loader while fetching (consistent with other tabs).

### 4. Wire the tab into `CampRegistrationsManager.tsx`
- Add `{ id: 'payments', label: 'Payments', shortLabel: 'Pay', icon: Receipt }` to `ALL_TABS`.
- Render `<PaymentHistoryTab />` in a new `TabsContent value="payments"`.

### 5. Access control in `coachAccessService.ts`
- Extend `CampTabId` union with `'payments'`.
- In the visibility map, expose `payments` only to roles that already see `reports` (admin, accounts). Do not grant to coaches.

## Out of scope
- No changes to the existing `paystack-webhook` function — it keeps writing payments as charges complete.
- No schema changes. `payments` table and its unique index already support this flow.
- No edits to `RegistrationDetailsDialog`, services for editing registrations, design tokens, colors, or fonts.
- No public-facing UI changes.

## Verification
- Open Admin → Camp Registrations → Payments tab. Table loads local payments instantly.
- Click "Sync from Paystack". Toast reports counts; new external payments appear with `source = paystack_external` and no registration link.
- Toggle "Camp only" — list filters to rows with a `registration_id`.
- Search by reference / email — list narrows.
- Click a camp-linked row → registration details dialog opens.
- Non-admin/non-accounts users do not see the Payments tab.
