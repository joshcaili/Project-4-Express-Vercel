import { useEffect, useState } from 'react';

const url = 'https://api.tenrai.org/v1/top/manga?type=manga&filter=bypopularity&limit=12&sfw=true';

export default function useCatalog() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadManga();
  }, []);

  async function loadManga() {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Request failed');

      const result = await response.json();
      setData(result.data);
    } catch {
      setError('Could not load manga. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return { data, loading, error, loadManga };
}
