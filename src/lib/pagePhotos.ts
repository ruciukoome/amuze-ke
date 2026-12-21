/** Extra photos shown under a registration page's main picture. */
export interface PagePhoto {
  url: string;
  alt: string;
}

/** Most photos one page keeps, so a page never loads an unbounded list. */
export const MAX_PAGE_PHOTOS = 24;

/**
 * The one rule for reading a saved photo list: rows without a web address are
 * dropped, text is trimmed and the list is capped. Anything unreadable becomes
 * an empty list, so a page with no extra photos looks as it did before.
 */
export const normalizePagePhotos = (value: unknown): PagePhoto[] => {
  if (!Array.isArray(value)) return [];
  const photos: PagePhoto[] = [];
  for (const row of value) {
    if (!row || typeof row !== 'object') continue;
    const { url, alt } = row as { url?: unknown; alt?: unknown };
    if (typeof url !== 'string' || !url.trim()) continue;
    photos.push({ url: url.trim(), alt: typeof alt === 'string' ? alt.trim() : '' });
    if (photos.length === MAX_PAGE_PHOTOS) break;
  }
  return photos;
};

/** Adds photos to the end, skipping ones already listed and stopping at the cap. */
export const addPagePhotos = (photos: PagePhoto[], urls: string[]): PagePhoto[] => {
  const next = [...photos];
  for (const raw of urls) {
    const url = raw.trim();
    if (!url || next.some((photo) => photo.url === url)) continue;
    if (next.length >= MAX_PAGE_PHOTOS) break;
    next.push({ url, alt: '' });
  }
  return next;
};

/** Moves one photo up (-1) or down (+1); out-of-range moves leave the list unchanged. */
export const movePagePhoto = (photos: PagePhoto[], index: number, step: -1 | 1): PagePhoto[] => {
  const target = index + step;
  if (index < 0 || index >= photos.length || target < 0 || target >= photos.length) return photos;
  const next = [...photos];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};
