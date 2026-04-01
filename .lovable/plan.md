

# Consolidated Parent Invoice and Payment Status

## What Changes

### 1. Consolidated Invoice Sending (PendingCollections.tsx)
Currently, each child row has its own "Invoice" button, generating separate invoices per child. Instead:

- **Group pending items by parent** (using phone/email key, same as `parentAggregates`)
- Add a **"Send Family Invoice"** button that appears once per parent group (on the first child row or as a grouped header)
- The button collects all pending action items for that parent and creates **one invoice** with multiple line items (one per child) via `invoiceService.createFromRegistration`, passing all children in the `children` array
- One email is sent with all children's dues listed
- All related `accounts_action_items` for that parent get their `invoice_id`, `invoice_sent`, and `invoice_sent_at` updated

### 2. Payment Button with Partial/Full Status (PendingCollections.tsx)
The "Paid" button currently marks a single child item as completed. Instead:

- **Payment dialog shows all children** for that parent with their amounts
- Add a **payment amount input** (pre-filled with total family balance) so accountant can enter partial amounts
- If the entered amount equals total due → mark all items as `completed`, set `payment_status = 'paid'` on all registrations
- If the entered amount is less than total → mark as `partial`, keep items `pending`, update `amount_paid` on action items proportionally or as a lump credit
- **Button label changes** based on state:
  - No payment: "Paid" (current)
  - Partial payment recorded: shows "Partial — KES X paid" badge
  - Fully paid: item moves to completed

### 3. Reflect Across Related Areas
- **Client Statements**: Already derives `amount_paid` from `payment_status` and registration data — partial payments will flow through automatically once `amount_paid` is stored on action items
- **Admin Portal (bi-directional sync)**: `campRegistrationService.updatePaymentStatus` already updates registration status — partial status will propagate via existing real-time subscriptions
- **Daily Digest Email**: Already reads from `accounts_action_items` — no changes needed

## Technical Details

### File: `src/components/portals/accounts/PendingCollections.tsx`

**Grouped invoice sending:**
- New function `handleSendFamilyInvoice(parentKey: string)` that:
  1. Filters all pending items matching that parent key
  2. Builds a single `children` array with each child's name and amount
  3. Calls `invoiceService.createFromRegistration` with all children
  4. Calls `invoiceService.sendInvoiceEmail` once
  5. Updates all matching action items with the invoice reference

**Payment with partial support:**
- Modify `handleRecordPayment` to accept a custom amount
- Add amount input field to payment dialog, pre-filled with family total
- Compare entered amount to total due:
  - Equal or greater → `payment_status: 'paid'`, mark all items completed
  - Less → `payment_status: 'partial'`, update `amount_paid` on each action item (distribute proportionally or apply to first items in order), keep items pending
- Update the "Paid" button to show partial payment badge when `amount_paid > 0` but item is still pending

**UI changes to the table:**
- Keep individual child rows (for visibility)
- Show "Send Family Invoice" button only on the first row of each parent group, replacing per-child invoice buttons
- Show family-level "Record Payment" button similarly
- Add a badge on each row showing partial payment status if applicable

### File: `src/services/accountsActionService.ts`
- No schema changes needed — `amount_paid` already exists on `accounts_action_items`

### File: `src/services/invoiceService.ts`
- No changes needed — `createFromRegistration` already supports multiple children in the `children` array

