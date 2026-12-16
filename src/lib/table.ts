/**
 * Pure helpers for the hand-built data table.
 * Keeping them free of React makes them trivial to unit test.
 */

export type SortDirection = 'asc' | 'desc';

export interface SortState<K extends string> {
  key: K;
  direction: SortDirection;
}

/** Returns a new, sorted array. The input array is never mutated. */
export function sortRows<T>(
  rows: readonly T[],
  getValue: (row: T) => string | number,
  direction: SortDirection,
): T[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = getValue(a);
    const right = getValue(b);
    const result =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), undefined, { sensitivity: 'base' });
    return result * factor;
  });
}

/**
 * Clicking the active column flips its direction;
 * clicking a new column starts in ascending order.
 */
export function toggleSort<K extends string>(current: SortState<K>, key: K): SortState<K> {
  if (current.key === key) {
    return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key, direction: 'asc' };
}

export interface Page<T> {
  items: T[];
  /** The page actually shown (clamped to a valid range), 1-based. */
  page: number;
  totalPages: number;
  totalItems: number;
  /** 1-based index of the first item on the page, 0 when there are no items. */
  from: number;
  /** 1-based index of the last item on the page. */
  to: number;
}

export function paginate<T>(rows: readonly T[], page: number, pageSize: number): Page<T> {
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = rows.slice(start, start + pageSize);

  return {
    items,
    page: safePage,
    totalPages,
    totalItems,
    from: items.length > 0 ? start + 1 : 0,
    to: start + items.length,
  };
}
