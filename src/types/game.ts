// types/game.ts
export type GameStatus =
  | 'not_installed'
  | 'ready'
  | 'downloading'
  | 'patching'
  | 'launching';

export interface Game {
  id: string;
  name: string;
  version: string;           // local installed version, e.g. "1.2.3"
  remoteVersion?: string;    // from version manifest
  bannerUrl: string;
  iconUrl: string;
  description: string;
  genre: string;
  accentColor: string;       // hex, e.g. "#7c3aed"
  serverName: string;
  serverHost: string;        // for ping
  executablePath?: string;   // path after install
  installDir?: string;
  status: GameStatus;
}

export interface VersionManifest {
  gameId: string;
  version: string;
  files: ManifestFile[];
  totalSize: number;
}

export interface ManifestFile {
  path: string;
  url: string;
  checksum: string;          // SHA-256
  size: number;
}
