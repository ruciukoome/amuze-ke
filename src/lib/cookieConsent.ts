/**
 * The visitor's cookie choice, shared by the banner and the site's own page tracking.
 * Tracking stays off until the visitor accepts; declining removes the stored visitor reference.
 */
export type CookieChoice = 'accepted' | 'declined';

export const COOKIE_CONSENT_KEY = 'amuse-cookie-consent';
/** Name page tracking used to read before the two were joined; still honoured so nobody is asked twice. */
export const LEGACY_COOKIE_CONSENT_KEY = 'cookieConsent';
export const VISITOR_ID_KEY = 'amuse_visitor_id';
const SESSION_KEYS = ['amuse_session_id', 'amuse_session_timestamp'];

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const browserStore = (name: 'localStorage' | 'sessionStorage'): Store | null => {
  try {
    return typeof window === 'undefined' ? null : window[name];
  } catch {
    return null; // storage blocked by the browser: treat as no choice made
  }
};

const asChoice = (value: string | null | undefined): CookieChoice | null =>
  value === 'accepted' || value === 'declined' ? value : null;

export function getCookieChoice(store: Store | null = browserStore('localStorage')): CookieChoice | null {
  if (!store) return null;
  try {
    return asChoice(store.getItem(COOKIE_CONSENT_KEY)) ?? asChoice(store.getItem(LEGACY_COOKIE_CONSENT_KEY));
  } catch {
    return null;
  }
}

export const hasTrackingConsent = (store: Store | null = browserStore('localStorage')): boolean =>
  getCookieChoice(store) === 'accepted';

const choiceListeners = new Set<() => void>();
const settingsListeners = new Set<() => void>();

export function setCookieChoice(
  choice: CookieChoice,
  store: Store | null = browserStore('localStorage'),
  session: Store | null = browserStore('sessionStorage'),
): void {
  try {
    store?.setItem(COOKIE_CONSENT_KEY, choice);
    store?.removeItem(LEGACY_COOKIE_CONSENT_KEY);
    if (choice === 'declined') {
      store?.removeItem(VISITOR_ID_KEY);
      SESSION_KEYS.forEach((key) => session?.removeItem(key));
    }
  } catch {
    // storage blocked: nothing saved, so tracking stays off
  }
  choiceListeners.forEach((listener) => listener());
}

export function onCookieChoiceChange(listener: () => void): () => void {
  choiceListeners.add(listener);
  return () => choiceListeners.delete(listener);
}

/** Footer "Cookie settings" link: asks the banner to show again. */
export function openCookieSettings(): void {
  settingsListeners.forEach((listener) => listener());
}

export function onOpenCookieSettings(listener: () => void): () => void {
  settingsListeners.add(listener);
  return () => settingsListeners.delete(listener);
}
