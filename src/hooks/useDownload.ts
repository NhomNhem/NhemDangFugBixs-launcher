import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';

interface DownloadProgress {
  gameId: string;
  bytesDownloaded: number;
  totalBytes: number;
  speedBps: number;
  percent: number;
}

interface UseDownloadOptions {
  onProgress?: (progress: DownloadProgress) => void;
  onComplete?: (gameId: string) => void;
  onError?: (gameId: string, error: unknown) => void;
}

export function useDownload({ onProgress, onComplete, onError }: UseDownloadOptions = {}) {
  useEffect(() => {
    const unlisten: Array<() => void> = [];

    const setup = async () => {
      if (onProgress) {
        const u = await listen<DownloadProgress>('download:progress', (e) => onProgress(e.payload));
        unlisten.push(u);
      }
      if (onComplete) {
        const u = await listen<{ gameId: string }>('download:complete', (e) => onComplete(e.payload.gameId));
        unlisten.push(u);
      }
      if (onError) {
        const u = await listen<{ gameId: string; error: unknown }>('download:error', (e) =>
          onError(e.payload.gameId, e.payload.error)
        );
        unlisten.push(u);
      }
    };

    setup();
    return () => {
      unlisten.forEach((fn) => fn());
    };
  }, []);
}
