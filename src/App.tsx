import { useState, useEffect, useRef } from 'react';
import { X, Minus, Globe, LayoutGrid, Settings } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { exit } from '@tauri-apps/plugin-process';

import { useI18nContext } from './context/I18nContext';
import { useGames } from './hooks/useGames';
import type { GameData, NewsItem, StoreItem } from './data/games';
import { getStoreValue } from './lib/tauriStore';
import { STORE_KEYS } from './lib/constants';
import { USE_MOCK } from './services/apiService';

import { LoginScreen } from './components/launcher/LoginScreen';
import { OverviewTab } from './components/launcher/OverviewTab';
import { NewsTab } from './components/launcher/NewsTab';
import { NewsDetail } from './components/launcher/NewsDetail';
import { StoreTab } from './components/launcher/StoreTab';
import { BuyPanel } from './components/launcher/BuyPanel';
import { SysReqPanel } from './components/launcher/SysReqPanel';
import { PatchNotesPanel } from './components/launcher/PatchNotesPanel';
import { SettingsPanel } from './components/launcher/SettingsPanel';
import { CloseConfirmDialog, shouldSkipCloseDialog, executeSavedCloseAction } from './components/launcher/CloseConfirmDialog';

import './App.css';

const minimize = async () => { try { await getCurrentWindow().minimize(); } catch { /* no-op */ } };
const startDrag = async () => { try { await getCurrentWindow().startDragging(); } catch { /* no-op */ } };

