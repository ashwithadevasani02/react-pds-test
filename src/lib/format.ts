const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export const formatCurrency = (value: number) => currencyFormatter.format(value);

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

export const formatNumber = (value: number) => value.toLocaleString('en-US');

export function formatPercentChange(value: number | null): string {
  if (value === null) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
