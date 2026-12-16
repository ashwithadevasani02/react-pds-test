import { useState } from 'react';
import { getProducts } from '../api/client';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency } from '../lib/format';
import { filterProducts, getCategories, type CategoryFilter } from '../lib/products';
import type { Product } from '../types';

export function ProductsPage() {
  useDocumentTitle('Products');
  const products = useAsync(getProducts);

  return (
    <>
      <PageHeader title="Products" description="Browse the catalogue by name or category." />
      {products.status === 'loading' && <LoadingState label="Loading products…" />}
      {products.status === 'error' && <ErrorState message={products.error.message} onRetry={products.retry} />}
      {products.status === 'success' && <ProductList products={products.data} />}
    </>
  );
}

function ProductList({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const visible = filterProducts(products, query, category);

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:flex-row dark:border-gray-800">
        <div className="sm:w-80">
          <label htmlFor="product-search" className="label">
            Search
          </label>
          <input
            id="product-search"
            type="search"
            className="input"
            placeholder="Name or product ID"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="sm:w-48">
          <label htmlFor="product-category" className="label">
            Category
          </label>
          <select
            id="product-category"
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value as CategoryFilter)}
          >
            <option value="all">All categories</option>
            {getCategories(products).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">Products</caption>
          <thead className="bg-gray-50 text-xs tracking-wide text-gray-500 uppercase dark:bg-gray-800/50 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">ID</th>
              <th scope="col" className="px-4 py-3 font-medium">Name</th>
              <th scope="col" className="px-4 py-3 font-medium">Category</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {visible.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <td className="px-4 py-3 text-gray-500 tabular-nums dark:text-gray-400">{product.id}</td>
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{product.category}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(product.price)}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                  No products match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
