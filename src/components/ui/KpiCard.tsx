import { formatPercentChange } from '../../lib/format';

interface KpiCardProps {
  label: string;
  value: string;
  /** % change vs. the previous period; null when there is no previous data. */
  change: number | null;
}

export function KpiCard({ label, value, change }: KpiCardProps) {
  const trend = change === null ? 'flat' : change >= 0 ? 'up' : 'down';
  const trendClass = {
    up: 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/10',
    down: 'text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-500/10',
    flat: 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800',
  }[trend];

  return (
    <div className="rounded-2xl border border-l-4 border-gray-200 border-l-brown-500 bg-linear-to-br from-white to-brown-50/70 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:border-l-brown-400 dark:from-gray-900 dark:to-brown-500/5">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className={`rounded-md px-1.5 py-0.5 font-medium ${trendClass}`}>
          {trend === 'up' && <span aria-hidden="true">▲ </span>}
          {trend === 'down' && <span aria-hidden="true">▼ </span>}
          {formatPercentChange(change)}
        </span>
        <span>{change === null ? 'no previous data' : 'vs. previous period'}</span>
      </p>
    </div>
  );
}
