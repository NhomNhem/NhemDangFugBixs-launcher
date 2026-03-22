import { useState, useEffect } from 'react';
import { fetchNews } from '../services/newsService';
import type { NewsItem } from '../types/news';

export function useNews(gameId?: string) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    fetchNews(gameId)
      .then(setNews)
      .catch(() => setError('network'))
      .finally(() => setIsLoading(false));
  }, [gameId]);

  return { news, isLoading, error };
}
