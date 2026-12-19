import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabaseAuth } from './useSupabaseAuth';
import { AccountsDataset, loadAccountsData, peekAccountsData, subscribeAccountsData, watchAccountsData } from '@/services/accountsData';

/** Services and screens share complete reads; each signed-in user has separate snapshots. */
export function useAccountsData<K extends AccountsDataset>(dataset: K) {
  const { user } = useSupabaseAuth();
  const client = useQueryClient();
  const key = ['accounts-data', user?.id, dataset];
  const query = useQuery({
    queryKey: key, queryFn: () => loadAccountsData(dataset), enabled: Boolean(user),
    initialData: () => user ? peekAccountsData(user.id, dataset) : undefined,
    initialDataUpdatedAt: 0, staleTime: 0, retry: false, refetchOnWindowFocus: 'always',
  });
  useEffect(() => {
    if (!user) return;
    const unwatch = watchAccountsData(user.id, dataset);
    const unsubscribe = subscribeAccountsData(keys => {
      if (keys.includes(dataset)) void client.invalidateQueries({ queryKey: ['accounts-data', user.id, dataset] });
    });
    return () => { unwatch(); unsubscribe(); };
  }, [user?.id, dataset, client]);
  return query;
}
