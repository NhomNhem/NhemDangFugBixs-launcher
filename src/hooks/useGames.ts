import { useState, useEffect } from 'react';
import { fetchGames } from '../services/apiService';
import type { GameData } from '../data/games';

export function useGames() {
  const [games, setGames] = useState<GameData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGames()
      .then(setGames)
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  return { games, loading, error };
}
