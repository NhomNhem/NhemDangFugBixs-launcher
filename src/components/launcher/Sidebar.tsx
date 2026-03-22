import { useI18nContext } from '../../context/I18nContext';
import { compareSemver } from '../../lib/utils';
import type { Game } from '../../types/game';

interface SidebarProps {
  games: Game[];
  selectedGameId: string | null;
  onSelectGame: (id: string) => void;
  onSettings: () => void;
  onLogout: () => void;
}

export function Sidebar({ games, selectedGameId, onSelectGame, onSettings, onLogout }: SidebarProps) {
  const { t } = useI18nContext();

  return (
    <aside className="flex flex-col h-full w-56 bg-gray-900 border-r border-gray-700">
      <div className="flex-1 overflow-y-auto py-2">
        {games.map((game) => {
          const isSelected = game.id === selectedGameId;
          const hasUpdate =
            !!game.remoteVersion && compareSemver(game.remoteVersion, game.version) > 0;

          return (
            <button
              key={game.id}
              onClick={() => onSelectGame(game.id)}
              className="flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors relative"
              style={isSelected ? { borderLeft: `3px solid ${game.accentColor}` } : { borderLeft: '3px solid transparent' }}
            >
              <img
                src={game.iconUrl}
                alt={game.name}
                className="w-8 h-8 rounded object-cover flex-shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-white truncate">{game.name}</span>
                {hasUpdate && (
                  <span className="text-xs text-yellow-400">{t('updateAvailable')}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-gray-700 p-2 flex flex-col gap-1">
        <button
          onClick={onSettings}
          className="w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded transition-colors text-left"
        >
          {t('sidebarSettings')}
        </button>
        <button
          onClick={onLogout}
          className="w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded transition-colors text-left"
        >
          {t('sidebarLogout')}
        </button>
      </div>
    </aside>
  );
}
