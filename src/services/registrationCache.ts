// Shared short-lived cache for the full camp registrations list.
// Cleared after any write from services that touch registrations,
// so lists open instantly on revisit but never show stale data after a change.
const listCache = new Map<string, { at: number; promise: Promise<any> }>();
const TTL_MS = 30_000;

export function getCachedList<T>(key: string, load: () => Promise<T>, fresh = false): Promise<T> {
  const hit = listCache.get(key);
  if (!fresh && hit && Date.now() - hit.at < TTL_MS) return hit.promise as Promise<T>;
  const promise = load();
  listCache.set(key, { at: Date.now(), promise });
  promise.catch(() => listCache.delete(key));
  return promise;
}

export const clearRegistrationListCache = () => listCache.clear();

const READ_PREFIX = /^(_?fetch|get|has|find|search|list|count|is|calculate|compute|build|format)/;

/** Wraps every write-style method of a service so it clears the cache afterwards. */
export function invalidateCacheOnWrites(service: Record<string, any>) {
  Object.keys(service).forEach((name) => {
    const fn = service[name];
    if (typeof fn !== 'function' || READ_PREFIX.test(name)) return;
    service[name] = function (...args: any[]) {
      const result = fn.apply(service, args);
      if (result && typeof result.then === 'function') {
        return result.finally(clearRegistrationListCache);
      }
      clearRegistrationListCache();
      return result;
    };
  });
}
