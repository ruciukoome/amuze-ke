import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  inventoryErrorMessage, isLoss, itemStatus, itemTotal, nextAverageCost, quantityAt, stockStatus,
  stockTakeDifference, stockValue, validateMove, validateTransfer,
  type InventoryItem, type InventoryStockRow,
} from "../../src/utils/inventory";

const arrows: InventoryItem = { id: "a", name: "Archery arrows", category: "Activity equipment", unit: "pcs", reorder_level: 10, avg_cost: 200, supplier: null, is_active: true };
const stock: InventoryStockRow[] = [
  { item_id: "a", location_id: "karura", quantity: 40 },
  { item_id: "a", location_id: "ngong", quantity: 8 },
];

describe("Stock never goes below zero", () => {
  test("a check out larger than the location holds is refused", () => {
    expect(validateMove({ kind: "out", itemId: "a", locationId: "ngong", quantity: 9, reason: "Lost", available: 8 })).toContain("Only 8");
    expect(validateMove({ kind: "out", itemId: "a", locationId: "ngong", quantity: 8, reason: "Lost", available: 8 })).toBeNull();
  });
  test("a transfer larger than the sending location holds is refused", () => {
    expect(validateTransfer({ itemId: "a", fromId: "ngong", toId: "karura", quantity: 9, available: 8 })).toContain("Only 8");
  });
  test("a check out needs a reason and a quantity above zero", () => {
    expect(validateMove({ kind: "out", itemId: "a", locationId: "karura", quantity: 1, available: 40 })).toContain("reason");
    expect(validateMove({ kind: "in", itemId: "a", locationId: "karura", quantity: 0, available: 40 })).toContain("above zero");
  });
});

describe("Transfers", () => {
  test("need two different locations", () => {
    expect(validateTransfer({ itemId: "a", fromId: "karura", toId: "karura", quantity: 1, available: 40 })).toBe("Choose two different locations.");
    expect(validateTransfer({ itemId: "a", fromId: "karura", toId: "ngong", quantity: 5, available: 40 })).toBeNull();
  });
});

describe("Low stock is checked per location", () => {
  test("each location has its own status", () => {
    expect(itemStatus(arrows, stock, "karura")).toBe("in");
    expect(itemStatus(arrows, stock, "ngong")).toBe("low");
    expect(itemStatus(arrows, stock, "main")).toBe("out");
  });
  test("across all locations the worst store that held the item wins", () => {
    expect(itemStatus(arrows, stock, null)).toBe("low");
    expect(itemStatus(arrows, [...stock, { item_id: "a", location_id: "main", quantity: 0 }], null)).toBe("out");
    expect(itemStatus(arrows, [], null)).toBe("out");
  });
  test("at the warning level counts as low", () => {
    expect(stockStatus(10, 10)).toBe("low");
    expect(stockStatus(11, 10)).toBe("in");
    expect(stockStatus(0, 0)).toBe("out");
  });
});

describe("Quantities and value", () => {
  test("totals add every location", () => {
    expect(itemTotal(stock, "a")).toBe(48);
    expect(quantityAt(stock, "a", "ngong")).toBe(8);
    expect(stockValue([arrows], stock, null)).toBe(9600);
    expect(stockValue([arrows], stock, "ngong")).toBe(1600);
  });
  test("check in updates the average cost by weight", () => {
    expect(nextAverageCost(48, 200, 12, 300)).toBe(220);
    expect(nextAverageCost(0, 0, 10, 150)).toBe(150);
  });
  test("a stock take records counted minus held", () => {
    expect(stockTakeDifference(40, 37)).toBe(-3);
    expect(stockTakeDifference(8, 10)).toBe(2);
    expect(validateMove({ kind: "adjust", itemId: "a", locationId: "karura", quantity: 37, available: 40 })).toContain("note");
    expect(validateMove({ kind: "adjust", itemId: "a", locationId: "karura", quantity: 0, note: "All used", available: 40 })).toBeNull();
  });
  test("only lost and damaged check-outs count as losses", () => {
    expect(isLoss({ kind: "out", reason: "Lost" })).toBe(true);
    expect(isLoss({ kind: "out", reason: "Party or event" })).toBe(false);
    expect(isLoss({ kind: "transfer_out", reason: "Lost" })).toBe(false);
  });
  test("database refusals read plainly", () => {
    expect(inventoryErrorMessage("INVENTORY_INSUFFICIENT: only 8 pcs at this location")).toContain("only 8 pcs");
    expect(inventoryErrorMessage("INVENTORY_NOT_EMPTY: x")).toContain("still stock left");
  });
});

describe("Database safeguards", () => {
  const sql = readFileSync("supabase/legacy-sql/20261209_inventory.sql", "utf8");
  test("quantities cannot be negative and are not writable from the browser", () => {
    expect(sql).toContain("quantity numeric NOT NULL DEFAULT 0 CHECK (quantity >= 0)");
    expect(sql).toContain("GRANT SELECT ON public.inventory_stock TO authenticated");
    expect(sql).toContain("GRANT SELECT ON public.inventory_transactions TO authenticated");
    expect(sql).not.toMatch(/GRANT[^;]*(INSERT|UPDATE|DELETE)[^;]*inventory_(stock|transactions) TO authenticated/);
  });
  test("functions check staff, lock rows and refuse shortfalls and same-location transfers", () => {
    expect(sql.match(/is_approved_staff\(auth\.uid\(\)\)/g)!.length).toBeGreaterThanOrEqual(6);
    expect(sql).toContain("FOR UPDATE");
    expect(sql).toContain("INVENTORY_INSUFFICIENT");
    expect(sql).toContain("INVENTORY_SAME_LOCATION");
    expect(sql).toContain("INVENTORY_NOT_EMPTY");
  });
  test("every table has grants and row-level security", () => {
    for (const t of ["inventory_locations", "inventory_items", "inventory_stock", "inventory_transactions"]) {
      expect(sql).toContain(`ON public.${t} TO service_role`);
      expect(sql).toContain(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY`);
    }
  });
});
