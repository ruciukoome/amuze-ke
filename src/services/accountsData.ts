import { clearRegistrationListCache } from './registrationCache';
import { supabase } from '@/integrations/supabase/client';
import { createAccountsCache, readCompletePages } from './accountsCache';
import type { Invoice, Payment, Expense, Budget } from './financialService';
import type { AccountsActionItem } from './accountsActionService';
import type { CampRegistration } from '@/types/campRegistration';

export interface AccountsRecords {
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  budgets: Budget[];
  'action-items': AccountsActionItem[];
  registrations: CampRegistration[];
}
export type AccountsDataset = keyof AccountsRecords;
export const accountsCache = createAccountsCache();
const tables: Record<AccountsDataset, string> = {
  invoices: 'invoices', payments: 'payments', expenses: 'expenses', budgets: 'budgets',
  'action-items': 'accounts_action_items', registrations: 'camp_registrations',
};
const sortFields: Record<AccountsDataset, string> = {
  invoices: 'created_at', payments: 'payment_date', expenses: 'expense_date', budgets: 'period_start',
  'action-items': 'created_at', registrations: 'created_at',
};
const listeners = new Set<(keys: AccountsDataset[]) => void>();
export const subscribeAccountsData = (listener: (keys: AccountsDataset[]) => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export function invalidateAccountsData(keys: AccountsDataset[] = Object.keys(tables) as AccountsDataset[]) {
  accountsCache.invalidate(keys);
  if (keys.includes('registrations') || keys.includes('payments')) clearRegistrationListCache();
  listeners.forEach(listener => listener(keys));
}
export const peekAccountsData = <K extends AccountsDataset>(userId: string, key: K) =>
  accountsCache.peek<AccountsRecords[K]>(userId, key);

export async function loadAccountsData<K extends AccountsDataset>(key: K): Promise<AccountsRecords[K]> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user) throw new Error('Sign in to view Accounts.');
  const userId = data.session.user.id;
  return accountsCache.read(userId, key, async () => {
    const columns = key === 'expenses' ? '*, budget:budgets(*)' : '*';
    const rows = await readCompletePages<any>((start, end) => (supabase as any)
      .from(tables[key]).select(columns).order('id').range(start, end));
    // Keep existing list sorting, with deterministic pagination underneath.
    return rows.sort((a, b) => String(b[sortFields[key]] || '').localeCompare(String(a[sortFields[key]] || ''))) as AccountsRecords[K];
  });
}

// One channel per identity/dataset, shared across concurrently mounted consumers.
const live = new Map<string, { count: number; dispose: () => void }>();
export function watchAccountsData(userId: string, key: AccountsDataset) {
  const id = `${userId}:${key}`;
  const existing = live.get(id);
  if (existing) existing.count++;
  else {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const channel = supabase.channel(`accounts-${id}`).on('postgres_changes',
      { event: '*', schema: 'public', table: tables[key] }, () => {
        // Mark stale immediately; coalesce network refreshes, not correctness signals.
        accountsCache.invalidate([key]);
        clearTimeout(timer);
        timer = setTimeout(() => invalidateAccountsData([key]), 300);
      }).subscribe();
    live.set(id, { count: 1, dispose: () => { clearTimeout(timer); void supabase.removeChannel(channel); } });
  }
  return () => {
    const entry = live.get(id);
    if (entry && --entry.count === 0) { entry.dispose(); live.delete(id); }
  };
}
let lastIdentity: string | undefined;
supabase.auth.onAuthStateChange((event, session) => {
  const identity = session?.user?.id;
  if (event === 'SIGNED_OUT' || (lastIdentity !== undefined && identity !== lastIdentity)) {
    accountsCache.clear();
    listeners.forEach(listener => listener(Object.keys(tables) as AccountsDataset[]));
  }
  lastIdentity = identity;
});
