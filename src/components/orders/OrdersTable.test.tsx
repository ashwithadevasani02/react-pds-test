import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeOrders } from '../../test/fixtures';
import { OrdersTable } from './OrdersTable';

function renderTable(count = 12) {
  render(
    <MemoryRouter>
      <OrdersTable orders={makeOrders(count)} />
    </MemoryRouter>,
  );
}

/** Order ids of the rows currently shown, top to bottom. */
function visibleOrderIds() {
  const [, ...rows] = screen.getAllByRole('row'); // skip the header row
  return rows.map((row) => within(row).getAllByRole('cell')[0].textContent);
}

describe('OrdersTable', () => {
  it('shows the newest orders first and 10 rows per page', () => {
    renderTable();
    expect(visibleOrderIds()).toHaveLength(10);
    expect(visibleOrderIds()[0]).toBe('ORD-12');
    expect(screen.getByText('Showing 1–10 of 12')).toBeInTheDocument();
  });

  it('sorts by a column and toggles the direction on a second click', async () => {
    const user = userEvent.setup();
    renderTable();
    const totalHeader = screen.getByRole('columnheader', { name: /total/i });

    await user.click(within(totalHeader).getByRole('button'));
    expect(totalHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(visibleOrderIds().slice(0, 3)).toEqual(['ORD-1', 'ORD-2', 'ORD-3']);

    await user.click(within(totalHeader).getByRole('button'));
    expect(totalHeader).toHaveAttribute('aria-sort', 'descending');
    expect(visibleOrderIds().slice(0, 3)).toEqual(['ORD-12', 'ORD-11', 'ORD-10']);
  });

  it('moves between pages and disables buttons at the edges', async () => {
    const user = userEvent.setup();
    renderTable();
    const previous = screen.getByRole('button', { name: /previous/i });
    const next = screen.getByRole('button', { name: /next/i });

    expect(previous).toBeDisabled();
    await user.click(next);

    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByText('Showing 11–12 of 12')).toBeInTheDocument();
    expect(visibleOrderIds()).toEqual(['ORD-2', 'ORD-1']);
    expect(next).toBeDisabled();

    await user.click(previous);
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('goes back to page 1 when the search changes', async () => {
    const user = userEvent.setup();
    renderTable();

    await user.click(screen.getByRole('button', { name: /next/i }));
    await user.type(screen.getByLabelText('Search'), 'alice');

    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(visibleOrderIds()).toEqual(['ORD-10', 'ORD-7', 'ORD-4', 'ORD-1']);
  });

  it('filters by status and shows an empty state', async () => {
    const user = userEvent.setup();
    renderTable(3); // pending, processing, shipped

    await user.selectOptions(screen.getByLabelText('Status'), 'shipped');
    expect(visibleOrderIds()).toEqual(['ORD-3']);

    await user.selectOptions(screen.getByLabelText('Status'), 'cancelled');
    expect(screen.getByText('No orders match your filters.')).toBeInTheDocument();
  });

  it('changes the page size', async () => {
    const user = userEvent.setup();
    renderTable(30);

    await user.selectOptions(screen.getByLabelText('Rows'), '25');
    expect(visibleOrderIds()).toHaveLength(25);
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  });
});
