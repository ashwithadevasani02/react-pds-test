/** Shared Recharts styling, read from CSS variables so it follows the theme. */
export const axisProps = {
  stroke: 'var(--chart-axis)',
  tick: { fill: 'var(--chart-axis)', fontSize: 12 },
  tickLine: false,
  axisLine: false,
} as const;

export const tooltipProps = {
  contentStyle: {
    backgroundColor: 'var(--chart-surface)',
    border: '1px solid var(--chart-grid)',
    borderRadius: 8,
    color: 'var(--chart-text)',
    fontSize: 13,
  },
  labelStyle: { color: 'var(--chart-text)', fontWeight: 600 },
  itemStyle: { color: 'var(--chart-text)' },
} as const;

const compactCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const formatCompactCurrency = (value: number) => compactCurrency.format(value);
