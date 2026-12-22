import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';

// Loads data from the API and exposes loading / error / reload state.
export default function useFetch(url, params, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params || {});

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData((await api.get(url, { params })).data); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key, ...deps]);

  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load, setData };
}
