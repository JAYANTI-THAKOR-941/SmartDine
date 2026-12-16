import { useCallback, useEffect, useRef, useState } from 'react';
export function useResource(request, path, { interval = 0 } = {}) {
  const [data, setData] = useState(null), [error, setError] = useState(''), [loading, setLoading] = useState(true);
  const active = useRef(null);
  const refresh = useCallback(async () => {
    active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    try { const result = await request(path, { signal: controller.signal }); if (!controller.signal.aborted) { setData(result); setError(''); } }
    catch (err) { if (err.name !== 'AbortError' && !controller.signal.aborted) setError(err.message); }
    finally { if (!controller.signal.aborted) setLoading(false); }
  }, [request,path]);
  useEffect(() => {
    setData(null); setError(''); setLoading(true); refresh();
    const timer = interval ? setInterval(refresh, interval) : null;
    return () => { active.current?.abort(); if (timer) clearInterval(timer); };
  }, [refresh,interval]);
  return { data, error, loading, refresh };
}
