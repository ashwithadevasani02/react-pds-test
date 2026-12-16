import { capitalize } from '../../lib/format';
import { STATUS_COLORS } from '../../lib/statusColors';
import type { OrderStatus } from '../../types';

/** Coloured dot + plain text label, so the status never relies on colour alone. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-gray-700 dark:border-gray-700 dark:text-gray-200">
      <span
        aria-hidden="true"
        className="size-2 rounded-full"
        style={{ backgroundColor: STATUS_COLORS[status] }}
      />
      {capitalize(status)}
    </span>
  );
}
