import type { Order, OrderStatus, Product, ProductCategory } from '../types';
import { ORDER_STATUSES } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

export type RangeKey = '7d' | '30d' | '90d' | '12m';

interface RangeOption {
  value: RangeKey;
  label: string;
  days: number;
  /** Size of one point on the revenue chart, in days. */
  bucketDays: number;
}

export const RANGE_OPTIONS: RangeOption[] = [
  { value: '7d', label: 'Last 7 days', days: 7, bucketDays: 1 },
  { value: '30d', label: 'Last 30 days', days: 30, bucketDays: 1 },
  { value: '90d', label: 'Last 90 days', days: 90, bucketDays: 7 },
  { value: '12m', label: 'Last 12 months', days: 364, bucketDays: 14 },
];

export interface DateRange {
  start: number;
  end: number;
}

/** "Last N days" = from midnight N-1 days ago until now (so today is included). */
export function getDateRange(days: number, now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { start: start.getTime() - (days - 1) * DAY_MS, end: now.getTime() };
}

/** The range of the same length directly before `range`, used for % change. */
export function getPreviousRange(range: DateRange): DateRange {
  const length = range.end - range.start;
  return { start: range.start - length, end: range.start };
}

export function ordersInRange(orders: readonly Order[], range: DateRange): Order[] {
  return orders.filter((order) => {
    const time = new Date(order.date).getTime();
    return time >= range.start && time < range.end;
  });
}

/** Cancelled orders never count towards revenue. */
const isBillable = (order: Order) => order.status !== 'cancelled';

export interface Kpis {
  revenue: number;
  orderCount: number;
  averageOrderValue: number;
  activeCustomers: number;
}

export function computeKpis(orders: readonly Order[]): Kpis {
  const billable = orders.filter(isBillable);
  const revenue = billable.reduce((sum, order) => sum + order.total, 0);
  return {
    revenue,
    orderCount: orders.length,
    averageOrderValue: billable.length > 0 ? revenue / billable.length : 0,
    activeCustomers: new Set(orders.map((order) => order.customerId)).size,
  };
}

/** Percentage change from `previous` to `current`; null when there is nothing to compare. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
}

/** Groups billable orders into fixed-size buckets, filling empty buckets with 0. */
export function revenueOverTime(
  orders: readonly Order[],
  range: DateRange,
  bucketDays: number,
): RevenuePoint[] {
  const bucketMs = bucketDays * DAY_MS;
  const bucketCount = Math.ceil((range.end - range.start) / bucketMs);
  const labelFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

  const points: RevenuePoint[] = Array.from({ length: bucketCount }, (_, index) => ({
    label: labelFormat.format(new Date(range.start + index * bucketMs)),
    revenue: 0,
  }));

  for (const order of orders.filter(isBillable)) {
    const index = Math.floor((new Date(order.date).getTime() - range.start) / bucketMs);
    if (points[index]) points[index].revenue += order.total;
  }
  return points;
}

export interface CategoryRevenue {
  category: ProductCategory;
  revenue: number;
}

export function revenueByCategory(
  orders: readonly Order[],
  products: readonly Product[],
): CategoryRevenue[] {
  const categoryOf = new Map(products.map((product) => [product.id, product.category]));
  const totals = new Map<ProductCategory, number>();

  for (const order of orders.filter(isBillable)) {
    for (const item of order.items) {
      const category = categoryOf.get(item.productId);
      if (!category) continue;
      totals.set(category, (totals.get(category) ?? 0) + item.quantity * item.unitPrice);
    }
  }

  return [...totals.entries()]
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
}

export interface StatusCount {
  status: OrderStatus;
  count: number;
}

export function ordersByStatus(orders: readonly Order[]): StatusCount[] {
  return ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  })).filter((entry) => entry.count > 0);
}
