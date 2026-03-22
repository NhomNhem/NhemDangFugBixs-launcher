import { BASE_URL, API_ENDPOINTS, STORE_KEYS } from '../lib/constants';
import { getStoreValue } from '../lib/tauriStore';
import type { NewsItem } from '../types/news';

export async function fetchNews(gameId?: string): Promise<NewsItem[]> {
  const token = await getStoreValue<string>(STORE_KEYS.SESSION_TOKEN);

  let url = BASE_URL + API_ENDPOINTS.NEWS;
  if (gameId) {
    url += `?gameId=${gameId}`;
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch news: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<NewsItem[]>;
}
