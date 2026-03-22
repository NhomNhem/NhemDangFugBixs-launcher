import { useState, useEffect } from 'react';
import {
  fetchGames, fetchLatestVersion, fetchSysReq,
  fetchPatchNotes, fetchNews, fetchServerStatus, fetchStoreItems,
  USE_MOCK,
} from '../services/apiService';
import { GAMES as MOCK_GAMES } from '../data/games';
import type { GameData } from '../data/games';

export function useGames() {
  const [games, setGames] = useState<GameData[]>(USE_MOCK ? MOCK_GAMES : []);
  const [loading, setLoading] = useState(!USE_MOCK);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (USE_MOCK) return;

    let cancelled = false;

    async function load() {
      try {
        // 1. Fetch game catalog
        const baseGames = await fetchGames();
        if (cancelled) return;
        if (baseGames.length === 0) {
          setGames(MOCK_GAMES);
          return;
        }

        // Show games immediately with whatever data we have
        setGames(baseGames);
        setLoading(false);

        // 2. Enrich each game with per-slug data in parallel
        const enriched = await Promise.all(
          baseGames.map(async (game) => {
            const slug = game.id; // id is always slug after mapApiGame
            const [version, sysreq, patchNotes, news, serverStatus, storeItems] = await Promise.allSettled([
              fetchLatestVersion(slug),
              fetchSysReq(slug),
              fetchPatchNotes(slug),
              fetchNews(slug),
              fetchServerStatus(slug),
              fetchStoreItems(slug),
            ]);

            return {
              ...game,
              version:      version.status      === 'fulfilled' ? version.value.version_string  : game.version,
              sysreq:       sysreq.status        === 'fulfilled' ? sysreq.value                  : game.sysreq,
              patchNotes:   patchNotes.status    === 'fulfilled' ? patchNotes.value               : game.patchNotes,
              news:         news.status          === 'fulfilled' ? news.value                     : game.news,
              serverStatus: serverStatus.status  === 'fulfilled' ? serverStatus.value             : game.serverStatus,
              storeItems:   storeItems.status    === 'fulfilled' ? storeItems.value               : game.storeItems,
            } as GameData;
          })
        );

        if (!cancelled) setGames(enriched);
      } catch (e) {
        if (cancelled) return;
        console.warn('[useGames] API failed, falling back to mock:', e);
        setError(String(e));
        setGames(MOCK_GAMES);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { games, loading, error };
}
