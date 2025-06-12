
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, FileText, CreditCard, Plus, Download } from "lucide-react";

const AccountsPortal = () => {
  const invoices = [
    { id: 'INV-001', customer: 'John Smith', amount: 150, status: 'Paid', date: '2024-01-15', dueDate: '2024-01-30' },
    { id: 'INV-002', customer: 'Emily Johnson', amount: 250, status: 'Pending', date: '2024-01-20', dueDate: '2024-02-05' },
    { id: 'INV-003', customer: 'Michael Brown', amount: 300, status: 'Overdue', date: '2024-01-10', dueDate: '2024-01-25' },
    { id: 'INV-004', customer: 'Sarah Wilson', amount: 200, status: 'Paid', date: '2024-01-22', dueDate: '2024-02-07' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Pending': return 'secondary';
      case 'Overdue': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Accounts & Finance Portal</h1>
        <Badge variant="outline" className="text-lg px-3 py-1">
          Financial Management
        </Badge>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$45,231</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$12,300</div>
            <p className="text-xs text-muted-foreground">
              From 45 unpaid invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12.5%</div>
            <p className="text-xs text-muted-foreground">
              Compared to last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">34.2%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Invoice Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Invoice Management</CardTitle>
                <CardDescription>Track and manage customer invoices</CardDescription>
              </div>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Invoice
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{invoice.id}</h4>
                      <p className="text-sm text-muted-foreground">{invoice.customer}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Issued: {new Date(invoice.date).toLocaleDateString()} • 
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-col items-end">
                      <div className="text-lg font-semibold">${invoice.amount}</div>
                      <Badge variant={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm">
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                    <Button variant="outline" size="sm">Edit</Button>
                    {invoice.status === 'Pending' && (
                      <Button variant="default" size="sm">Send Reminder</Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
            <CardDescription>This month's overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-sm text-green-800 mb-2">Revenue Breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Program Fees</span>
                    <span className="font-medium">$32,150</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Additional Services</span>
                    <span className="font-medium">$8,420</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Late Fees</span>
                    <span className="font-medium">$340</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-sm text-blue-800 mb-2">Expenses</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Staff Salaries</span>
                    <span className="font-medium">$18,500</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Facility Costs</span>
                    <span className="font-medium">$4,200</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Materials</span>
                    <span className="font-medium">$2,100</span>
                  </div>
                </div>
              </div>

              <Button className="w-full" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountsPortal;
