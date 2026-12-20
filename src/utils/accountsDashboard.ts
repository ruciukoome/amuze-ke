import type { AccountsRecords } from '@/services/accountsData';

export interface DashboardData {
  totalRevenue: number;
  revenueChange: number;
  outstandingInvoices: number;
  outstandingAmount: number;
  monthlyExpenses: number;
  expenseChange: number;
  totalOutstanding: number;
  totalOutstandingCount: number;
  potentialRevenue: number;
  collectionRate: number;
  recentTransactions: Array<{
    type: 'payment' | 'expense' | 'invoice';
    description: string;
    amount: number;
  }>;
  budgets: Array<{
    category: string;
    percentage: number;
  }>;
}

export function calculateAccountsDashboard(records: AccountsRecords, now = new Date()): DashboardData {
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();
  const { invoices, expenses, registrations } = records;
  const payments = records.payments.filter(p => p.status === 'completed');
  const budgets = records.budgets.filter(b => b.status === 'active');
  const collections = records['action-items'].filter(c => c.status === 'pending');
      // Camp paid revenue
      const campPaidRevenue = registrations.filter((r: any) => r.payment_status === 'paid').reduce((sum: number, r: any) => sum + Number(r.total_amount || 0), 0);

      // Total revenue = paid invoices + camp paid revenue
      const invoicePaidRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const totalRevenue = invoicePaidRevenue + campPaidRevenue;
      const lastMonthRevenue = payments.filter(p => p.payment_date >= startOfLastMonth && p.payment_date <= endOfLastMonth).reduce((sum: number, p: any) => sum + Number(p.amount), 0);
      const revenueChange = lastMonthRevenue > 0 ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

      // Outstanding invoices
      const outstanding = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue');

      // Monthly expenses
      const currentMonthExpenses = expenses.filter(e => e.expense_date >= startOfMonth.split('T')[0]);
      const monthlyExpenses = currentMonthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
      const lastMonthExpenseTotal = expenses.filter(e => e.expense_date >= startOfLastMonth && e.expense_date <= endOfLastMonth).reduce((sum: number, e: any) => sum + Number(e.amount), 0);
      const expenseChange = lastMonthExpenseTotal > 0 ? ((monthlyExpenses - lastMonthExpenseTotal) / lastMonthExpenseTotal) * 100 : 0;

      // Total outstanding = raw pending balance from accounts_action_items.
      // Unpaid is unpaid — we do NOT filter to "active registrations only" here.
      // The AR Aging report breaks this down into active AR vs orphaned items.
      const totalOutstanding = collections.reduce(
        (sum: number, c: any) => sum + (Number(c.amount_due || 0) - Number(c.amount_paid || 0)),
        0,
      );
      const totalOutstandingCount = collections.length;

      // Potential vs Actual revenue
      const allCampRegs = registrations as any[];
      const potentialRevenue = allCampRegs.reduce((sum: number, r: any) => sum + Number(r.total_amount || 0), 0);
      const collectionRate = potentialRevenue > 0 ? (totalRevenue / potentialRevenue) * 100 : 0;

      // Recent transactions - combine payments, expenses, and new invoices
      const recentTransactions: DashboardData['recentTransactions'] = [];
      
      payments.slice(0, 3).forEach(p => {
        const invoice = invoices.find(i => i.id === p.invoice_id);
        recentTransactions.push({
          type: 'payment',
          description: `Payment received${invoice ? ` - ${invoice.invoice_number}` : ''}`,
          amount: Number(p.amount),
        });
      });

      expenses.slice(0, 2).forEach(e => {
        recentTransactions.push({
          type: 'expense',
          description: e.description || 'Expense',
          amount: -Number(e.amount),
        });
      });

      invoices.slice(0, 2).forEach(inv => {
        if (!recentTransactions.find(t => t.description.includes(inv.invoice_number))) {
          recentTransactions.push({
            type: 'invoice',
            description: `Invoice created - ${inv.invoice_number}`,
            amount: Number(inv.total_amount),
          });
        }
      });

      // Budget utilization
      const budgetData = budgets.map((b: any) => {
        const allocated = Number(b.allocated_amount);
        const spent = Number(b.spent_amount);
        return {
          category: b.category,
          percentage: allocated > 0 ? Math.round((spent / allocated) * 100) : 0,
        };
      });

      return {
        totalRevenue,
        revenueChange: Math.round(revenueChange * 10) / 10,
        outstandingInvoices: outstanding.length,
        outstandingAmount: outstanding.reduce((sum, i) => sum + Number(i.total_amount), 0),
        monthlyExpenses,
        expenseChange: Math.round(expenseChange * 10) / 10,
        totalOutstanding,
        totalOutstandingCount,
        potentialRevenue,
        collectionRate: Math.round(collectionRate * 10) / 10,
        recentTransactions: recentTransactions.slice(0, 5),
        budgets: budgetData,
      };
}
