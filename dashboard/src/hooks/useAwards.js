import { useState, useEffect, useCallback } from 'react';

export const useAwards = () => {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'list_awards',
          params: {},
          id: 1,
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      setAwards(data.result || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const syncGitHub = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'sync_github_issues',
          params: {},
          id: 2,
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      await fetchAwards(); // Refresh after sync
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchAwards]);

  useEffect(() => {
    fetchAwards();
  }, [fetchAwards]);

  return { awards, loading, error, refresh: fetchAwards, syncGitHub };
};
