import { describe, expect, it } from 'vitest';
import { makeOrders } from '../test/fixtures';
import { filterOrders, orderSortValue } from './orders';
import { sortRows } from './table';

describe('filterOrders', () => {
  const orders = makeOrders(10);

  it('matches the customer name case-insensitively', () => {
    const result = filterOrders(orders, { query: 'BOB', status: 'all' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((order) => order.customerName === 'bob Smith')).toBe(true);
  });

  it('matches the order id', () => {
    expect(filterOrders(orders, { query: 'ord-7', status: 'all' }).map((order) => order.id)).toEqual(['ORD-7']);
  });

  it('filters by status', () => {
    const result = filterOrders(orders, { query: '', status: 'shipped' });
    expect(result.map((order) => order.id)).toEqual(['ORD-3', 'ORD-8']);
  });

  it('combines search and status', () => {
    expect(filterOrders(orders, { query: 'carla', status: 'shipped' }).map((order) => order.id)).toEqual(['ORD-3']);
  });
});

describe('orderSortValue', () => {
  it('sorts order ids numerically, not alphabetically', () => {
    const orders = makeOrders(12);
    const sorted = sortRows(orders, orderSortValue.id, 'asc').map((order) => order.id);
    expect(sorted.slice(0, 3)).toEqual(['ORD-1', 'ORD-2', 'ORD-3']);
    expect(sorted.at(-1)).toBe('ORD-12');
  });
});
