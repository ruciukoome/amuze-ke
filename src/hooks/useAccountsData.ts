import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabaseAuth } from './useSupabaseAuth';
import { AccountsDataset, loadAccountsData, peekAccountsData, subscribeAccountsData, watchAccountsData, invalidateAccountsData } from '@/services/accountsData';

/** Matching-key results stay visible during refreshes; never substitutes another user's/filter's data. */
export function useAccountsView<T>(name: string, params: unknown[], load: () => Promise<T>, datasets: AccountsDataset[], initial?: (userId: string) => T | undefined) {
  const { user } = useSupabaseAuth();
  const client = useQueryClient();
  const key = ['accounts-view', user?.id, name, ...params];
  const query = useQuery({ queryKey: key, queryFn: load, enabled: Boolean(user),
    initialData: () => user && initial ? initial(user.id) : undefined,
    initialDataUpdatedAt: 0, staleTime: 0, retry: false, refetchOnWindowFocus: 'always' });
  const signature = JSON.stringify(datasets);
  const keySignature = JSON.stringify(key);
  useEffect(() => {
    if (!user) return;
    const unwatch = datasets.map(dataset => watchAccountsData(user.id, dataset));
    const unsubscribe = subscribeAccountsData(changed => {
      if (changed.some(dataset => ['invoices', 'payments', 'action-items', 'registrations'].includes(dataset)))
        void client.invalidateQueries({ queryKey: ['family-ledger', user.id], refetchType: 'none' });
      if (changed.some(dataset => datasets.includes(dataset))) void client.invalidateQueries({ queryKey: key, exact: true });
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') client.removeQueries({ queryKey: ['accounts-view'] });
    });
    return () => { subscription.unsubscribe(); unwatch.forEach(dispose => dispose()); unsubscribe(); };
  }, [user?.id, signature, keySignature, client]);
  return { ...query, refresh: async () => {
    invalidateAccountsData(datasets);
    return query.refetch({ throwOnError: true });
  } };
}

export function useAccountsData<K extends AccountsDataset>(dataset: K) {
  return useAccountsView(dataset, [], () => loadAccountsData(dataset), [dataset], id => peekAccountsData(id, dataset));
}

export function useAccountsReport<T>(name: string, params: unknown[], load: () => Promise<T>) {
  return useAccountsView(`report:${name}`, params, load, ['invoices', 'payments', 'expenses', 'budgets', 'action-items', 'registrations']);
}
