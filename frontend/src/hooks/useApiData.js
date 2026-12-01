import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/axios';

// Loads data from the backend and loads it again whenever "params" change.
// Waits a moment after typing stops, so we don't call the server on every key press.
export default function useApiData(url, params = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const response = await api.get(url, { params: JSON.parse(paramsKey) });
        if (!cancelled) {
          setData(response.data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [url, paramsKey, reloadCount]);

  const reload = () => setReloadCount((count) => count + 1);

  return { data, loading, error, reload };
}
