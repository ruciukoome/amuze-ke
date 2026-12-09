/** Inventory rules shared by the screen and its tests. Pure: no database or React imports. */

export const INVENTORY_CATEGORIES = [
  'Activity equipment', 'Art & craft', 'Camping gear', 'First aid', 'Kitchen & snacks',
  'Cleaning', 'Uniforms & merchandise', 'Office', 'Other',
] as const;
export const INVENTORY_UNITS = ['pcs', 'sets', 'packs', 'boxes', 'kg', 'L', 'rolls'] as const;
export const INVENTORY_OUT_REASONS = [
  'Camp / programme use', 'Party or event', 'Team building', 'Lost', 'Damaged / worn out', 'Other',
] as const;
export const INVENTORY_LOSS_REASONS: readonly string[] = ['Lost', 'Damaged / worn out'];

export type InventoryKind = 'in' | 'out' | 'adjust' | 'transfer_in' | 'transfer_out';
export type InventoryMoveKind = 'in' | 'out' | 'adjust';

export interface InventoryLocation { id: string; name: string; is_active: boolean }
export interface InventoryItem {
  id: string; name: string; category: string; unit: string;
  reorder_level: number; avg_cost: number; supplier: string | null; is_active: boolean;
}
export interface InventoryStockRow { item_id: string; location_id: string; quantity: number }
export interface InventoryTransaction {
  id: string; item_id: string; location_id: string; kind: InventoryKind; reason: string | null;
  quantity: number; balance_after: number; unit_cost: number | null; supplier: string | null;
  reference: string | null; note: string | null; transfer_id: string | null;
  logged_by_name: string | null; created_at: string;
}

export const INVENTORY_KIND_LABELS: Record<InventoryKind, string> = {
  in: 'Check in', out: 'Check out', adjust: 'Stock take', transfer_in: 'Transfer in', transfer_out: 'Transfer out',
};

export type StockStatus = 'in' | 'low' | 'out';
export const STOCK_STATUS_LABELS: Record<StockStatus, string> = { in: 'In stock', low: 'Low stock', out: 'Out of stock' };

/** Status of one quantity against the item's "warn me when below" level. */
export const stockStatus = (quantity: number, reorderLevel: number): StockStatus => {
  const q = Number(quantity) || 0;
  if (q <= 0) return 'out';
  return q <= (Number(reorderLevel) || 0) ? 'low' : 'in';
};

export const quantityAt = (stock: InventoryStockRow[], itemId: string, locationId: string): number =>
  Number(stock.find(s => s.item_id === itemId && s.location_id === locationId)?.quantity) || 0;

export const itemTotal = (stock: InventoryStockRow[], itemId: string): number =>
  stock.filter(s => s.item_id === itemId).reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);

/**
 * Status of an item for one location, or across all of them (locationId null).
 * Across locations the worst status wins, counting only stores that have held the item,
 * so a store that never stocked it does not raise a warning.
 */
export const itemStatus = (item: InventoryItem, stock: InventoryStockRow[], locationId: string | null): StockStatus => {
  if (locationId) return stockStatus(quantityAt(stock, item.id, locationId), item.reorder_level);
  const rows = stock.filter(s => s.item_id === item.id);
  if (!rows.length) return 'out';
  const statuses = rows.map(r => stockStatus(r.quantity, item.reorder_level));
  return statuses.includes('out') ? 'out' : statuses.includes('low') ? 'low' : 'in';
};

/** Value of stock at average cost, for one location or all. */
export const stockValue = (items: InventoryItem[], stock: InventoryStockRow[], locationId: string | null): number =>
  items.reduce((sum, i) => {
    const q = locationId ? quantityAt(stock, i.id, locationId) : itemTotal(stock, i.id);
    return sum + q * (Number(i.avg_cost) || 0);
  }, 0);

/** Weighted average cost after checking in `quantity` at `unitCost` on top of `totalBefore`. */
export const nextAverageCost = (totalBefore: number, avgBefore: number, quantity: number, unitCost: number): number => {
  const total = totalBefore + quantity;
  if (total <= 0) return avgBefore;
  return Math.round(((totalBefore * avgBefore + quantity * unitCost) / total) * 100) / 100;
};

/** Difference a stock take records: counted minus what the system held. */
export const stockTakeDifference = (current: number, counted: number): number => counted - current;

export interface MoveInput {
  kind: InventoryMoveKind; itemId: string; locationId: string; quantity: number;
  reason?: string; note?: string; available: number;
}
/** Returns a plain-worded problem, or null when the movement is allowed. */
export const validateMove = (m: MoveInput): string | null => {
  if (!m.itemId) return 'Choose an item.';
  if (!m.locationId) return 'Choose a location.';
  if (!Number.isFinite(m.quantity) || m.quantity < 0) return 'Enter a valid quantity.';
  if (m.kind !== 'adjust' && m.quantity <= 0) return 'Enter a quantity above zero.';
  if (m.kind === 'out' && !m.reason?.trim()) return 'Choose a reason for checking out.';
  if (m.kind === 'out' && m.quantity > m.available) return `Only ${m.available} available at this location.`;
  if (m.kind === 'adjust' && !m.note?.trim()) return 'Add a note explaining the count.';
  return null;
};

export interface TransferInput { itemId: string; fromId: string; toId: string; quantity: number; available: number }
export const validateTransfer = (t: TransferInput): string | null => {
  if (!t.itemId) return 'Choose an item.';
  if (!t.fromId || !t.toId) return 'Choose both locations.';
  if (t.fromId === t.toId) return 'Choose two different locations.';
  if (!Number.isFinite(t.quantity) || t.quantity <= 0) return 'Enter a quantity above zero.';
  if (t.quantity > t.available) return `Only ${t.available} available at the sending location.`;
  return null;
};

export const isLoss = (t: Pick<InventoryTransaction, 'kind' | 'reason'>): boolean =>
  t.kind === 'out' && INVENTORY_LOSS_REASONS.includes(t.reason || '');

/** Turns a database refusal into words staff can act on. */
export const inventoryErrorMessage = (raw: string | undefined): string => {
  const text = raw || '';
  const detail = text.includes(': ') ? text.slice(text.indexOf(': ') + 2) : '';
  if (text.includes('INVENTORY_INSUFFICIENT')) return `Not enough stock — ${detail || 'check the quantity'}.`;
  if (text.includes('INVENTORY_NOT_EMPTY')) return 'There is still stock left. Check it out or transfer it first.';
  if (text.includes('INVENTORY_NOT_ALLOWED')) return 'Only approved staff can change inventory.';
  if (text.includes('INVENTORY_SAME_LOCATION')) return 'Choose two different locations.';
  if (text.includes('INVENTORY_')) return detail || 'That movement was not accepted. Check the details and try again.';
  if (/does not exist|schema cache|PGRST20/i.test(text)) return 'Inventory is not set up in the database yet.';
  return text || 'Something went wrong. Please try again.';
};
