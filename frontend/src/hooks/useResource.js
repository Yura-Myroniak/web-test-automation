import { useCallback, useEffect, useState } from 'react';

// Універсальний хук для читання одного ресурсу: повертає дані та стани
// завантаження/помилки. Використовується на екранах, де достатньо GET-запиту.
export function useResource(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetcher());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
