import { formatSpeed } from '../../lib/utils';

interface DownloadProgressProps {
  progress: {
    gameId: string;
    bytesDownloaded: number;
    totalBytes: number;
    speedBps: number;
    percent: number;
  };
}

export function DownloadProgress({ progress }: DownloadProgressProps) {
  const percent = Math.min(100, Math.max(0, progress.percent));

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400">
        <span>{percent.toFixed(1)}%</span>
        <span>{formatSpeed(progress.speedBps)}</span>
      </div>
    </div>
  );
}
