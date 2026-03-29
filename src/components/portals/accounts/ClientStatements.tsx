import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, FileText, ArrowLeft, Users, RefreshCw, Printer } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface AttendanceRecord {
  id: string;
  check_in_time: string;
  child_name: string;
  registration_id: string;
  camp_type?: string;
  location?: string;
  amount_due: number;
  amount_paid: number;
  payment_status: string;
  parent_name: string;
  email: string;
  phone: string;
}

interface ClientSummary {
  parentName: string;
  email: string;
  phone: string;
  totalVisits: number;
  totalCharged: number;
  totalPaid: number;
  balanceDue: number;
  children: string[];
  records: AttendanceRecord[];
}

const ClientStatements: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [selectedClient, setSelectedClient] = useState<ClientSummary | null>(null);

  const loadAttendanceData = async () => {
    try {
      setLoading(true);

      // Get all attendance records joined with registration data
      const { data: attendance, error: attError } = await supabase
        .from('camp_attendance' as any)
        .select('id, check_in_time, child_name, registration_id')
        .order('check_in_time', { ascending: false });

      if (attError) throw attError;

      if (!attendance || attendance.length === 0) {
        setAttendanceData([]);
        return;
      }

      // Get unique registration IDs
      const regIds = [...new Set((attendance as any[]).map((a: any) => a.registration_id))];

      // Batch fetch registrations
      const { data: registrations, error: regError } = await supabase
        .from('camp_registrations')
        .select('id, parent_name, email, phone, camp_type, location, total_amount, amount_paid, payment_status, children')
        .in('id', regIds);

      if (regError) throw regError;

      const regMap = new Map((registrations || []).map((r: any) => [r.id, r]));

      // Build combined records
      const records: AttendanceRecord[] = (attendance as any[]).map((att: any) => {
        const reg = regMap.get(att.registration_id) as any;
        // Try to find the child's specific amount from children JSON
        let childAmount = 0;
        let childPaid = 0;
        if (reg?.children) {
          try {
            const children = typeof reg.children === 'string' ? JSON.parse(reg.children) : reg.children;
            const childEntry = children.find((c: any) => c.name === att.child_name || c.childName === att.child_name);
            if (childEntry) {
              childAmount = childEntry.price || childEntry.amount || 0;
            }
          } catch { /* ignore parse errors */ }
        }
        // Fallback to total if no child-level amount
        if (childAmount === 0 && reg) {
          childAmount = Number(reg.total_amount) || 0;
        }

        return {
          id: att.id,
          check_in_time: att.check_in_time,
          child_name: att.child_name,
          registration_id: att.registration_id,
          camp_type: reg?.camp_type || '',
          location: reg?.location || '',
          amount_due: childAmount,
          amount_paid: Number(reg?.amount_paid) || 0,
          payment_status: reg?.payment_status || 'unpaid',
          parent_name: reg?.parent_name || 'Unknown',
          email: reg?.email || '',
          phone: reg?.phone || '',
        };
      });

      setAttendanceData(records);
    } catch (error) {
      console.error('Error loading attendance data:', error);
      toast.error('Failed to load client statements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendanceData();
  }, []);

  // Group attendance records by parent (using phone as primary key, fallback to email)
  const clientSummaries = useMemo(() => {
    const clientMap = new Map<string, ClientSummary>();

    attendanceData.forEach(record => {
      const key = record.phone || record.email || record.parent_name;
      if (!clientMap.has(key)) {
        clientMap.set(key, {
          parentName: record.parent_name,
          email: record.email,
          phone: record.phone,
          totalVisits: 0,
          totalCharged: 0,
          totalPaid: 0,
          balanceDue: 0,
          children: [],
          records: [],
        });
      }
      const client = clientMap.get(key)!;
      client.totalVisits += 1;
      client.totalCharged += record.amount_due;
      client.records.push(record);
      if (!client.children.includes(record.child_name)) {
        client.children.push(record.child_name);
      }
    });

    // Calculate paid amounts from unique registrations to avoid double-counting
    clientMap.forEach(client => {
      const seenRegIds = new Set<string>();
      client.records.forEach(r => {
        if (!seenRegIds.has(r.registration_id)) {
          seenRegIds.add(r.registration_id);
          client.totalPaid += r.amount_paid;
        }
      });
      client.balanceDue = Math.max(0, client.totalCharged - client.totalPaid);
    });

    return Array.from(clientMap.values()).sort((a, b) => b.balanceDue - a.balanceDue);
  }, [attendanceData]);

  const filteredClients = useMemo(() => {
    if (!searchTerm) return clientSummaries;
    const search = searchTerm.toLowerCase();
    return clientSummaries.filter(c =>
      c.parentName.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search) ||
      c.phone.includes(search) ||
      c.children.some(ch => ch.toLowerCase().includes(search))
    );
  }, [clientSummaries, searchTerm]);

  const totalOutstanding = clientSummaries.reduce((sum, c) => sum + c.balanceDue, 0);
  const totalClients = clientSummaries.length;
  const clientsWithBalance = clientSummaries.filter(c => c.balanceDue > 0).length;

  // Build QuickBooks-style statement for selected client
  const renderStatementDetail = (client: ClientSummary) => {
    const sortedRecords = [...client.records].sort(
      (a, b) => new Date(a.check_in_time).getTime() - new Date(b.check_in_time).getTime()
    );

    let runningBalance = 0;
    const statementLines = sortedRecords.map(record => {
      const charge = record.amount_due;
      runningBalance += charge;
      return {
        date: record.check_in_time,
        description: `${record.child_name} — ${record.camp_type || 'Camp'} at ${record.location || 'N/A'}`,
        childName: record.child_name,
        campType: record.camp_type,
        location: record.location,
        charges: charge,
        payments: 0,
        balance: runningBalance,
      };
    });

    // Add payment lines from unique registrations
    const seenRegIds = new Set<string>();
    sortedRecords.forEach(record => {
      if (!seenRegIds.has(record.registration_id) && record.amount_paid > 0) {
        seenRegIds.add(record.registration_id);
        runningBalance -= record.amount_paid;
        statementLines.push({
          date: record.check_in_time,
          description: `Payment received — Ref: ${record.registration_id.slice(0, 8)}`,
          childName: '',
          campType: '',
          location: '',
          charges: 0,
          payments: record.amount_paid,
          balance: runningBalance,
        });
      }
    });

    // Re-sort all lines by date
    statementLines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Recalculate running balance after sort
    let bal = 0;
    statementLines.forEach(line => {
      bal += line.charges - line.payments;
      line.balance = bal;
    });

    return (
      <div className="space-y-4">
        {/* Statement Header */}
        <div className="border rounded-lg p-4 bg-muted/30">
          <div className="flex flex-col sm:flex-row justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold">{client.parentName}</h3>
              <p className="text-sm text-muted-foreground">{client.email}</p>
              <p className="text-sm text-muted-foreground">{client.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Statement Date</p>
              <p className="font-medium">{format(new Date(), 'dd MMM yyyy')}</p>
              <p className="text-sm text-muted-foreground mt-1">Children: {client.children.join(', ')}</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3">
            <div className="text-xs text-muted-foreground">Total Charges</div>
            <div className="text-lg font-bold">KES {client.totalCharged.toLocaleString()}</div>
          </Card>
          <Card className="p-3">
            <div className="text-xs text-muted-foreground">Total Payments</div>
            <div className="text-lg font-bold text-green-600">KES {client.totalPaid.toLocaleString()}</div>
          </Card>
          <Card className="p-3">
            <div className="text-xs text-muted-foreground">Balance Due</div>
            <div className={`text-lg font-bold ${client.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
              KES {client.balanceDue.toLocaleString()}
            </div>
          </Card>
        </div>

        {/* Statement Table */}
        <div className="overflow-x-auto border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Charges</TableHead>
                <TableHead className="text-right">Payments</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {statementLines.map((line, index) => (
                <TableRow key={index} className={line.payments > 0 ? 'bg-green-50/50 dark:bg-green-950/10' : ''}>
                  <TableCell className="text-sm">{format(new Date(line.date), 'dd MMM yyyy')}</TableCell>
                  <TableCell className="text-sm">{line.description}</TableCell>
                  <TableCell className="text-right text-sm">
                    {line.charges > 0 ? `KES ${line.charges.toLocaleString()}` : '—'}
                  </TableCell>
                  <TableCell className="text-right text-sm text-green-600">
                    {line.payments > 0 ? `KES ${line.payments.toLocaleString()}` : '—'}
                  </TableCell>
                  <TableCell className={`text-right text-sm font-medium ${line.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    KES {line.balance.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
              {/* Footer row */}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell colSpan={2} className="text-right">Totals</TableCell>
                <TableCell className="text-right">KES {client.totalCharged.toLocaleString()}</TableCell>
                <TableCell className="text-right text-green-600">KES {client.totalPaid.toLocaleString()}</TableCell>
                <TableCell className={`text-right ${client.balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  KES {client.balanceDue.toLocaleString()}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Client Statements
            </CardTitle>
            <Button variant="outline" size="sm" onClick={loadAttendanceData}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Search by parent name, email, phone, or child name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline">
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <Card className="p-3">
              <div className="text-xl font-bold">{totalClients}</div>
              <div className="text-xs text-muted-foreground">Total Clients</div>
            </Card>
            <Card className="p-3">
              <div className="text-xl font-bold">{attendanceData.length}</div>
              <div className="text-xs text-muted-foreground">Total Visits</div>
            </Card>
            <Card className="p-3">
              <div className="text-xl font-bold text-red-600">{clientsWithBalance}</div>
              <div className="text-xs text-muted-foreground">With Balance Due</div>
            </Card>
            <Card className="p-3">
              <div className="text-xl font-bold text-red-600">KES {totalOutstanding.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Total Outstanding</div>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Client List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading client statements...</div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? 'No clients found matching your search' : 'No attendance records found'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Parent Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Contact</TableHead>
                    <TableHead>Children</TableHead>
                    <TableHead className="text-right">Visits</TableHead>
                    <TableHead className="text-right">Charged</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client, idx) => (
                    <TableRow key={idx} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedClient(client)}>
                      <TableCell className="font-medium">{client.parentName}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="text-sm">{client.phone}</div>
                        <div className="text-xs text-muted-foreground">{client.email}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{client.children.join(', ')}</div>
                      </TableCell>
                      <TableCell className="text-right">{client.totalVisits}</TableCell>
                      <TableCell className="text-right text-sm">KES {client.totalCharged.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm text-green-600">KES {client.totalPaid.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        {client.balanceDue > 0 ? (
                          <Badge variant="destructive" className="text-xs">
                            KES {client.balanceDue.toLocaleString()}
                          </Badge>
                        ) : (
                          <Badge variant="default" className="text-xs bg-green-600">Paid</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setSelectedClient(client); }}>
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statement Detail Dialog */}
      <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedClient(null)}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              Client Statement — {selectedClient?.parentName}
            </DialogTitle>
          </DialogHeader>
          {selectedClient && renderStatementDetail(selectedClient)}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientStatements;
