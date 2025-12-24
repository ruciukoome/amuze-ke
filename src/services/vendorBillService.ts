import { supabase } from '@/integrations/supabase/client';

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  tax_id?: string;
  payment_terms: string;
  category: string;
  status: 'active' | 'inactive';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Bill {
  id: string;
  vendor_id: string;
  vendor?: Vendor;
  bill_number: string;
  bill_date: string;
  due_date: string;
  amount: number;
  amount_paid: number;
  status: 'draft' | 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  description: string;
  category: string;
  payment_method?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BillPayment {
  id: string;
  bill_id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference: string;
  notes?: string;
  created_at: string;
}

// Mock data for vendors
let mockVendors: Vendor[] = [
  {
    id: '1',
    name: 'ABC Supplies Ltd',
    email: 'accounts@abcsupplies.com',
    phone: '+254 712 345 678',
    address: 'Nairobi, Kenya',
    tax_id: 'P051234567A',
    payment_terms: 'Net 30',
    category: 'Office Supplies',
    status: 'active',
    notes: 'Preferred supplier for stationery',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Kenya Power & Lighting',
    email: 'billing@kplc.co.ke',
    phone: '+254 20 327 4000',
    address: 'Stima Plaza, Nairobi',
    tax_id: 'P012345678B',
    payment_terms: 'Due on Receipt',
    category: 'Utilities',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Safari Equipment Co.',
    email: 'sales@safariequip.co.ke',
    phone: '+254 722 456 789',
    address: 'Mombasa Road, Nairobi',
    payment_terms: 'Net 15',
    category: 'Equipment',
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Mock data for bills
let mockBills: Bill[] = [
  {
    id: '1',
    vendor_id: '1',
    bill_number: 'BILL-2024-001',
    bill_date: '2024-01-15',
    due_date: '2024-02-14',
    amount: 45000,
    amount_paid: 0,
    status: 'pending',
    description: 'Office supplies - January',
    category: 'Office Supplies',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    vendor_id: '2',
    bill_number: 'BILL-2024-002',
    bill_date: '2024-01-20',
    due_date: '2024-01-25',
    amount: 28500,
    amount_paid: 28500,
    status: 'paid',
    description: 'Electricity bill - December',
    category: 'Utilities',
    payment_method: 'Bank Transfer',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    vendor_id: '3',
    bill_number: 'BILL-2024-003',
    bill_date: '2024-01-25',
    due_date: '2024-02-09',
    amount: 150000,
    amount_paid: 50000,
    status: 'partial',
    description: 'Camp equipment purchase',
    category: 'Equipment',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

let mockBillPayments: BillPayment[] = [
  {
    id: '1',
    bill_id: '2',
    amount: 28500,
    payment_date: '2024-01-22',
    payment_method: 'Bank Transfer',
    reference: 'TRF-2024-001',
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    bill_id: '3',
    amount: 50000,
    payment_date: '2024-01-30',
    payment_method: 'M-Pesa',
    reference: 'MPESA-2024-001',
    created_at: new Date().toISOString()
  }
];

class VendorBillService {
  private static instance: VendorBillService;

  private constructor() {}

  public static getInstance(): VendorBillService {
    if (!VendorBillService.instance) {
      VendorBillService.instance = new VendorBillService();
    }
    return VendorBillService.instance;
  }

  // Vendor Operations
  async getVendors(): Promise<Vendor[]> {
    return [...mockVendors];
  }

  async getVendorById(id: string): Promise<Vendor | undefined> {
    return mockVendors.find(v => v.id === id);
  }

  async createVendor(vendor: Omit<Vendor, 'id' | 'created_at' | 'updated_at'>): Promise<Vendor> {
    const newVendor: Vendor = {
      ...vendor,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockVendors.push(newVendor);
    return newVendor;
  }

  async updateVendor(id: string, updates: Partial<Vendor>): Promise<Vendor | null> {
    const index = mockVendors.findIndex(v => v.id === id);
    if (index === -1) return null;
    
    mockVendors[index] = {
      ...mockVendors[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    return mockVendors[index];
  }

  async deleteVendor(id: string): Promise<boolean> {
    const index = mockVendors.findIndex(v => v.id === id);
    if (index === -1) return false;
    mockVendors.splice(index, 1);
    return true;
  }

  // Bill Operations
  async getBills(): Promise<Bill[]> {
    return mockBills.map(bill => ({
      ...bill,
      vendor: mockVendors.find(v => v.id === bill.vendor_id)
    }));
  }

  async getBillById(id: string): Promise<Bill | undefined> {
    const bill = mockBills.find(b => b.id === id);
    if (bill) {
      return {
        ...bill,
        vendor: mockVendors.find(v => v.id === bill.vendor_id)
      };
    }
    return undefined;
  }

  async getBillsByVendor(vendorId: string): Promise<Bill[]> {
    return mockBills.filter(b => b.vendor_id === vendorId);
  }

  async createBill(bill: Omit<Bill, 'id' | 'bill_number' | 'created_at' | 'updated_at'>): Promise<Bill> {
    const billNumber = `BILL-${new Date().getFullYear()}-${String(mockBills.length + 1).padStart(3, '0')}`;
    const newBill: Bill = {
      ...bill,
      id: Date.now().toString(),
      bill_number: billNumber,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockBills.push(newBill);
    return newBill;
  }

  async updateBill(id: string, updates: Partial<Bill>): Promise<Bill | null> {
    const index = mockBills.findIndex(b => b.id === id);
    if (index === -1) return null;
    
    mockBills[index] = {
      ...mockBills[index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    return mockBills[index];
  }

  async deleteBill(id: string): Promise<boolean> {
    const index = mockBills.findIndex(b => b.id === id);
    if (index === -1) return false;
    mockBills.splice(index, 1);
    return true;
  }

  // Bill Payment Operations
  async recordBillPayment(payment: Omit<BillPayment, 'id' | 'created_at'>): Promise<BillPayment> {
    const newPayment: BillPayment = {
      ...payment,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    mockBillPayments.push(newPayment);

    // Update bill amount_paid and status
    const billIndex = mockBills.findIndex(b => b.id === payment.bill_id);
    if (billIndex !== -1) {
      const bill = mockBills[billIndex];
      const newAmountPaid = bill.amount_paid + payment.amount;
      let newStatus: Bill['status'] = bill.status;
      
      if (newAmountPaid >= bill.amount) {
        newStatus = 'paid';
      } else if (newAmountPaid > 0) {
        newStatus = 'partial';
      }

      mockBills[billIndex] = {
        ...bill,
        amount_paid: newAmountPaid,
        status: newStatus,
        payment_method: payment.payment_method,
        updated_at: new Date().toISOString()
      };
    }

    return newPayment;
  }

  async getBillPayments(billId: string): Promise<BillPayment[]> {
    return mockBillPayments.filter(p => p.bill_id === billId);
  }

  // Summary and Analytics
  async getAccountsPayableSummary() {
    const bills = await this.getBills();
    const today = new Date();
    
    const totalOutstanding = bills
      .filter(b => b.status !== 'paid' && b.status !== 'cancelled')
      .reduce((sum, b) => sum + (b.amount - b.amount_paid), 0);

    const overdueBills = bills.filter(b => {
      const dueDate = new Date(b.due_date);
      return b.status !== 'paid' && b.status !== 'cancelled' && dueDate < today;
    });

    const overdueAmount = overdueBills.reduce((sum, b) => sum + (b.amount - b.amount_paid), 0);

    const dueThisWeek = bills.filter(b => {
      const dueDate = new Date(b.due_date);
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      return b.status !== 'paid' && b.status !== 'cancelled' && dueDate >= today && dueDate <= weekFromNow;
    });

    const dueThisWeekAmount = dueThisWeek.reduce((sum, b) => sum + (b.amount - b.amount_paid), 0);

    return {
      totalOutstanding,
      overdueCount: overdueBills.length,
      overdueAmount,
      dueThisWeekCount: dueThisWeek.length,
      dueThisWeekAmount,
      totalVendors: mockVendors.filter(v => v.status === 'active').length,
      pendingBills: bills.filter(b => b.status === 'pending' || b.status === 'partial').length
    };
  }
}

export const vendorBillService = VendorBillService.getInstance();
