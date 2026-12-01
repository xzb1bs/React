import { useCallback, useEffect, useState } from 'react';
import {
  createWatchPlan,
  deleteWatchPlan,
  listWatchPlans,
  logWatchSession,
  updateWatchPlan,
} from '../services/plannerService.js';
import { useAuth } from '../auth/useAuth.js';

export function useWatchPlans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    setStatus('pending');
    setError('');
    try {
      setPlans(await listWatchPlans(user));
      setStatus('fulfilled');
    } catch (loadError) {
      setError(loadError.message || 'Could not load journeys.');
      setStatus('rejected');
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    listWatchPlans(user).then((value) => {
      if (!active) return;
      setPlans(value);
      setStatus('fulfilled');
    }).catch((loadError) => {
      if (!active) return;
      setError(loadError.message || 'Could not load journeys.');
      setStatus('rejected');
    });
    return () => {
      active = false;
    };
  }, [user]);

  const run = useCallback(async (operation) => {
    if (!user) {
      setError('Sign in before managing a journey.');
      return false;
    }
    setBusy(true);
    setError('');
    try {
      await operation({
        create: (input) => createWatchPlan(user, input),
        update: (id, changes) => updateWatchPlan(user, id, changes),
        remove: (id) => deleteWatchPlan(user, id),
        log: (id, units) => logWatchSession(user, id, units),
      });
      await refresh();
      return true;
    } catch (operationError) {
      setError(operationError.message || 'The journey could not be updated.');
      return false;
    } finally {
      setBusy(false);
    }
  }, [refresh, user]);

  return { plans, status, error, busy, run, refresh, clearError: () => setError('') };
}
