import { invoke } from '@tauri-apps/api/core';
import { Game, VersionManifest } from '../types/game';
import { compareSemver } from '../lib/utils';

export async function getVersionManifest(gameId: string): Promise<VersionManifest> {
  return invoke<VersionManifest>('get_version_manifest', { gameId });
}

export async function checkForUpdates(installedGames: Game[]): Promise<Game[]> {
  return Promise.all(
    installedGames.map(async (game) => {
      try {
        const manifest = await getVersionManifest(game.id);
        const hasUpdate = compareSemver(manifest.version, game.version) > 0;
        return {
          ...game,
          remoteVersion: manifest.version,
          status: hasUpdate ? ('patching' as const) : game.status,
        };
      } catch {
        return game;
      }
    })
  );
}
