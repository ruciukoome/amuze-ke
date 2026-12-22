import { Link } from 'react-router-dom';

export const PRIVACY_NOTICE_PURPOSE: Record<'booking' | 'enquiry' | 'account', string> = {
  booking:
    'We use these details to process your booking, keep participants safe on the day, take payment and contact you about the booking.',
  enquiry: 'We use these details only to reply to your message.',
  account: 'We use these details to create your account and show you your own bookings.',
};

/** Shown beside a form's submit button: why the details are collected, with the policy link. */
export const PrivacyNotice = ({ purpose = 'booking', className = '' }: { purpose?: keyof typeof PRIVACY_NOTICE_PURPOSE; className?: string }) => (
  <p className={`text-xs text-muted-foreground ${className}`} data-testid="privacy-notice">
    {PRIVACY_NOTICE_PURPOSE[purpose]}{' '}
    <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
      Read our Privacy Policy
    </Link>
    .
  </p>
);

export default PrivacyNotice;
