import { expect, mock, test } from 'bun:test';
import { createAccountsCache, readCompletePages } from '../../src/services/accountsCache';
import { calculateAccountsDashboard } from '../../src/utils/accountsDashboard';

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
};
test('complete pagination includes rows beyond the first thousand', async () => {
  const all = Array.from({ length: 2005 }, (_, id) => ({ id, amount: 10 }));
  const page = mock(async (start, end) => ({ data: all.slice(start, end + 1), error: null }));
  const rows = await readCompletePages(page);
  expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBe(20050);
  expect(page.mock.calls).toEqual([[0,999],[1000,1999],[2000,2999]]);
});
test('failure on a later page cannot replace a complete snapshot', async () => {
  const cache = createAccountsCache();
  await cache.read('staff', 'payments', async () => [{ id: 'saved' }]);
  cache.invalidate(['payments']);
  await expect(cache.read('staff', 'payments', () => readCompletePages(async start => ({
    data: start === 0 ? Array.from({ length: 1000 }, (_, id) => ({ id })) : null,
    error: start ? new Error('second page failed') : null,
  })))).rejects.toThrow('second page failed');
  expect(cache.peek('staff','payments')).toEqual([{ id: 'saved' }]);
});
test('two consumers share an in-flight download and then reuse it', async () => {
  const cache = createAccountsCache();
  const wait = deferred<Array<{ id: number }>>();
  const load = mock(() => wait.promise);
  const first = cache.read('staff','invoices',load);
  const second = cache.read('staff','invoices',load);
  wait.resolve([{ id: 1 }]);
  expect(await first).toEqual(await second);
  await cache.read('staff','invoices',load);
  expect(load).toHaveBeenCalledTimes(1);
});
test('affected dataset alone reloads after a write and retained rows remain visible', async () => {
  const cache = createAccountsCache();
  const invoices = mock(async () => [{ id: 'invoice' }]);
  const expenses = mock(async () => [{ id: 'expense' }]);
  await cache.read('staff','invoices',invoices);
  await cache.read('staff','expenses',expenses);
  cache.invalidate(['invoices']);
  expect(cache.peek('staff','invoices')).toEqual([{ id: 'invoice' }]);
  await cache.read('staff','invoices',invoices);
  await cache.read('staff','expenses',expenses);
  expect(invoices).toHaveBeenCalledTimes(2);
  expect(expenses).toHaveBeenCalledTimes(1);
});
test('invalidation during a slow read cannot publish stale balances', async () => {
  const cache = createAccountsCache();
  const wait = deferred<number[]>();
  const load = mock().mockImplementationOnce(() => wait.promise).mockImplementation(() => Promise.resolve([200]));
  const first = cache.read('staff','payments',load);
  cache.invalidate(['payments']);
  wait.resolve([100]);
  expect(await first).toEqual([200]);
  expect(cache.peek('staff','payments')).toEqual([200]);
});
test('snapshots never cross users and sign-out clears them including pending reads', async () => {
  const cache = createAccountsCache();
  await cache.read('a','invoices',async () => ['private-a']);
  expect(cache.peek('b','invoices')).toBeUndefined();
  expect(await cache.read('b','invoices',async () => ['private-b'])).toEqual(['private-b']);
  const wait = deferred<string[]>();
  const pending = cache.read('a','payments',() => wait.promise);
  cache.clear(); wait.resolve(['old']); await pending;
  expect(cache.peek('a','payments')).toBeUndefined();
  expect(cache.peek('a','invoices')).toBeUndefined();
});
test('empty or absent response does not become a retained complete financial list', async () => {
  const cache = createAccountsCache();
  await cache.read('staff','payments',async () => []);
  expect(cache.peek('staff','payments')).toBeUndefined();
  await expect(readCompletePages(async () => ({ data: null, error: null }))).rejects.toThrow('could not be verified');
});
const records = {
  invoices: [{ id: 'i', invoice_number: 'INV-1', total_amount: 500, status: 'sent' }],
  payments: [{ id: 'p', invoice_id: 'i', amount: 100, status: 'completed', payment_date: '2026-12-01' }, { id: 'failed', amount: 900, status: 'failed' }],
  expenses: [{ id: 'e', amount: 20, expense_date: '2026-12-05', description: 'Supplies' }],
  budgets: [{ allocated_amount: 100, spent_amount: 20, category: 'Camp', status: 'active' }],
  'action-items': [{ status: 'pending', amount_due: 300, amount_paid: 100 }, { status: 'completed', amount_due: 300, amount_paid: 300 }],
  registrations: [{ id: 'r', payment_status: 'paid', total_amount: 500 }, { id: 'r2', payment_status: 'unpaid', total_amount: 1000 }],
};
test('Dashboard retains payments plus paid-booking calculation explicitly chosen by the owner', () => {
  const result = calculateAccountsDashboard(records as any, new Date('2026-12-20T12:00:00Z'));
  expect(result.totalRevenue).toBe(600);
  expect(result.potentialRevenue).toBe(1500);
  expect(result.collectionRate).toBe(40);
  expect(result.totalOutstanding).toBe(200);
  expect(result.totalOutstandingCount).toBe(1);
  expect(result.outstandingInvoices).toBe(1);
  expect(result.monthlyExpenses).toBe(20);
  expect(result.budgets).toEqual([{ category: 'Camp', percentage: 20 }]);
});
