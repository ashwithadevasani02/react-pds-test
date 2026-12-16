import { useState } from 'react';
import { Link } from 'react-router';
import { getCustomers } from '../api/client';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency, formatNumber } from '../lib/format';
import type { CustomerSummary } from '../types';

export function CustomersPage() {
  useDocumentTitle('Customers');
  const customers = useAsync(getCustomers);

  return (
    <>
      <PageHeader title="Customers" description="Everyone who has shopped with you." />
      {customers.status === 'loading' && <LoadingState label="Loading customers…" />}
      {customers.status === 'error' && <ErrorState message={customers.error.message} onRetry={customers.retry} />}
      {customers.status === 'success' && <CustomerList customers={customers.data} />}
    </>
  );
}

function CustomerList({ customers }: { customers: CustomerSummary[] }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const visible = customers
    .filter(
      (customer) =>
        customer.name.toLowerCase().includes(needle) || customer.email.toLowerCase().includes(needle),
    )
    .sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="border-b border-gray-200 p-4 dark:border-gray-800">
        <label htmlFor="customer-search" className="label">
          Search
        </label>
        <input
          id="customer-search"
          type="search"
          className="input sm:max-w-sm"
          placeholder="Name or email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Customers, sorted by total spent</caption>
          <thead className="bg-gray-50 text-xs tracking-wide text-gray-500 uppercase dark:bg-gray-800/50 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Name</th>
              <th scope="col" className="px-4 py-3 font-medium">Location</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Orders</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Total spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {visible.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <td className="px-4 py-3">
                  <Link to={`/customers/${customer.id}`} className="link">
                    {customer.name}
                  </Link>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{customer.email}</p>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                  {customer.city}, {customer.country}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{formatNumber(customer.orderCount)}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">
                  {formatCurrency(customer.totalSpent)}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                  No customers match “{query}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
