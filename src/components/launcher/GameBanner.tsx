import type { Game } from '../../types/game';
import { PingIndicator } from './PingIndicator';

interface GameBannerProps {
  game: Game;
  pingMs: number | null;
}

export function GameBanner({ game, pingMs }: GameBannerProps) {
  return (
    <div className="flex flex-col gap-3">
      <img
        src={game.bannerUrl}
        alt={game.name}
        className="w-full rounded-lg object-cover max-h-64"
      />
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">{game.name}</h2>
          <PingIndicator pingMs={pingMs} serverName={game.serverName} />
        </div>
        <span className="text-sm text-gray-400">{game.genre}</span>
        <p className="text-sm text-gray-300">{game.description}</p>
        <span className="text-xs text-gray-500">v{game.version}</span>
      </div>
    </div>
  );
}
