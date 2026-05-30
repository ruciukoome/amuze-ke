/**
 * Prompts admin to select a payment method when marking a registration as paid.
 * Returns one of the supported methods or null if cancelled / invalid.
 */
export type PaymentMethod = 'mpesa' | 'card' | 'cash_ground';

export function promptForPaymentMethod(): PaymentMethod | null {
  const raw = window.prompt(
    'Select payment method for this paid registration:\n\n' +
      '  1 = M-Pesa\n' +
      '  2 = Card\n' +
      '  3 = Cash (at gate)\n\n' +
      'Enter 1, 2, or 3:'
  );
  if (raw === null) return null;
  const choice = raw.trim();
  switch (choice) {
    case '1':
    case 'mpesa':
      return 'mpesa';
    case '2':
    case 'card':
      return 'card';
    case '3':
    case 'cash':
    case 'cash_ground':
      return 'cash_ground';
    default:
      window.alert('Invalid choice. Payment method not updated.');
      return null;
  }
}
