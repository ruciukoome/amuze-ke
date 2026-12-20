/** Memory-only, identity-scoped complete snapshots. Never stores a partial page. */
export function createAccountsCache(ttl = 60_000) {
  const entries = new Map<string, { data?: unknown; at: number; pending?: Promise<any>; version: number }>();
  const keyFor = (user: string, key: string) => JSON.stringify([user, key]);
  return {
    peek<T>(user: string, key: string): T | undefined { return entries.get(keyFor(user, key))?.data as T | undefined; },
    async read<T>(user: string, key: string, load: () => Promise<T>): Promise<T> {
      if (!user) throw new Error('Sign in to view Accounts.');
      const id = keyFor(user, key);
      let entry = entries.get(id);
      if (entry?.pending) return entry.pending;
      if (entry?.data !== undefined && Date.now() - entry.at < ttl) return entry.data as T;
      if (!entry) { entry = { at: 0, version: 0 }; entries.set(id, entry); }
      const owner = entry;
      const version = owner.version;
      const pending = load().then(result => {
        if (entries.get(id) === owner && owner.version !== version) {
          if (owner.pending === pending) owner.pending = undefined;
          return this.read(user, key, load);
        }
        // An invalidation/sign-out during a request cannot make the result fresh.
        if (entries.get(id) === owner && owner.version === version) {
          owner.data = Array.isArray(result) && result.length === 0 ? undefined : result;
          owner.at = Date.now();
        }
        return result;
      }).finally(() => { if (owner.pending === pending) owner.pending = undefined; });
      owner.pending = pending;
      return pending;
    },
    invalidate(keys?: string[]) {
      for (const [id, entry] of entries) {
        if (!keys || keys.includes(JSON.parse(id)[1])) { entry.at = 0; entry.version++; entry.pending = undefined; }
      }
    },
    clear() { entries.clear(); },
  };
}

export async function readCompletePages<T>(page: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>, size = 1000): Promise<T[]> {
  const rows: T[] = [];
  for (let start = 0; ; start += size) {
    const { data, error } = await page(start, start + size - 1);
    if (error) throw error;
    if (!data) throw new Error('Accounts records could not be verified.');
    rows.push(...data);
    if (data.length < size) return rows;
  }
}
