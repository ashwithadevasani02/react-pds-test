import type { Order, OrderStatus } from '../types';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const NAMES = ['Alice Brown', 'bob Smith', 'Carla Diaz'];

/** Builds `count` predictable orders: ORD-1, ORD-2, … with totals 10, 20, 30, … */
export function makeOrders(count: number): Order[] {
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    return {
      id: `ORD-${n}`,
      customerId: `C-${(index % NAMES.length) + 1}`,
      customerName: NAMES[index % NAMES.length],
      date: new Date(2026, 0, n).toISOString(),
      status: STATUSES[index % STATUSES.length],
      items: [{ productId: 'P-01', quantity: 1, unitPrice: n * 10 }],
      total: n * 10,
    };
  });
}
