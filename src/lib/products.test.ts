import { describe, expect, it } from 'vitest';
import type { Product } from '../types';
import { filterProducts, getCategories } from './products';

const products: Product[] = [
  { id: 'P-01', name: 'Wireless Headphones', category: 'Electronics', price: 129 },
  { id: 'P-02', name: 'Desk Lamp', category: 'Home', price: 58 },
  { id: 'P-03', name: 'USB-C Hub', category: 'Electronics', price: 45 },
];

describe('filterProducts', () => {
  it('returns everything for an empty query and "all"', () => {
    expect(filterProducts(products, '', 'all')).toHaveLength(3);
  });

  it('matches name case-insensitively and ignores surrounding whitespace', () => {
    expect(filterProducts(products, '  LAMP ', 'all').map((p) => p.id)).toEqual(['P-02']);
  });

  it('matches by product id', () => {
    expect(filterProducts(products, 'p-03', 'all').map((p) => p.name)).toEqual(['USB-C Hub']);
  });

  it('combines query and category', () => {
    expect(filterProducts(products, 'usb', 'Electronics')).toHaveLength(1);
    expect(filterProducts(products, 'usb', 'Home')).toHaveLength(0);
  });
});

describe('getCategories', () => {
  it('returns unique, sorted categories', () => {
    expect(getCategories(products)).toEqual(['Electronics', 'Home']);
  });
});
