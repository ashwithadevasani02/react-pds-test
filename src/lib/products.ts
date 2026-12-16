import type { Product, ProductCategory } from '../types';

export type CategoryFilter = ProductCategory | 'all';

/** Filters products by a free-text query (name or id) and an optional category. */
export function filterProducts(products: Product[], query: string, category: CategoryFilter): Product[] {
  const needle = query.trim().toLowerCase();
  return products.filter(
    (product) =>
      (category === 'all' || product.category === category) &&
      (needle === '' || product.name.toLowerCase().includes(needle) || product.id.toLowerCase().includes(needle)),
  );
}

/** Unique categories present in the list, alphabetically sorted. */
export function getCategories(products: Product[]): ProductCategory[] {
  return [...new Set(products.map((product) => product.category))].sort();
}
