import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '../../lib/format';
import type { RevenuePoint } from '../../lib/stats';
import { Card } from '../ui/Card';
import { ChartDataTable } from './ChartDataTable';
import { axisProps, formatCompactCurrency, tooltipProps } from './chartTheme';

export function RevenueChart({ data, rangeLabel }: { data: RevenuePoint[]; rangeLabel: string }) {
  return (
    <Card title="Revenue" description={`${rangeLabel}, excluding cancelled orders`}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="label" {...axisProps} minTickGap={24} />
            <YAxis {...axisProps} width={56} tickFormatter={formatCompactCurrency} />
            <Tooltip
              {...tooltipProps}
              cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '4 4' }}
              formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="var(--series-1)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, stroke: 'var(--chart-surface)', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ChartDataTable
        caption="Revenue per period"
        headers={['Period starting', 'Revenue']}
        rows={data.map((point) => [point.label, formatCurrency(point.revenue)])}
      />
    </Card>
  );
}
