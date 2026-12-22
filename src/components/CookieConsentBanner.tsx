import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

import { getCookieChoice, onOpenCookieSettings, setCookieChoice } from '@/lib/cookieConsent';

const CookieConsentBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // The footer's "Cookie settings" link shows the banner again so the choice can be changed.
    const stopListening = onOpenCookieSettings(() => setIsVisible(true));
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!getCookieChoice()) {
      // Small delay to prevent flash on page load
      timer = setTimeout(() => setIsVisible(true), 1000);
    }
    return () => {
      stopListening();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const handleAccept = () => {
    setCookieChoice('accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    setCookieChoice('declined');
    setIsVisible(false);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-in slide-in-from-bottom-5 duration-300">
      <div className="container mx-auto max-w-4xl">
        <div className="bg-card border border-border rounded-xl shadow-lg p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-2">We value your privacy</h3>
              <p className="text-sm text-muted-foreground mb-4">
                With your permission, we save a random visitor reference in your browser to count page visits and
                clicks on this site. We do not use advertising cookies. This stays off unless you choose
                "Accept All", and you can change your choice at any time from "Cookie settings" at the bottom of the page.{' '}
                <a href="/privacy-policy" className="text-primary hover:underline">
                  Read our Privacy Policy
                </a>
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleAccept} size="sm">
                  Accept All
                </Button>
                <Button onClick={handleDecline} variant="outline" size="sm">
                  Decline
                </Button>
              </div>
            </div>
            <button 
              onClick={handleClose} 
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Close cookie banner"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
