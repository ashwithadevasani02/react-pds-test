import { getOrders } from '../api/client';
import { OrdersTable } from '../components/orders/OrdersTable';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function OrdersPage() {
  useDocumentTitle('Orders');
  const orders = useAsync(getOrders);

  return (
    <>
      <PageHeader title="Orders" description="Search, filter and sort every order in the store." />
      {orders.status === 'loading' && <LoadingState label="Loading orders…" />}
      {orders.status === 'error' && <ErrorState message={orders.error.message} onRetry={orders.retry} />}
      {orders.status === 'success' && <OrdersTable orders={orders.data} />}
    </>
  );
}
