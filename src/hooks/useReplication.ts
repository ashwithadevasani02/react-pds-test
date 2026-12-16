import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getReplicationStatus,
  triggerReplication,
  type ReplicationRun,
} from '../api/replicator';

const POLL_MS = 3000;

export type ReplicationView =
  | { phase: 'idle'; last: ReplicationRun | null }
  | { phase: 'starting' }
  | { phase: 'running'; queued: boolean }
  | { phase: 'error'; message: string };

/**
 * Triggers a replication and follows it until the replicator reports it has finished.
 * On mount it also asks for the current status, so a run started elsewhere (e.g. by a
 * git push) is shown as running and the last result is available.
 */
export function useReplication() {
  const [view, setView] = useState<ReplicationView>({ phase: 'idle', last: null });
  const [following, setFollowing] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Initial look: is something already running, what was the last result?
  useEffect(() => {
    const controller = new AbortController();
    getReplicationStatus(controller.signal).then(
      (status) => {
        if (status.running || status.pending) {
          setView({ phase: 'running', queued: status.pending });
          setFollowing(true);
        } else {
          setView({ phase: 'idle', last: status.latest });
        }
      },
      () => {
        // Replicator not running: stay idle; the error shows when the user clicks the button.
      },
    );
    return () => controller.abort();
  }, []);

  // While a run is going, poll until the replicator says it is done.
  useEffect(() => {
    if (!following) return;
    const controller = new AbortController();
    const timer = window.setInterval(() => {
      getReplicationStatus(controller.signal).then(
        (status) => {
          if (status.running || status.pending) {
            setView({ phase: 'running', queued: status.pending });
          } else {
            setView({ phase: 'idle', last: status.latest });
            setFollowing(false);
          }
        },
        (error: unknown) => {
          if (controller.signal.aborted) return;
          setView({ phase: 'error', message: error instanceof Error ? error.message : String(error) });
          setFollowing(false);
        },
      );
    }, POLL_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [following]);

  const start = useCallback(async () => {
    setView({ phase: 'starting' });
    try {
      const result = await triggerReplication();
      if (!mounted.current) return;
      if (result === 'ignored') {
        setView({ phase: 'idle', last: null });
        return;
      }
      setView({ phase: 'running', queued: result === 'queued' });
      setFollowing(true);
    } catch (error) {
      if (!mounted.current) return;
      setView({ phase: 'error', message: error instanceof Error ? error.message : String(error) });
    }
  }, []);

  return { view, start };
}
