import { useEffect, useCallback, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView, trackClick } from '@/services/siteAnalyticsService';
import { hasTrackingConsent, onCookieChoiceChange } from '@/lib/cookieConsent';


export function usePageTracking() {
  const location = useLocation();
  // Re-checked when the visitor answers the banner, so accepting counts the page they are on.
  const consented = useSyncExternalStore(onCookieChoiceChange, () => hasTrackingConsent(), () => false);

  useEffect(() => {
    if (!consented) return;

    const title = document.title || location.pathname;
    trackPageView(location.pathname, title);
  }, [location.pathname, consented]);

  const handleClick = useCallback((
    elementType: string,
    elementText: string,
    href?: string
  ) => {
    if (!hasTrackingConsent()) return;
    trackClick(elementType, elementText, href);
  }, []);

  return { trackClick: handleClick };
}

// Component for tracking clicks on CTAs
export function PageTracker() {
  usePageTracking();
  return null;
}
