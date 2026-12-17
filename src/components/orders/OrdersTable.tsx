import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { capitalize, formatCurrency, formatDate } from '../../lib/format';
import { filterOrders, orderSortValue, type OrderSortKey } from '../../lib/orders';
import { paginate, sortRows, toggleSort, type SortState } from '../../lib/table';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../../types';
import { SortIcon } from '../ui/icons';
import { StatusBadge } from '../ui/StatusBadge';
import { Pagination } from './Pagination';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const COLUMNS: { key: OrderSortKey; label: string; align?: 'right' }[] = [
  { key: 'id', label: 'Order' },
  { key: 'customerName', label: 'Customer' },
  { key: 'date', label: 'Date' },
  { key: 'status', label: 'Status' },
  { key: 'total', label: 'Total', align: 'right' },
];

interface OrdersTableProps {
  orders: Order[];
  initialPageSize?: number;
}

/**
 * A hand-built table: filter → sort → paginate.
 * All the logic lives in small pure functions (lib/table.ts, lib/orders.ts);
 * this component only holds UI state and renders the result.
 */
export function OrdersTable({ orders, initialPageSize = 10 }: OrdersTableProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [sort, setSort] = useState<SortState<OrderSortKey>>({ key: 'date', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const visibleRows = useMemo(() => {
    const filtered = filterOrders(orders, { query, status });
    return sortRows(filtered, orderSortValue[sort.key], sort.direction);
  }, [orders, query, status, sort]);

  const current = paginate(visibleRows, page, pageSize);

  // Any change to what is shown sends the user back to the first page.
  const updateQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const updateStatus = (value: OrderStatus | 'all') => {
    setStatus(value);
    setPage(1);
  };
  const updateSort = (key: OrderSortKey) => {
    setSort((currentSort) => toggleSort(currentSort, key));
    setPage(1);
  };
  const updatePageSize = (value: number) => {
    setPageSize(value);
    setPage(1);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-end dark:border-gray-800">
        <div className="flex-1">
          <label htmlFor="order-search" className="label">
            Search
          </label>
          <input
            id="order-search"
            type="search"
            className="input"
            placeholder="Order ID or customer name"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
          />
        </div>
        <div className="sm:w-48">
          <label htmlFor="order-status" className="label">
            Status
          </label>
          <select
            id="order-status"
            className="input"
            value={status}
            onChange={(event) => updateStatus(event.target.value as OrderStatus | 'all')}
          >
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {capitalize(value)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">
            Orders, sorted by {COLUMNS.find((column) => column.key === sort.key)?.label} (
            {sort.direction === 'asc' ? 'ascending' : 'descending'})
          </caption>
          <thead className="bg-gray-50 text-xs tracking-wide text-gray-500 uppercase dark:bg-gray-800/50 dark:text-gray-400">
            <tr>
              {COLUMNS.map((column) => {
                const isSorted = sort.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className={`px-4 py-3 font-medium ${column.align === 'right' ? 'text-right' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => updateSort(column.key)}
                      className={`inline-flex items-center gap-1 rounded uppercase hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-purple-600 dark:hover:text-gray-100 ${
                        isSorted ? 'text-gray-900 dark:text-gray-100' : ''
                      }`}
                    >
                      {column.label}
                      <SortIcon className="size-3.5" direction={isSorted ? sort.direction : undefined} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {current.items.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <td className="px-4 py-3 font-mono text-xs">{order.id}</td>
                <td className="px-4 py-3">
                  <Link to={`/customers/${order.customerId}`} className="link">
                    {order.customerName}
                  </Link>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-gray-400">
                  {formatDate(order.date)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(order.total)}</td>
              </tr>
            ))}
            {current.items.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                  No orders match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <p aria-live="polite">
            {current.totalItems === 0
              ? 'No results'
              : `Showing ${current.from}–${current.to} of ${current.totalItems}`}
          </p>
          <label className="flex items-center gap-2">
            Rows
            <select
              className="input w-auto py-1"
              value={pageSize}
              onChange={(event) => updatePageSize(Number(event.target.value))}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Pagination page={current.page} totalPages={current.totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
}
