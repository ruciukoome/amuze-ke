import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { saveAs } from 'file-saver';
import { AccountsActionItem } from '@/services/accountsActionService';

const COMPANY = {
  name: 'Amuse Bush Camp Kenya',
  email: 'accounts@amusekenya.co.ke',
  phone: '+254 700 000 000',
  address: 'Kurura Gate F, Karura Forest, Nairobi',
};

/**
 * Generate a single-row invoice PDF for a pending-collection item.
 * Per-row download so admin/accounts can hand it to a parent independently.
 */
export function downloadPendingInvoicePDF(item: AccountsActionItem) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const balance = (item.amount_due || 0) - (item.amount_paid || 0);
  const invoiceNo = `PC-${(item.id || '').slice(0, 8).toUpperCase()}`;
  const issued = new Date().toLocaleDateString();

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY.name, 14, 20);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY.address, 14, 27);
  doc.text(`${COMPANY.email} • ${COMPANY.phone}`, 14, 32);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', pageWidth - 14, 20, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`No: ${invoiceNo}`, pageWidth - 14, 27, { align: 'right' });
  doc.text(`Date: ${issued}`, pageWidth - 14, 32, { align: 'right' });
  doc.text(`Status: ${item.status?.toUpperCase()}`, pageWidth - 14, 37, { align: 'right' });

  // Bill to
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 14, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(item.parent_name || '—', 14, 54);
  if (item.email) doc.text(item.email, 14, 59);
  if (item.phone) doc.text(item.phone, 14, 64);

  // Line item table
  autoTable(doc, {
    startY: 75,
    head: [['Child', 'Program', 'Location', 'Amount Due (KES)', 'Paid (KES)', 'Balance (KES)']],
    body: [[
      item.child_name || '',
      item.camp_type || '',
      (item as any).location || '',
      (item.amount_due || 0).toLocaleString(),
      (item.amount_paid || 0).toLocaleString(),
      balance.toLocaleString(),
    ]],
    headStyles: { fillColor: [34, 87, 50] },
    styles: { fontSize: 9 },
  });

  const finalY = (doc as any).lastAutoTable.finalY || 90;

  // Totals
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Outstanding Balance: KES ${balance.toLocaleString()}`, pageWidth - 14, finalY + 12, { align: 'right' });

  // Footer / notes
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const noteY = finalY + 24;
  doc.text('Payment Instructions:', 14, noteY);
  doc.text('M-Pesa Paybill: 247247 • Account: AMUSE', 14, noteY + 5);
  doc.text(`Reference: ${invoiceNo}`, 14, noteY + 10);
  if (item.notes) {
    doc.text(`Notes: ${item.notes}`, 14, noteY + 18);
  }

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(
    'This invoice was generated from the Pending Collections system.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  );

  doc.save(`Invoice-${invoiceNo}-${(item.child_name || 'child').replace(/\s+/g, '_')}.pdf`);
}

/**
 * Generate a consolidated family invoice PDF covering every pending item for a parent.
 * Use when accounts/admin want to send/hand-off one document for the whole family.
 */
export function downloadFamilyInvoicePDF(items: AccountsActionItem[]) {
  if (!items || items.length === 0) return;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const first = items[0];
  const totalDue = items.reduce((s, i) => s + (i.amount_due || 0), 0);
  const totalPaid = items.reduce((s, i) => s + (i.amount_paid || 0), 0);
  const balance = totalDue - totalPaid;
  const familyKey = (first.phone || first.email || first.parent_name || 'FAM')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(-6)
    .toUpperCase();
  const invoiceNo = `FAM-${familyKey}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
  const issued = new Date().toLocaleDateString();

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY.name, 14, 20);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY.address, 14, 27);
  doc.text(`${COMPANY.email} • ${COMPANY.phone}`, 14, 32);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('FAMILY INVOICE', pageWidth - 14, 20, { align: 'right' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`No: ${invoiceNo}`, pageWidth - 14, 27, { align: 'right' });
  doc.text(`Date: ${issued}`, pageWidth - 14, 32, { align: 'right' });
  doc.text(`Children: ${items.length}`, pageWidth - 14, 37, { align: 'right' });

  // Bill to
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 14, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(first.parent_name || '—', 14, 54);
  if (first.email) doc.text(first.email, 14, 59);
  if (first.phone) doc.text(first.phone, 14, 64);

  // Line items
  autoTable(doc, {
    startY: 75,
    head: [['Child', 'Program', 'Location', 'Due (KES)', 'Paid (KES)', 'Balance (KES)']],
    body: items.map(i => [
      i.child_name || '',
      i.camp_type || '',
      (i as any).location || '',
      (i.amount_due || 0).toLocaleString(),
      (i.amount_paid || 0).toLocaleString(),
      ((i.amount_due || 0) - (i.amount_paid || 0)).toLocaleString(),
    ]),
    foot: [[
      { content: 'TOTAL', colSpan: 3, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: totalDue.toLocaleString(), styles: { fontStyle: 'bold' } },
      { content: totalPaid.toLocaleString(), styles: { fontStyle: 'bold' } },
      { content: balance.toLocaleString(), styles: { fontStyle: 'bold' } },
    ]],
    headStyles: { fillColor: [34, 87, 50] },
    footStyles: { fillColor: [240, 240, 240], textColor: 20 },
    styles: { fontSize: 9 },
  });

  const finalY = (doc as any).lastAutoTable.finalY || 90;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Outstanding Balance: KES ${balance.toLocaleString()}`, pageWidth - 14, finalY + 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const noteY = finalY + 24;
  doc.text('Payment Instructions:', 14, noteY);
  doc.text('M-Pesa Paybill: 247247 • Account: AMUSE', 14, noteY + 5);
  doc.text(`Reference: ${invoiceNo}`, 14, noteY + 10);

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(
    'Consolidated family invoice generated from the Pending Collections system.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  );

  doc.save(`FamilyInvoice-${invoiceNo}-${(first.parent_name || 'family').replace(/\s+/g, '_')}.pdf`);
}

/**
 * Bulk CSV export of pending-collection items.
 */
export function exportPendingCollectionsCSV(items: AccountsActionItem[], filename = 'pending-collections.csv') {
  const headers = [
    'Child Name',
    'Parent Name',
    'Email',
    'Phone',
    'Program',
    'Location',
    'Amount Due (KES)',
    'Amount Paid (KES)',
    'Balance (KES)',
    'Status',
    'Invoice Sent',
    'Invoice Sent At',
    'Created At',
    'Completed At',
    'Notes',
  ];

  const rows = items.map(i => [
    i.child_name || '',
    i.parent_name || '',
    i.email || '',
    i.phone || '',
    i.camp_type || '',
    (i as any).location || '',
    i.amount_due ?? 0,
    i.amount_paid ?? 0,
    (i.amount_due || 0) - (i.amount_paid || 0),
    i.status || '',
    i.invoice_sent ? 'Yes' : 'No',
    i.invoice_sent_at ? new Date(i.invoice_sent_at).toLocaleString() : '',
    i.created_at ? new Date(i.created_at).toLocaleString() : '',
    i.completed_at ? new Date(i.completed_at).toLocaleString() : '',
    (i.notes || '').replace(/"/g, '""'),
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(r => r.map(c => `"${String(c ?? '')}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, filename);
}
