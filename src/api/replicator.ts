/**
 * Client for the Auto Replicator trigger (agents/replicator, `serve` on port 5110).
 *
 * Requests go to same-origin `/api/replicate`. The Vite dev/preview server proxies
 * them to the replicator and adds the `X-Replicate-Secret` header (see vite.config.ts),
 * so the secret is never part of the browser bundle.
 */

export type ReplicationOutcome = 'up_to_date' | 'synced' | 'failed' | 'planned' | 'busy';

export interface ReplicationRun {
  run_id: string;
  status: ReplicationOutcome;
  summary: string;
  branch: string;
  old_commit: string;
  new_commit: string;
  rolled_back: boolean;
  at: string;
  warnings: string[];
}

export interface ReplicationStatus {
  running: boolean;
  pending: boolean;
  latest: ReplicationRun | null;
}

export type TriggerResult = 'accepted' | 'queued' | 'ignored';

const ENDPOINT = '/api/replicate';

async function failure(response: Response): Promise<Error> {
  if (response.status === 401) {
    return new Error('The replicator rejected the secret. Check REPLICATE_SECRET in .env.');
  }
  // The dev proxy answers 502/504 when nothing is listening on the replicator port.
  if (response.status === 404 || response.status >= 500) {
    return new Error('The replicator is not reachable. Start it with: python -m agents.replicator serve');
  }
  return new Error(`The replicator answered ${response.status}.`);
}

export async function triggerReplication(signal?: AbortSignal): Promise<TriggerResult> {
  const response = await fetch(ENDPOINT, { method: 'POST', signal });
  if (!response.ok && response.status !== 202) throw await failure(response);
  const body = (await response.json()) as { status: TriggerResult };
  return body.status;
}

export async function getReplicationStatus(signal?: AbortSignal): Promise<ReplicationStatus> {
  const response = await fetch(`${ENDPOINT}/status`, { signal });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as ReplicationStatus;
}
