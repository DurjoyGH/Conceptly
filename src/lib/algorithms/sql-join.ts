export const JOIN_TYPES = ["inner", "left", "right", "full"] as const;
export type JoinType = (typeof JOIN_TYPES)[number];

export interface Customer {
  id: number;
  name: string;
}
export interface Order {
  id: number;
  customerId: number | null;
  item: string;
}
export interface JoinedRow {
  customer: Customer | null;
  order: Order | null;
}

/** Joins customers (left table) with orders (right table) on customer id. */
export function joinRows(
  customers: readonly Customer[],
  orders: readonly Order[],
  type: JoinType,
): JoinedRow[] {
  const rows: JoinedRow[] = [];
  const matchedOrders = new Set<number>();

  for (const customer of customers) {
    const matches = orders.filter((order) => order.customerId === customer.id);
    for (const order of matches) {
      matchedOrders.add(order.id);
      rows.push({ customer, order });
    }
    if (matches.length === 0 && (type === "left" || type === "full")) {
      rows.push({ customer, order: null });
    }
  }
  if (type === "right" || type === "full") {
    for (const order of orders) {
      if (!matchedOrders.has(order.id)) rows.push({ customer: null, order });
    }
  }
  return rows;
}
