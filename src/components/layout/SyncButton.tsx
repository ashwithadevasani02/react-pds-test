import type { ReplicationRun } from '../../api/replicator';
import { useReplication, type ReplicationView } from '../../hooks/useReplication';
import { SyncIcon } from '../ui/icons';

const OUTCOME_TEXT: Record<ReplicationRun['status'], string> = {
  up_to_date: 'Studio already up to date',
  synced: 'Studio synced',
  failed: 'Sync failed',
  planned: 'Plan only',
  busy: 'Another sync is running',
};

function statusText(view: ReplicationView): string {
  switch (view.phase) {
    case 'starting':
      return 'Starting sync…';
    case 'running':
      return view.queued ? 'Sync running, another queued…' : 'Sync running…';
    case 'error':
      return view.message;
    case 'idle':
      return view.last ? `${OUTCOME_TEXT[view.last.status]}: ${view.last.summary}` : '';
  }
}

/** Header button that asks the Auto Replicator to bring the Studio in line with the newest commit. */
export function SyncButton() {
  const { view, start } = useReplication();
  const busy = view.phase === 'starting' || view.phase === 'running';
  const failed = view.phase === 'error' || (view.phase === 'idle' && view.last?.status === 'failed');
  const text = statusText(view);

  return (
    <div className="flex items-center gap-2">
      <span
        role="status"
        title={text}
        className={`hidden max-w-xs truncate text-xs lg:inline ${
          failed ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
        }`}
      >
        {text}
      </span>
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        <SyncIcon className={`size-4 ${busy ? 'animate-spin' : ''}`} />
        {busy ? 'Syncing…' : 'Sync studio'}
      </button>
    </div>
  );
}