export default function App() {
  const { language: lang, changeLanguage, t } = useI18nContext();
  const { games: rawGames, loading: gamesLoading } = useGames();
  const [GAMES, setGames] = useState<GameData[]>([]);
  useEffect(() => { if (rawGames.length > 0) setGames(rawGames); }, [rawGames]);

  // Auth
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(USE_MOCK); // mock skips check

  // Check persisted session on mount
  useEffect(() => {
    if (USE_MOCK) return;
    getStoreValue<string>(STORE_KEYS.ACCESS_TOKEN).then(token => {
      if (token) setIsLoggedIn(true);
    }).finally(() => setAuthChecked(true));
  }, []);

  // After login: fetch user library and update game states
  useEffect(() => {
    if (!isLoggedIn || USE_MOCK || GAMES.length === 0) return;
    import('./services/apiService').then(({ fetchUserLibrary }) => {
      fetchUserLibrary().then(library => {
        const ownedSlugs = new Set(library.map((g) => g.slug));
        setGames(prev => prev.map((g: GameData) => ({
          ...g,
          state: ownedSlugs.has(g.id) ? 'play' : g.state,
        })));
      }).catch(() => {/* non-critical */});
    });
  }, [isLoggedIn, GAMES.length]);

  // Language dropdown
  const [showLangMenu, setShowLangMenu] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showLangMenu) return;
    const handler = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showLangMenu]);



  // Active game
  const [activeGame, setActiveGame] = useState<GameData>({} as GameData);
  useEffect(() => {
    if (GAMES.length > 0 && !activeGame.id) setActiveGame(GAMES[0]);
  }, [GAMES, activeGame]);

  // Download state
  const [progress, setProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [gameKey, setGameKey] = useState(0);

  // Tab / navigation
  const [activeTab, setActiveTab] = useState<'overview' | 'news' | 'store'>('overview');
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [storeCategory, setStoreCategory] = useState('All');
  const [selectedStoreItem, setSelectedStoreItem] = useState<StoreItem | null>(null);

  // Close dialog
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const isDownloadingRef = useRef(isDownloading);
  useEffect(() => { isDownloadingRef.current = isDownloading; }, [isDownloading]);

  const handleCloseButton = () => {
    if (shouldSkipCloseDialog()) {
      executeSavedCloseAction(handleMinimizeToTray, handleQuit);
      return;
    }
    setShowCloseDialog(true);
  };
  const handleMinimizeToTray = async () => {
    setShowCloseDialog(false);
    try { await getCurrentWindow().hide(); } catch { /* no-op */ }
  };
  const handleQuit = async () => {
    setShowCloseDialog(false);
    if (isDownloading) {
      const confirmed = window.confirm('A download is in progress. Quitting will cancel it. Continue?');
      if (!confirmed) return;
    }
    await exit(0);
  };

  // Panels
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [showSysReq, setShowSysReq] = useState(false);
  const [showPatchNotes, setShowPatchNotes] = useState(false);
  const [showBuyPanel, setShowBuyPanel] = useState(false);
  const [buyType, setBuyType] = useState<'self' | 'gift' | 'key'>('self');

  // Tauri event listeners
  useEffect(() => {
    const unlisteners: (() => void)[] = [];

    listen<{ gameId: string; percent: number }>('download:progress', (e) => {
      if (e.payload.gameId === activeGame.id) {
        const pct = Math.round(e.payload.percent);
        setProgress(pct);
        invoke('update_tray_tooltip', { tooltip: `NhomToong Launcher — Downloading ${activeGame.name} ${pct}%` }).catch(() => {});
      }
    }).then(fn => unlisteners.push(fn));

    listen<{ gameId: string }>('download:complete', (e) => {
      if (e.payload.gameId === activeGame.id) {
        setIsDownloading(false);
        setIsFinished(true);
        setProgress(100);
        invoke('update_tray_tooltip', { tooltip: 'NhomToong Launcher' }).catch(() => {});
      }
    }).then(fn => unlisteners.push(fn));

    listen<unknown>('download:error', () => {
      setIsDownloading(false);
      invoke('update_tray_tooltip', { tooltip: 'NhomToong Launcher' }).catch(() => {});
    }).then(fn => unlisteners.push(fn));

    listen('tray-quit-requested', async () => {
      if (isDownloadingRef.current) {
        const confirmed = window.confirm('A download is in progress. Quitting will cancel it. Continue?');
        if (!confirmed) return;
      }
      await exit(0);
    }).then(fn => unlisteners.push(fn));

    return () => unlisteners.forEach(fn => fn());
  }, [activeGame.id, activeGame.name, isDownloading]);

  const switchGame = (game: GameData) => {
    setActiveGame(game);
    setIsFinished(false);
    setProgress(0);
    setIsDownloading(false);
    setIsRunning(false);
    setGameKey(k => k + 1);
    setSelectedNews(null);
    setSlideReset(s => s + 1);
    setStoreCategory('All');
    setSelectedStoreItem(null);
  };

  // Dummy counter to signal NewsTab to reset slide
  const [slideReset, setSlideReset] = useState(0);

  const handleAction = async () => {
    if (activeGame.state === 'buy') { setShowBuyPanel(true); return; }
    if (isFinished || activeGame.state === 'play') {
      setIsRunning(true);
      try { await invoke('launch_game', { gameId: activeGame.id, executablePath: '' }); } catch { /* dev no-op */ }
      setTimeout(() => setIsRunning(false), 8000);
    } else {
      setIsDownloading(true);
      setProgress(0);
      let p = 0;
      const interval = setInterval(() => {
        p += Math.random() * 4 + 1;
        if (p >= 100) {
          clearInterval(interval);
          setProgress(100);
          setIsDownloading(false);
          setIsFinished(true);
        } else {
          setProgress(Math.round(p));
        }
      }, 120);
    }
  };

  const handleNavigateToPatchNotes = (news: NewsItem) => {
    setActiveTab('news');
    setSelectedNews(news);
  };

  // Loading guard
  if (gamesLoading || !activeGame.id || !authChecked) {
    return (
      <div className="app-root" style={{ width: '100vw', height: '100vh', background: '#060608', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '32px', height: '32px', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      </div>
    );
  }

  // Login view
  if (!isLoggedIn) {
    return (
      <div className="app-root" style={{ width: '100vw', height: '100vh' }}>
        <LoginScreen
          banner={activeGame.banner}
          onLogin={() => setIsLoggedIn(true)}
          onMinimize={minimize}
          onClose={handleCloseButton}
          onStartDrag={startDrag}
        />
        {showCloseDialog && (
          <CloseConfirmDialog
            onMinimizeToTray={handleMinimizeToTray}
            onQuit={handleQuit}
            onCancel={() => setShowCloseDialog(false)}
          />
        )}
      </div>
    );
  }

  // Dashboard view
  return (
    <div className="app-root text-white select-none" style={{ width: '100vw', height: '100vh', display: 'flex', overflow: 'hidden', background: '#0a0a0c' }}>

      {/* Sidebar */}
      <nav className="dash-sidebar" style={{ width: '72px', minWidth: '72px', background: '#111114', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', zIndex: 50, position: 'relative' }}>
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60px', zIndex: 0 }} />
        <div className="dash-sidebar-logo w-11 h-11 bg-white rounded-2xl flex items-center justify-center cursor-pointer active:scale-90 transition-transform" style={{ marginBottom: '24px' }}>
          <span className="text-black font-black text-lg">NT</span>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center' }}>
          {GAMES.map((game, idx) => (
            <div key={game.id} onClick={() => switchGame(game)} className={`dash-sidebar-item-${idx}`}
              style={{ position: 'relative', width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'visible', flexShrink: 0 }}
            >
              {/* Active indicator — left bar */}
              {activeGame.id === game.id && (
                <div style={{ position: 'absolute', left: '-12px', top: '50%', transform: 'translateY(-50%)', width: '3px', height: '24px', borderRadius: '2px', background: 'white' }} />
              )}
              {/* Icon */}
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px', overflow: 'hidden',
                opacity: activeGame.id === game.id ? 1 : 0.4,
                transform: activeGame.id === game.id ? 'scale(1.08)' : 'scale(1)',
                transition: 'opacity 0.2s, transform 0.2s, box-shadow 0.2s',
                boxShadow: activeGame.id === game.id ? '0 0 0 2px white, 0 6px 20px rgba(0,0,0,0.5)' : 'none',
              }}
                onMouseEnter={e => { if (activeGame.id !== game.id) { e.currentTarget.style.opacity = '0.75'; e.currentTarget.style.transform = 'scale(1.05)'; }}}
                onMouseLeave={e => { if (activeGame.id !== game.id) { e.currentTarget.style.opacity = '0.4'; e.currentTarget.style.transform = 'scale(1)'; }}}
              >
                {game.icon
                  ? <img src={game.icon} alt={game.name} style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
                  : <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LayoutGrid size={20} style={{ color: 'white' }} /></div>
                }
              </div>
            </div>
          ))}
        </div>

        <div className="dash-sidebar-bottom" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
          <div onClick={() => setShowSettings(true)}
            style={{ width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; }}
          >
            <Settings size={18} />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Background Banner */}
        <div className="absolute inset-0" style={{ zIndex: 0 }}>
          <img src={activeGame.banner} className="dash-banner w-full h-full object-cover transition-all duration-700" alt="" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, #0a0a0c 30%, rgba(10,10,12,0.5) 60%, transparent)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #0a0a0c 15%, transparent 50%)' }} />
        </div>

        {/* Header */}
        <header className="dash-header" style={{ position: 'relative', zIndex: 30, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div onMouseDown={startDrag} className="drag-zone absolute inset-0" style={{ zIndex: 0 }} />

          {/* Nav tabs */}
          <div className="relative flex gap-6" style={{ zIndex: 10 }}>
            {([
              { id: 'overview' as const, label: t('tabOverview') },
              { id: 'news' as const,     label: t('tabNews') },
              { id: 'store' as const,    label: t('tabStore') },
            ]).map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <span key={id} onClick={() => { setActiveTab(id); setSelectedNews(null); setSelectedStoreItem(null); }}
                  style={{ cursor: 'pointer', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: isActive ? 'white' : 'rgba(255,255,255,0.4)', borderBottom: isActive ? '2px solid white' : '2px solid transparent', paddingBottom: '4px', transition: 'color 0.15s, border-color 0.15s' }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
                >
                  {label}
                </span>
              );
            })}
          </div>

          {/* Right controls */}
          <div className="relative flex items-center gap-3" style={{ zIndex: 10 }}>
            <div className="relative" ref={langMenuRef}>
              <button onClick={() => setShowLangMenu(!showLangMenu)} className="flex items-center gap-1.5 transition-colors" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '5px 10px', borderRadius: '4px' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              >
                <Globe size={13} style={{ color: 'rgba(255,255,255,0.6)' }} />
                <span className="text-[10px] font-bold uppercase">{lang}</span>
              </button>
              {showLangMenu && (
                <div className="absolute top-full right-0 mt-1" style={{ width: '130px', background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', overflow: 'hidden', zIndex: 200, boxShadow: '0 8px 24px rgba(0,0,0,0.5)', animation: 'popupIn 0.15s cubic-bezier(0.16,1,0.3,1) both' }}>
                  {([
                    { id: 'vi' as const, label: 'Vietnamese' },
                    { id: 'en' as const, label: 'English' },
                  ]).map(opt => (
                    <button key={opt.id} onClick={() => { changeLanguage(opt.id); setShowLangMenu(false); }}
                      style={{ width: '100%', textAlign: 'left', padding: '9px 14px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: lang === opt.id ? 'rgba(255,255,255,0.1)' : 'transparent', color: lang === opt.id ? 'white' : 'rgba(255,255,255,0.55)', transition: 'background 0.12s, color 0.12s', display: 'block' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = lang === opt.id ? 'rgba(255,255,255,0.1)' : 'transparent'; e.currentTarget.style.color = lang === opt.id ? 'white' : 'rgba(255,255,255,0.55)'; }}
                    >{opt.label}</button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)' }} />
            <button onClick={minimize} className="flex items-center justify-center hover:bg-white/10 transition-colors" style={{ width: '32px', height: '32px', borderRadius: '4px' }}>
              <Minus size={18} />
            </button>
            <button onClick={handleCloseButton} className="flex items-center justify-center hover:bg-red-600 transition-colors" style={{ width: '32px', height: '32px', borderRadius: '4px' }}>
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Tab content */}
        {activeTab === 'overview' && (
          <OverviewTab
            game={activeGame}
            gameKey={gameKey}
            isDownloading={isDownloading}
            isFinished={isFinished}
            isRunning={isRunning}
            progress={progress}
            onAction={handleAction}
            onShowSysReq={() => setShowSysReq(true)}
            onShowPatchNotes={() => setShowPatchNotes(true)}
            onNavigateToPatchNotes={handleNavigateToPatchNotes}
          />
        )}

        {activeTab === 'news' && !selectedNews && (
          <NewsTab
            news={activeGame.news}
            gameId={activeGame.id + slideReset}
            onSelectNews={setSelectedNews}
          />
        )}

        {activeTab === 'news' && selectedNews && (
          <NewsDetail
            news={selectedNews}
            accent={activeGame.accent}
            onBack={() => setSelectedNews(null)}
          />
        )}

        {activeTab === 'store' && (
          <StoreTab
            game={activeGame}
            storeCategory={storeCategory}
            selectedItem={selectedStoreItem}
            onCategoryChange={setStoreCategory}
            onSelectItem={setSelectedStoreItem}
            onCloseDetail={() => setSelectedStoreItem(null)}
          />
        )}

        {/* Panels */}
        {showBuyPanel && (
          <BuyPanel
            game={activeGame}
            buyType={buyType}
            onBuyTypeChange={setBuyType}
            onClose={() => setShowBuyPanel(false)}
          />
        )}

        {showSysReq && (
          <SysReqPanel
            game={activeGame}
            onClose={() => setShowSysReq(false)}
          />
        )}

        {showPatchNotes && (
          <PatchNotesPanel
            game={activeGame}
            onClose={() => setShowPatchNotes(false)}
          />
        )}

        {showSettings && (
          <SettingsPanel
            games={GAMES}
            settingsTab={settingsTab}
            onTabChange={setSettingsTab}
            onClose={() => setShowSettings(false)}
            onSignOut={() => { setShowSettings(false); setIsLoggedIn(false); }}
          />
        )}
      </main>

      {showCloseDialog && (
        <CloseConfirmDialog
          onMinimizeToTray={handleMinimizeToTray}
          onQuit={handleQuit}
          onCancel={() => setShowCloseDialog(false)}
        />
      )}
    </div>
  );
}
