import type { OrderStatus } from '../types';

/**
 * Each status gets a fixed chart colour slot (in the same order as ORDER_STATUSES),
 * so "shipped" looks the same in the donut chart and in every table badge.
 */
export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'var(--series-1)',
  processing: 'var(--series-2)',
  shipped: 'var(--series-3)',
  delivered: 'var(--series-4)',
  cancelled: 'var(--series-5)',
};
