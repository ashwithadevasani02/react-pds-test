import { describe, expect, it } from 'vitest';
import { paginate, sortRows, toggleSort } from './table';

describe('sortRows', () => {
  const rows = [
    { name: 'banana', price: 3 },
    { name: 'Apple', price: 10 },
    { name: 'cherry', price: 1 },
  ];

  it('sorts numbers ascending and descending', () => {
    expect(sortRows(rows, (row) => row.price, 'asc').map((row) => row.price)).toEqual([1, 3, 10]);
    expect(sortRows(rows, (row) => row.price, 'desc').map((row) => row.price)).toEqual([10, 3, 1]);
  });

  it('sorts strings case-insensitively', () => {
    expect(sortRows(rows, (row) => row.name, 'asc').map((row) => row.name)).toEqual([
      'Apple',
      'banana',
      'cherry',
    ]);
  });

  it('does not mutate the input array', () => {
    const copy = [...rows];
    sortRows(rows, (row) => row.price, 'asc');
    expect(rows).toEqual(copy);
  });
});

describe('toggleSort', () => {
  it('flips the direction when the same column is clicked', () => {
    expect(toggleSort({ key: 'total', direction: 'asc' }, 'total')).toEqual({ key: 'total', direction: 'desc' });
    expect(toggleSort({ key: 'total', direction: 'desc' }, 'total')).toEqual({ key: 'total', direction: 'asc' });
  });

  it('starts ascending when a new column is clicked', () => {
    expect(toggleSort<'total' | 'date'>({ key: 'date', direction: 'desc' }, 'total')).toEqual({
      key: 'total',
      direction: 'asc',
    });
  });
});

describe('paginate', () => {
  const rows = Array.from({ length: 23 }, (_, index) => index + 1);

  it('returns the requested page and range info', () => {
    const result = paginate(rows, 2, 10);
    expect(result.items).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(result).toMatchObject({ page: 2, totalPages: 3, totalItems: 23, from: 11, to: 20 });
  });

  it('returns a partial last page', () => {
    const result = paginate(rows, 3, 10);
    expect(result.items).toEqual([21, 22, 23]);
    expect(result).toMatchObject({ from: 21, to: 23 });
  });

  it('clamps out-of-range pages', () => {
    expect(paginate(rows, 99, 10).page).toBe(3);
    expect(paginate(rows, 0, 10).page).toBe(1);
  });

  it('handles an empty list', () => {
    expect(paginate([], 1, 10)).toEqual({ items: [], page: 1, totalPages: 1, totalItems: 0, from: 0, to: 0 });
  });
});
