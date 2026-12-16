import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '../../lib/format';
import type { CategoryRevenue } from '../../lib/stats';
import { Card } from '../ui/Card';
import { ChartDataTable } from './ChartDataTable';
import { axisProps, formatCompactCurrency, tooltipProps } from './chartTheme';

export function CategoryChart({ data }: { data: CategoryRevenue[] }) {
  return (
    <Card title="Revenue by category" description="Sorted from highest to lowest">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="category" {...axisProps} />
            <YAxis {...axisProps} width={56} tickFormatter={formatCompactCurrency} />
            <Tooltip
              {...tooltipProps}
              cursor={{ fill: 'var(--chart-grid)', opacity: 0.5 }}
              formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
            />
            <Bar dataKey="revenue" name="Revenue" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartDataTable
        caption="Revenue by product category"
        headers={['Category', 'Revenue']}
        rows={data.map((entry) => [entry.category, formatCurrency(entry.revenue)])}
      />
    </Card>
  );
}
