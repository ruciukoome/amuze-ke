

# Add Summarized Refund Policy to Confirmation Emails and Invoice PDFs

## What Changes

A concise, numeric-only refund policy summary will be added in **red** at the bottom of:

1. **Registration confirmation email** (`supabase/functions/send-confirmation-email/index.ts`) — added as a red-styled section just above the footer
2. **Invoice email** (`supabase/functions/send-invoice-email/index.ts`) — added as a red-styled section just above the footer  
3. **Invoice PDF** (`src/services/invoiceService.ts`) — added in red text above the "Thank you" footer line

## Refund Policy Summary Text (numeric parts only)

Based on the existing policy in `TermsAndConditions.tsx`:

> **Refund Policy:** 7+ days before: full refund minus 10% admin fee | 3–6 days before: 50% refund | Less than 3 days: non-refundable | No-shows: non-refundable

## Styling

- **Emails (HTML):** Red text (`color: #dc2626`), small font size, placed at the bottom before the copyright footer
- **PDF:** Red text color (`setTextColor(220, 38, 38)`), small font, placed after payment terms/notes and before the "Thank you" line

## Files Modified

| File | Change |
|------|--------|
| `supabase/functions/send-confirmation-email/index.ts` | Add red refund policy section before footer in client email HTML (~line 327) |
| `supabase/functions/send-invoice-email/index.ts` | Add red refund policy section before footer in invoice email HTML |
| `src/services/invoiceService.ts` | Add red refund policy text in PDF before "Thank you" footer |

