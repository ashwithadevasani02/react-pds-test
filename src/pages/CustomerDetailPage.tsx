import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { getCustomer } from '../api/client';
import { Card } from '../components/ui/Card';
import { ErrorState } from '../components/ui/ErrorState';
import { ChevronLeftIcon } from '../components/ui/icons';
import { LoadingState } from '../components/ui/LoadingState';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency, formatDate, formatNumber } from '../lib/format';
import type { CustomerDetail } from '../types';

export function CustomerDetailPage() {
  const { customerId = '' } = useParams();
  // useCallback gives useAsync a new request only when the URL param changes.
  const request = useCallback(() => getCustomer(customerId), [customerId]);
  const detail = useAsync(request);

  return (
    <>
      <Link to="/customers" className="link mb-4 inline-flex items-center gap-1 text-sm">
        <ChevronLeftIcon className="size-4" />
        All customers
      </Link>
      {detail.status === 'loading' && <LoadingState label="Loading customer…" />}
      {detail.status === 'error' && <ErrorState message={detail.error.message} onRetry={detail.retry} />}
      {detail.status === 'success' && <CustomerProfile detail={detail.data} />}
    </>
  );
}

function CustomerProfile({ detail }: { detail: CustomerDetail }) {
  const { customer, orders } = detail;
  useDocumentTitle(customer.name);

  const billable = orders.filter((order) => order.status !== 'cancelled');
  const totalSpent = billable.reduce((sum, order) => sum + order.total, 0);
  const initials = customer.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  const stats = [
    { label: 'Total spent', value: formatCurrency(totalSpent) },
    { label: 'Orders', value: formatNumber(orders.length) },
    { label: 'Average order', value: formatCurrency(billable.length ? totalSpent / billable.length : 0) },
    { label: 'Last order', value: orders[0] ? formatDate(orders[0].date) : '—' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          aria-hidden="true"
          className="grid size-16 place-items-center rounded-full bg-purple-100 text-xl font-semibold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300"
        >
          {initials}
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{customer.name}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <a href={`mailto:${customer.email}`} className="link">
              {customer.email}
            </a>{' '}
            · {customer.city}, {customer.country} · Customer since {formatDate(customer.joinedAt)}
          </p>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <Card title="Order history" description="Most recent first">
        {orders.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">This customer has no orders yet.</p>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <caption className="sr-only">Orders placed by {customer.name}</caption>
              <thead className="text-xs tracking-wide text-gray-500 uppercase dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-2 font-medium">Order</th>
                  <th scope="col" className="px-5 py-2 font-medium">Date</th>
                  <th scope="col" className="px-5 py-2 font-medium">Items</th>
                  <th scope="col" className="px-5 py-2 font-medium">Status</th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-5 py-3 font-mono text-xs">{order.id}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{formatDate(order.date)}</td>
                    <td className="px-5 py-3 tabular-nums">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
