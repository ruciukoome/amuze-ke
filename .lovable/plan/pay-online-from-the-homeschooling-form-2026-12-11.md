# Pay online from the Homeschooling form

## What parents will see

- The Homeschooling form gets two buttons at the bottom, the same pair Little Explorers already has:
  - **Register only** – books the sessions and pays later (today's behaviour).
  - **Register & pay now** – books the sessions, then opens the secure Paystack window (card or M-Pesa) for the total shown on the form.
- The amount charged is the existing "Total Amount": selected dates × the session rate saved in the CMS, for all children.
- After a successful payment the booking is marked paid, the parent sees "Payment received" and the QR code window opens showing the booking as paid.
- If the parent closes the payment window or the payment fails, the booking is still saved as unpaid, and they are told they can pay later from My Registrations.
- "Register & pay now" is only offered when the total is above zero.
- Transport and meal add-ons have no price in the form today, so they stay as requests and are not part of the online payment. A short line under the total says so.

## What staff will see

- A paid Homeschooling booking shows as paid in registrations, Accounts, the client statement and the QR check-in, exactly like a paid camp or Little Explorers booking. No new screens.
- Both button labels and the add-on note are editable in the Homeschooling page editor with the other form labels.

## What stays the same

- Session rates, published dates, the invoice, the confirmation email, lead capture and security checks.
- The registration is always saved first; payment or email problems never block the booking.

## Technical details

- `HomeschoolingProgram.tsx`: add the `submitActionRef` / `registrationType` pattern from `LittleForestProgram.tsx`; after the registration is created, call `openPaystackCheckout` with `registrationId` in metadata, then invoke the existing `paystack-verify` function, which already verifies any `camp_registrations` row server-side against its saved total. Pass `registrationType` to `QRCodeDownloadModal`.
- No database change and no new server function; `paystack-verify` and `paystack-webhook` need no redeploy.
- `programFormText`: add `registerOnly`, `registerAndPay`, `addOnsNotInPayment` defaults for Homeschooling, surfaced in `ProgramFormTextEditor`.
- Check in the browser at desktop and mobile widths with a stubbed registration and Paystack call: both buttons, cancelled payment, successful payment. A real payment will not be made.

## Optional ideas

- Give transport and meals a price so they can be included in the online payment.
