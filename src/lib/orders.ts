import type { Order, OrderStatus } from '../types';

export type OrderSortKey = 'id' | 'customerName' | 'date' | 'status' | 'total';

/** How each sortable column turns an order into a comparable value. */
export const orderSortValue: Record<OrderSortKey, (order: Order) => string | number> = {
  id: (order) => Number(order.id.replace(/\D/g, '')),
  customerName: (order) => order.customerName,
  date: (order) => new Date(order.date).getTime(),
  status: (order) => order.status,
  total: (order) => order.total,
};

export interface OrderFilters {
  query: string;
  status: OrderStatus | 'all';
}

/** Case-insensitive search on order id and customer name, plus an exact status match. */
export function filterOrders(orders: readonly Order[], { query, status }: OrderFilters): Order[] {
  const needle = query.trim().toLowerCase();
  return orders.filter((order) => {
    const matchesStatus = status === 'all' || order.status === status;
    const matchesQuery =
      needle === '' ||
      order.id.toLowerCase().includes(needle) ||
      order.customerName.toLowerCase().includes(needle);
    return matchesStatus && matchesQuery;
  });
}
