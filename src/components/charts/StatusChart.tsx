import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { capitalize, formatNumber } from '../../lib/format';
import type { StatusCount } from '../../lib/stats';
import { STATUS_COLORS } from '../../lib/statusColors';
import { Card } from '../ui/Card';
import { tooltipProps } from './chartTheme';

export function StatusChart({ data }: { data: StatusCount[] }) {
  const total = data.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <Card title="Orders by status" description={`${formatNumber(total)} orders in this period`}>
      <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
        <div className="h-52 w-52 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                innerRadius="60%"
                outerRadius="100%"
                stroke="var(--chart-surface)"
                strokeWidth={2}
              >
                {data.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Tooltip
                {...tooltipProps}
                formatter={(value, name) => [formatNumber(Number(value)), capitalize(String(name))]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* The legend doubles as the data table: label, count and share for every slice. */}
        <table className="w-full text-sm">
          <caption className="sr-only">Orders by status</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Status</th>
              <th scope="col">Orders</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {data.map((entry) => (
              <tr key={entry.status}>
                <td className="py-1.5">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-sm"
                      style={{ backgroundColor: STATUS_COLORS[entry.status] }}
                    />
                    {capitalize(entry.status)}
                  </span>
                </td>
                <td className="py-1.5 text-right font-medium tabular-nums">{formatNumber(entry.count)}</td>
                <td className="w-16 py-1.5 text-right text-gray-500 tabular-nums dark:text-gray-400">
                  {total > 0 ? `${Math.round((entry.count / total) * 100)}%` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
