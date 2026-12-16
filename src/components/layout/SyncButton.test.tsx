import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SyncButton } from './SyncButton';

const idle = { running: false, pending: false, latest: null };
const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

describe('SyncButton', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POSTs to the replicator and shows the finished result', async () => {
    const run = { status: 'synced', summary: 'Studio is now on abc123.' };
    fetchMock
      .mockImplementationOnce(() => json(idle)) // status on mount
      .mockImplementationOnce(() => json({ status: 'accepted' }, 202)) // trigger
      .mockImplementation(() => json({ running: false, pending: false, latest: run })); // poll

    render(<SyncButton />);
    await userEvent.click(screen.getByRole('button', { name: /sync studio/i }));

    expect(fetchMock).toHaveBeenCalledWith('/api/replicate', expect.objectContaining({ method: 'POST' }));
    expect(screen.getByRole('button', { name: /syncing/i })).toBeDisabled();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Studio synced: Studio is now on abc123.'), {
      timeout: 5000,
    });
    expect(screen.getByRole('button', { name: /sync studio/i })).toBeEnabled();
  });

  it('explains how to start the replicator when it is not reachable', async () => {
    fetchMock.mockImplementation(() => json({}, 502));

    render(<SyncButton />);
    await userEvent.click(screen.getByRole('button', { name: /sync studio/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/not reachable/i));
    expect(screen.getByRole('button', { name: /sync studio/i })).toBeEnabled();
  });
});
