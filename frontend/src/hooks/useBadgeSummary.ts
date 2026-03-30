import { useCallback, useEffect, useState } from 'react';
import api from '../lib/api';

export type BadgeSummary = Record<string, number | string> & {
  role: string;
};

export function useBadgeSummary() {
  const [data, setData] = useState<BadgeSummary | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setData(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get('/badges/summary');
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onFocus = () => void refresh();
    const onVis = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    const onObserverRefresh = () => void refresh();
    window.addEventListener('focus', onFocus);
    window.addEventListener('observer:refresh', onObserverRefresh);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('observer:refresh', onObserverRefresh);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refresh]);

  return { data, loading, refresh };
}
