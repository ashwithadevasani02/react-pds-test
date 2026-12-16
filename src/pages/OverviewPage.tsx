import { useMemo, useState } from 'react';
import { getOrders, getProducts } from '../api/client';
import { CategoryChart } from '../components/charts/CategoryChart';
import { RevenueChart } from '../components/charts/RevenueChart';
import { StatusChart } from '../components/charts/StatusChart';
import { ErrorState } from '../components/ui/ErrorState';
import { KpiCard } from '../components/ui/KpiCard';
import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatCurrency, formatNumber } from '../lib/format';
import {
  computeKpis,
  getDateRange,
  getPreviousRange,
  ordersByStatus,
  ordersInRange,
  percentChange,
  RANGE_OPTIONS,
  revenueByCategory,
  revenueOverTime,
  type RangeKey,
} from '../lib/stats';
import type { Order, Product } from '../types';

// Defined at module level so the reference is stable for useAsync.
const loadOverviewData = () => Promise.all([getOrders(), getProducts()]);

export function OverviewPage() {
  useDocumentTitle('Overview');
  const [rangeKey, setRangeKey] = useState<RangeKey>('30d');
  const overview = useAsync(loadOverviewData);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Key numbers for your store at a glance."
        actions={
          <div>
            <label htmlFor="date-range" className="label">
              Date range
            </label>
            <select
              id="date-range"
              className="input sm:w-48"
              value={rangeKey}
              onChange={(event) => setRangeKey(event.target.value as RangeKey)}
            >
              {RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {overview.status === 'loading' && <LoadingState label="Loading dashboard…" />}
      {overview.status === 'error' && <ErrorState message={overview.error.message} onRetry={overview.retry} />}
      {overview.status === 'success' && (
        <OverviewContent orders={overview.data[0]} products={overview.data[1]} rangeKey={rangeKey} />
      )}
    </>
  );
}

interface OverviewContentProps {
  orders: Order[];
  products: Product[];
  rangeKey: RangeKey;
}

function OverviewContent({ orders, products, rangeKey }: OverviewContentProps) {
  const range = RANGE_OPTIONS.find((option) => option.value === rangeKey) ?? RANGE_OPTIONS[0];

  const stats = useMemo(() => {
    const current = getDateRange(range.days);
    const currentOrders = ordersInRange(orders, current);
    const previousOrders = ordersInRange(orders, getPreviousRange(current));

    return {
      kpis: computeKpis(currentOrders),
      previousKpis: computeKpis(previousOrders),
      revenueSeries: revenueOverTime(currentOrders, current, range.bucketDays),
      categories: revenueByCategory(currentOrders, products),
      statuses: ordersByStatus(currentOrders),
    };
  }, [orders, products, range]);

  const { kpis, previousKpis } = stats;

  return (
    <div className="space-y-6">
      <h2 className="sr-only">Key metrics</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue"
          value={formatCurrency(kpis.revenue)}
          change={percentChange(kpis.revenue, previousKpis.revenue)}
        />
        <KpiCard
          label="Orders"
          value={formatNumber(kpis.orderCount)}
          change={percentChange(kpis.orderCount, previousKpis.orderCount)}
        />
        <KpiCard
          label="Average order value"
          value={formatCurrency(kpis.averageOrderValue)}
          change={percentChange(kpis.averageOrderValue, previousKpis.averageOrderValue)}
        />
        <KpiCard
          label="Active customers"
          value={formatNumber(kpis.activeCustomers)}
          change={percentChange(kpis.activeCustomers, previousKpis.activeCustomers)}
        />
      </div>

      <RevenueChart data={stats.revenueSeries} rangeLabel={range.label} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryChart data={stats.categories} />
        <StatusChart data={stats.statuses} />
      </div>
    </div>
  );
}
