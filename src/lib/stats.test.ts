import { describe, expect, it } from 'vitest';
import { makeOrders } from '../test/fixtures';
import { computeKpis, getDateRange, percentChange, revenueOverTime } from './stats';

describe('computeKpis', () => {
  it('excludes cancelled orders from revenue', () => {
    const orders = makeOrders(5); // ORD-5 is cancelled (total 50)
    const kpis = computeKpis(orders);
    expect(kpis.revenue).toBe(10 + 20 + 30 + 40);
    expect(kpis.orderCount).toBe(5);
    expect(kpis.averageOrderValue).toBe(25);
  });
});

describe('percentChange', () => {
  it('returns null when there is no previous value', () => {
    expect(percentChange(100, 0)).toBeNull();
  });

  it('calculates the change in percent', () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 100)).toBe(-50);
  });
});

describe('revenueOverTime', () => {
  it('creates one bucket per day and fills empty days with 0', () => {
    const now = new Date(2026, 0, 3, 12);
    const range = getDateRange(3, now); // Jan 1 00:00 → Jan 3 12:00
    const orders = makeOrders(1); // Jan 1, total 10
    const points = revenueOverTime(orders, range, 1);
    expect(points.map((point) => point.revenue)).toEqual([10, 0, 0]);
  });
});
