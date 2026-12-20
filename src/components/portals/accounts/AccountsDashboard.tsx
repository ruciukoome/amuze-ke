import React, { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, FileText, Receipt, TrendingUp, TrendingDown, AlertTriangle, Clock, Target, BarChart3 } from "lucide-react";
import { useAccountsData } from '@/hooks/useAccountsData';
import { calculateAccountsDashboard } from '@/utils/accountsDashboard';
import { Skeleton } from "@/components/ui/skeleton";


const AccountsDashboard: React.FC = () => {
  const invoices = useAccountsData('invoices');
  const payments = useAccountsData('payments');
  const expenses = useAccountsData('expenses');
  const budgets = useAccountsData('budgets');
  const collections = useAccountsData('action-items');
  const registrations = useAccountsData('registrations');
  const queries = [invoices, payments, expenses, budgets, collections, registrations];
  const loading = queries.every(query => query.data === undefined && query.isPending);
  const updating = queries.some(query => query.isFetching);
  const failed = queries.some(query => query.isError);
  const data = useMemo(() => calculateAccountsDashboard({
    invoices: invoices.data || [], payments: payments.data || [], expenses: expenses.data || [],
    budgets: budgets.data || [], 'action-items': collections.data || [], registrations: registrations.data || [],
  }), [invoices.data, payments.data, expenses.data, budgets.data, collections.data, registrations.data]);
  const ready = (...sources: typeof queries) => sources.every(query => query.data !== undefined);

  const formatCurrency = (amount: number) => {
    return `Ksh ${Math.abs(amount).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Accounts Dashboard</h2>
          <p className="text-muted-foreground">Financial management and accounting overview</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}><CardContent className="pt-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Accounts Dashboard</h2>
        <p className="text-muted-foreground">Financial management and accounting overview</p>
        {updating && <p role="status" className="text-xs text-muted-foreground">Updating…</p>}
        {failed && <p role="alert" className="text-sm text-destructive">Could not refresh all figures. Previous figures may be out of date.</p>}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(payments, registrations) ? formatCurrency(data.totalRevenue) : <Skeleton className="h-8 w-24" />}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {data.revenueChange >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              {ready(payments, registrations) ? `${data.revenueChange >= 0 ? '+' : ''}${data.revenueChange}% from last month` : 'Loading figures…'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Revenue</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(registrations) ? formatCurrency(data.potentialRevenue) : <Skeleton className="h-8 w-24" />}</div>
            <p className="text-xs text-muted-foreground">If all registrations were paid</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(payments, registrations) ? data.collectionRate : <Skeleton className="h-8 w-24" />}%</div>
            <p className="text-xs text-muted-foreground">Of potential revenue collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(invoices) ? data.outstandingInvoices : <Skeleton className="h-8 w-24" />}</div>
            <p className="text-xs text-muted-foreground">{ready(invoices) ? `${formatCurrency(data.outstandingAmount)} pending` : 'Loading figures…'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(expenses) ? formatCurrency(data.monthlyExpenses) : <Skeleton className="h-8 w-24" />}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {data.expenseChange <= 0 ? (
                <TrendingDown className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingUp className="h-3 w-3 text-red-600" />
              )}
              {ready(expenses) ? `${data.expenseChange >= 0 ? '+' : ''}${data.expenseChange}% from last month` : 'Loading figures…'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ready(collections) ? formatCurrency(data.totalOutstanding) : <Skeleton className="h-8 w-24" />}</div>
            <p className="text-xs text-muted-foreground">{ready(collections) ? `${data.totalOutstandingCount} attended but unpaid` : 'Loading figures…'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions & Budget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest financial activities</CardDescription>
          </CardHeader>
          <CardContent>
            {!ready(invoices, payments, expenses) ? <Skeleton className="h-20 w-full" /> : data.recentTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent transactions</p>
            ) : (
              <div className="space-y-4">
                {data.recentTransactions.map((tx, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        tx.type === 'payment' ? 'bg-green-500' : 
                        tx.type === 'expense' ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      <span className="text-sm">{tx.description}</span>
                    </div>
                    <span className={`text-sm font-medium ${
                      tx.amount >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {tx.amount >= 0 ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>
            <CardDescription>Active budget utilization</CardDescription>
          </CardHeader>
          <CardContent>
            {!ready(budgets) ? <Skeleton className="h-20 w-full" /> : data.budgets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active budgets configured</p>
            ) : (
              <div className="space-y-4">
                {data.budgets.map((b, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{b.category}</span>
                      <span>{b.percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          b.percentage >= 90 ? 'bg-destructive' :
                          b.percentage >= 70 ? 'bg-yellow-500' : 'bg-primary'
                        }`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountsDashboard;
