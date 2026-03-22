import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGameManager } from '../hooks/useGameManager';
import { useI18nContext } from '../context/I18nContext';
import { usePing } from '../hooks/usePing';
import { Sidebar } from './launcher/Sidebar';
import { GameBanner } from './launcher/GameBanner';
import { ActionButton } from './launcher/ActionButton';
import { DownloadProgress } from './launcher/DownloadProgress';
import { NewsSection } from './launcher/NewsSection';
import { SettingsPanel } from './launcher/SettingsPanel';

export function LauncherScreen() {
  const { t } = useI18nContext();
  const { logout } = useAuth();
  const { games, selectedGameId, selectGame, installGame, launchGame, downloadProgress } = useGameManager();
  const [showSettings, setShowSettings] = useState(false);

  const selectedGame = games.find((g) => g.id === selectedGameId);
  const { pingMs } = usePing(selectedGame?.serverHost ?? '');
  const activeDownload = selectedGameId ? downloadProgress[selectedGameId] : undefined;

  return (
    <div className="flex h-full bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <Sidebar
        games={games}
        selectedGameId={selectedGameId}
        onSelectGame={selectGame}
        onSettings={() => setShowSettings(true)}
        onLogout={logout}
      />

      <main className="flex-1 flex flex-col overflow-y-auto p-6 gap-4">
        {selectedGame ? (
          <>
            <GameBanner game={selectedGame} pingMs={pingMs} />

            <div className="flex items-center gap-4">
              <ActionButton
                status={selectedGame.status}
                onPlay={() => launchGame(selectedGame.id)}
                onInstall={() => installGame(selectedGame.id)}
              />
            </div>

            {activeDownload && (
              <DownloadProgress progress={activeDownload} />
            )}

            <section>
              <h3 className="text-lg font-semibold text-white mb-3">{t.launcher.news}</h3>
              <NewsSection gameId={selectedGame.id} />
            </section>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            {t.launcher.title}
          </div>
        )}
      </main>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
}
