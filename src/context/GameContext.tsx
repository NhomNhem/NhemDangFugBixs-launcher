import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { STORE_KEYS } from '../lib/constants';
import { getStoreValue } from '../lib/tauriStore';
import type { Game, VersionManifest } from '../types/game';

interface DownloadProgress {
  gameId: string;
  bytesDownloaded: number;
  totalBytes: number;
  speedBps: number;
  percent: number;
}

interface InstalledGame {
  id: string;
  version: string;
  installDir: string;
  executablePath: string;
}

interface GameContextValue {
  games: Game[];
  selectedGameId: string | null;
  selectGame: (id: string) => void;
  installGame: (gameId: string) => Promise<void>;
  launchGame: (gameId: string) => Promise<void>;
  downloadProgress: Record<string, DownloadProgress>;
  pingValues: Record<string, number>;
}

// Hardcoded list of available games
const AVAILABLE_GAMES: Omit<Game, 'status' | 'executablePath' | 'installDir'>[] = [
  {
    id: 'nhomtoong-online',
    name: 'NhomToong Online',
    version: '0.0.0',
    bannerUrl: '',
    iconUrl: '',
    description: 'NhomToong Online MMORPG',
    genre: 'MMORPG',
    accentColor: '#7c3aed',
    serverName: 'Main Server',
    serverHost: 'game.nhomtoong.com',
  },
];

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<Record<string, DownloadProgress>>({});
  const [pingValues] = useState<Record<string, number>>({});

  // Load installed games on mount and merge with available games list
  useEffect(() => {
    async function loadGames() {
      let installedGames: InstalledGame[] = [];
      try {
        installedGames = await invoke<InstalledGame[]>('get_installed_games');
      } catch {
        // If command fails, treat as no installed games
        installedGames = [];
      }

      const installedMap = new Map(installedGames.map((g) => [g.id, g]));

      const merged: Game[] = AVAILABLE_GAMES.map((base) => {
        const installed = installedMap.get(base.id);
        if (installed) {
          return {
            ...base,
            version: installed.version,
            executablePath: installed.executablePath,
            installDir: installed.installDir,
            status: 'ready' as const,
          };
        }
        return {
          ...base,
          status: 'not_installed' as const,
        };
      });

      setGames(merged);
      if (merged.length > 0 && !selectedGameId) {
        setSelectedGameId(merged[0].id);
      }
    }

    loadGames();
  }, []);

  // Listen to download events
  useEffect(() => {
    const unlisten: Array<() => void> = [];

    const setupListeners = async () => {
      const unlistenProgress = await listen<DownloadProgress>('download:progress', (event) => {
        const progress = event.payload;
        setDownloadProgress((prev) => ({ ...prev, [progress.gameId]: progress }));
        setGames((prev) =>
          prev.map((g) =>
            g.id === progress.gameId ? { ...g, status: 'downloading' as const } : g
          )
        );
      });
      unlisten.push(unlistenProgress);

      const unlistenComplete = await listen<{ gameId: string }>('download:complete', (event) => {
        const { gameId } = event.payload;
        setGames((prev) =>
          prev.map((g) => (g.id === gameId ? { ...g, status: 'patching' as const } : g))
        );
        setTimeout(() => {
          setGames((prev) =>
            prev.map((g) => (g.id === gameId ? { ...g, status: 'ready' as const } : g))
          );
          setDownloadProgress((prev) => {
            const next = { ...prev };
            delete next[gameId];
            return next;
          });
        }, 1500);
      });
      unlisten.push(unlistenComplete);

      const unlistenError = await listen<{ gameId: string; error: string }>('download:error', (event) => {
        const { gameId } = event.payload;
        setGames((prev) =>
          prev.map((g) =>
            g.id === gameId
              ? { ...g, status: 'not_installed' as const }
              : g
          )
        );
        setDownloadProgress((prev) => {
          const next = { ...prev };
          delete next[gameId];
          return next;
        });
      });
      unlisten.push(unlistenError);
    };

    setupListeners();

    return () => {
      unlisten.forEach((fn) => fn());
    };
  }, []);

  const selectGame = (id: string) => {
    setSelectedGameId(id);
  };

  const installGame = async (gameId: string): Promise<void> => {
    const manifest = await invoke<VersionManifest>('get_version_manifest', { gameId });
    setGames((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, status: 'downloading' as const } : g))
    );
    const installDir = (await getStoreValue<string>(STORE_KEYS.INSTALL_DIR)) ?? '';
    await invoke('start_download', { gameId, manifest, installDir });
  };

  const launchGame = async (gameId: string): Promise<void> => {
    const game = games.find((g) => g.id === gameId);
    if (!game) return;

    const executablePath = game.executablePath ?? '';
    setGames((prev) =>
      prev.map((g) => (g.id === gameId ? { ...g, status: 'launching' as const } : g))
    );
    try {
      await invoke('launch_game', { gameId, executablePath });
      setGames((prev) =>
        prev.map((g) => (g.id === gameId ? { ...g, status: 'ready' as const } : g))
      );
    } catch (err) {
      setGames((prev) =>
        prev.map((g) =>
          g.id === gameId ? { ...g, status: 'ready' as const } : g
        )
      );
    }
  };

  return (
    <GameContext.Provider
      value={{ games, selectedGameId, selectGame, installGame, launchGame, downloadProgress, pingValues }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGameContext(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext must be used within GameProvider');
  return ctx;
}
