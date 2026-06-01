import { FieldErrors } from 'react-hook-form';

/**
 * Recursively finds the first leaf error key path from a react-hook-form errors object.
 * Returns a dotted/bracket path suitable for matching a form field `name`
 * (e.g. "children.0.selectedDates" or "parentName").
 */
const findFirstErrorPath = (errors: any, prefix = ''): string | null => {
  if (!errors || typeof errors !== 'object') return null;

  // Leaf error: has a `message` (or `type`) and no nested error objects.
  if (
    typeof errors.message === 'string' ||
    (typeof errors.type === 'string' && !Array.isArray(errors) && !hasNestedFieldErrors(errors))
  ) {
    return prefix || null;
  }

  if (Array.isArray(errors)) {
    for (let i = 0; i < errors.length; i++) {
      const child = errors[i];
      if (!child) continue;
      const path = findFirstErrorPath(child, prefix ? `${prefix}.${i}` : String(i));
      if (path) return path;
    }
    return null;
  }

  for (const key of Object.keys(errors)) {
    if (key === 'ref' || key === 'message' || key === 'type' || key === 'types') continue;
    const path = findFirstErrorPath(errors[key], prefix ? `${prefix}.${key}` : key);
    if (path) return path;
  }
  return null;
};

const hasNestedFieldErrors = (obj: any) => {
  return Object.keys(obj).some(
    (k) => !['ref', 'message', 'type', 'types'].includes(k) && obj[k] && typeof obj[k] === 'object'
  );
};

/**
 * Scrolls to (and focuses if possible) the first invalid field.
 * Falls back to the closest form section / label if the input itself is custom.
 */
export const scrollToFirstError = (errors: FieldErrors) => {
  const path = findFirstErrorPath(errors);
  if (!path) return;

  // Try exact name match first, then a prefix match (covers nested controls).
  const exact = document.querySelector<HTMLElement>(`[name="${cssEscape(path)}"]`);
  const prefix = exact || document.querySelector<HTMLElement>(`[name^="${cssEscape(path)}"]`);
  // Custom components (e.g. ParticipationConsentDialog) — match by id of the root field key
  const rootKey = path.split('.')[0];
  const byId = document.getElementById(rootKey);

  const target = prefix || byId;
  if (!target) return;

  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  // Focus inputs so users can immediately correct them.
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  ) {
    try {
      target.focus({ preventScroll: true });
    } catch {
      target.focus();
    }
  }
};

// Minimal CSS.escape polyfill for safe attribute selectors.
const cssEscape = (value: string) => {
  if (typeof CSS !== 'undefined' && typeof (CSS as any).escape === 'function') {
    return (CSS as any).escape(value);
  }
  return value.replace(/([!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, '\\$1');
};
