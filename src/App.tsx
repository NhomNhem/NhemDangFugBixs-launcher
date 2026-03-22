import { useState, useEffect } from 'react';
import type React from 'react';
import { X, Minus, Download, Play, ShieldCheck, Globe, User, Lock, LayoutGrid, Settings, Monitor, Info, HardDrive, Gamepad2, Trash2, ShoppingCart, FileText, Eye, EyeOff } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { GAMES } from './data/games';
import { StatusButton } from './components/launcher/StatusButton';
import './App.css';

const minimize = async () => {
  try { await getCurrentWindow().minimize(); } catch (e) { console.error(e); }
};

const closeApp = async () => {
  try { await getCurrentWindow().close(); } catch (e) { console.error(e); }
};

const startDrag = async () => {
  try { await getCurrentWindow().startDragging(); } catch (e) { console.error(e); }
};

const TRANSLATIONS = {
  vi: {
    loginTitle: "Đăng Nhập",
    username: "Tên đăng nhập",
    password: "Mật khẩu",
    rememberMe: "Ghi nhớ tôi",
    forgotPass: "Quên mật khẩu?",
    btnLogin: "Đăng Nhập",
    noAccount: "Chưa có tài khoản? Đăng ký ngay",
    statusDownloading: "Đang tải",
    btnInstall: "Cài đặt ngay",
    btnPlay: "Chơi Ngay",
    server: "Máy chủ",
    ping: "Độ trễ",
    gameGenre: "Sinh tồn / Hành động",
    requirements: "Cấu hình yêu cầu",
    patchNotes: "Bản cập nhật",
    online: "Trực tuyến",
    loggingIn: "Đang đăng nhập...",
    loginError: "Sai tên đăng nhập hoặc mật khẩu",
    btnBuy: "Mua Ngay",
    minReq: "Cấu hình tối thiểu",
    recReq: "Cấu hình đề nghị",
  },
  en: {
    loginTitle: "Sign In",
    username: "Username",
    password: "Password",
    rememberMe: "Stay signed in",
    forgotPass: "Forgot password?",
    btnLogin: "Sign In",
    noAccount: "Don't have an account? Sign up",
    statusDownloading: "Downloading",
    btnInstall: "Install Now",
    btnPlay: "Play Now",
    server: "Server",
    ping: "Ping",
    gameGenre: "Survival / Action",
    requirements: "System Requirements",
    patchNotes: "Patch Notes",
    online: "Online",
    loggingIn: "Signing in...",
    loginError: "Invalid username or password",
    btnBuy: "Buy Now",
    minReq: "Minimum",
    recReq: "Recommended",
  }
};

// ── Settings helpers ──
function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '12px' }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

function SettingsRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: desc ? '2px' : 0 }}>{label}</div>
        {desc && <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{desc}</div>}
      </div>
      <div style={{ flexShrink: 0, marginLeft: '16px' }}>{children}</div>
    </div>
  );
}

function SettingsToggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div onClick={() => setOn(v => !v)} style={{ width: '40px', height: '22px', borderRadius: '11px', background: on ? 'white' : 'rgba(255,255,255,0.12)', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '3px', left: on ? '21px' : '3px', width: '16px', height: '16px', borderRadius: '50%', background: on ? 'black' : 'rgba(255,255,255,0.4)', transition: 'left 0.2s, background 0.2s' }} />
    </div>
  );
}


export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [lang, setLang] = useState<'vi' | 'en'>('en');
  const [activeGame, setActiveGame] = useState(GAMES[0]);
  const [progress, setProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'news' | 'store'>('overview');
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideHovered, setSlideHovered] = useState(false);
  const [storeCategory, setStoreCategory] = useState('All');
  const [selectedNews, setSelectedNews] = useState<typeof GAMES[0]['news'][0] | null>(null);
  const [selectedStoreItem, setSelectedStoreItem] = useState<typeof GAMES[0]['storeItems'][0] | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [showSysReq, setShowSysReq] = useState(false);
  const [showPatchNotes, setShowPatchNotes] = useState(false);
  const [showBuyPanel, setShowBuyPanel] = useState(false);
  const [buyType, setBuyType] = useState<'self' | 'gift' | 'key'>('self');

  const featuredNews = activeGame.news.filter(n => n.featured || n.id <= 4);
  const safeSlideIndex = Math.min(slideIndex, Math.max(0, featuredNews.length - 1));
  useEffect(() => {
    if (activeTab !== 'news') return;
    const t = setInterval(() => setSlideIndex(i => (i + 1) % featuredNews.length), 4000);
    return () => clearInterval(t);
  }, [activeTab, featuredNews.length, activeGame.id]);

  const t = (key: keyof typeof TRANSLATIONS['vi']) => TRANSLATIONS[lang][key];

  useEffect(() => {
    const unlisteners: (() => void)[] = [];
    listen<{ gameId: string; percent: number }>('download:progress', (e) => {
      if (e.payload.gameId === activeGame.id) setProgress(Math.round(e.payload.percent));
    }).then(fn => unlisteners.push(fn));
    listen<{ gameId: string }>('download:complete', (e) => {
      if (e.payload.gameId === activeGame.id) { setIsDownloading(false); setIsFinished(true); setProgress(100); }
    }).then(fn => unlisteners.push(fn));
    listen<unknown>('download:error', () => setIsDownloading(false)).then(fn => unlisteners.push(fn));
    return () => unlisteners.forEach(fn => fn());
  }, [activeGame.id]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) return;
    setIsLoggingIn(true);
    setLoginError('');
    if (username === 'admin' && password === 'admin') {
      setIsLoggedIn(true);
      setIsLoggingIn(false);
      return;
    }
    try {
      await invoke('auth_login', { username, password });
      setIsLoggedIn(true);
    } catch {
      setLoginError(t('loginError'));
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAction = async () => {
    if (activeGame.state === 'buy') {
      setShowBuyPanel(true);
      return;
    }
    if (isFinished || activeGame.state === 'play') {
      // Simulate launching
      setIsRunning(true);
      try { await invoke('launch_game', { gameId: activeGame.id, executablePath: '' }); } catch { /* no-op in dev */ }
      // Simulate game closing after 8s
      setTimeout(() => setIsRunning(false), 8000);
    } else {
      // Simulate download progress locally
      setIsDownloading(true);
      setProgress(0);
      let p = 0;
      const interval = setInterval(() => {
        p += Math.random() * 4 + 1; // 1–5% per tick
        if (p >= 100) {
          p = 100;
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

  // --- LOGIN VIEW ---
  if (!isLoggedIn) {
    return (
      <div style={{ width: '100vw', height: '100vh', background: '#060608', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>

        {/* Drag zones — onMouseDown triggers native window drag */}
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40px', zIndex: 5 }} />
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '25%', zIndex: 5 }} />
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '25%', zIndex: 5 }} />
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '25%', zIndex: 5 }} />

        {/* Ken Burns background */}
        <div className="login-overlay drag-zone" onMouseDown={startDrag} style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <img
            src={activeGame.banner}
            className="login-bg"
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25, transformOrigin: 'center center' }}
            alt=""
          />
          {/* Vignette layers */}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 30%, rgba(6,6,8,0.7) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #060608 0%, transparent 50%, rgba(6,6,8,0.6) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(6,6,8,0.4) 0%, transparent 40%, rgba(6,6,8,0.4) 100%)' }} />
        </div>

        {/* Ambient glow behind card */}
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)', zIndex: 1, pointerEvents: 'none' }} />

        {/* Window Controls */}
        <div style={{ position: 'absolute', top: 0, right: 0, zIndex: 9999, display: 'flex' }}>
          <button onClick={minimize}
            style={{ width: '46px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
          ><Minus size={15} /></button>
          <button onClick={closeApp}
            style={{ width: '46px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
          ><X size={15} /></button>
        </div>

        {/* Login Card */}
        <div className="login-card" style={{ position: 'relative', zIndex: 10, width: '360px', padding: '40px 36px', borderRadius: '16px', background: 'rgba(12,12,16,0.92)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset' }}>

          {/* Logo */}
          <div className="login-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
            <div style={{ width: '60px', height: '60px', background: 'white', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
              <span style={{ color: 'black', fontWeight: 900, fontSize: '22px', letterSpacing: '-0.02em' }}>NT</span>
            </div>
            <h2 className="login-title" style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.9)' }}>
              {t('loginTitle')}
            </h2>
          </div>

          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="login-field-1 login-input-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', padding: '11px 14px' }}>
              <User size={14} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder={t('username')}
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500 }}
              />
            </div>

            <div className="login-field-2 login-input-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', padding: '11px 14px' }}>
              <Lock size={14} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t('password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: showPassword ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)', transition: 'color 0.15s', flexShrink: 0 }}
                onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                onMouseLeave={e => (e.currentTarget.style.color = showPassword ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)')}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {loginError && (
              <p style={{ color: '#f87171', fontSize: '11px', fontWeight: 600, textAlign: 'center', padding: '2px 0' }}>{loginError}</p>
            )}

            {/* Options row */}
            <div className="login-options" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer' }}>
                <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} style={{ accentColor: '#ef4444', width: '13px', height: '13px' }} />
                {t('rememberMe')}
              </label>
              <span style={{ cursor: 'pointer', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
              >{t('forgotPass')}</span>
            </div>

            {/* Sign in button */}
            <button
              className="login-btn login-btn-main"
              onClick={handleLogin}
              disabled={isLoggingIn}
              style={{ width: '100%', background: 'white', color: 'black', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', cursor: isLoggingIn ? 'wait' : 'pointer', opacity: isLoggingIn ? 0.6 : 1, marginTop: '6px' }}
            >
              {isLoggingIn ? t('loggingIn') : t('btnLogin')}
            </button>
          </div>

          {/* Footer link */}
          <p className="login-footer" style={{ textAlign: 'center', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.18)', marginTop: '22px', cursor: 'pointer', transition: 'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.18)')}
          >
            {t('noAccount')}
          </p>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW ---
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', overflow: 'hidden' }} className="bg-[#0a0a0c] text-white select-none">
      {/* Sidebar */}
      <nav className="dash-sidebar" style={{ width: '72px', minWidth: '72px', background: '#111114', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', zIndex: 50, position: 'relative' }}>
        {/* Drag strip on sidebar top */}
        <div onMouseDown={startDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60px', zIndex: 0 }} />
        {/* Logo */}
        <div className="dash-sidebar-logo w-11 h-11 bg-white rounded-2xl flex items-center justify-center cursor-pointer active:scale-90 transition-transform" style={{ marginBottom: '24px' }}>
          <span className="text-black font-black text-lg">NT</span>
        </div>

        {/* Game icons */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center' }}>
          {GAMES.map((game, idx) => (
            <div
              key={game.id}
              onClick={() => { setActiveGame(game); setIsFinished(false); setProgress(0); setIsDownloading(false); setIsRunning(false); setGameKey(k => k + 1); setSelectedNews(null); setSlideIndex(0); setStoreCategory('All'); setSelectedStoreItem(null); }}
              className={`dash-sidebar-item-${idx}`}
              style={{
                width: '44px', height: '44px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                background: activeGame.id === game.id ? 'white' : 'rgba(255,255,255,0.06)',
                opacity: activeGame.id === game.id ? 1 : 0.5,
                transform: activeGame.id === game.id ? 'scale(1.1)' : 'scale(1)',
                transition: 'background 0.2s, opacity 0.2s, transform 0.2s, box-shadow 0.2s',
                boxShadow: activeGame.id === game.id ? '0 4px 16px rgba(255,255,255,0.15)' : 'none',
              }}
              onMouseEnter={e => {
                if (activeGame.id !== game.id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                  e.currentTarget.style.opacity = '0.8';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }
              }}
              onMouseLeave={e => {
                if (activeGame.id !== game.id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.opacity = '0.5';
                  e.currentTarget.style.transform = 'scale(1)';
                }
              }}
            >
              <LayoutGrid size={20} style={{ color: activeGame.id === game.id ? 'black' : 'white', pointerEvents: 'none' }} />
            </div>
          ))}
        </div>

        {/* Bottom icons */}
        <div className="dash-sidebar-bottom" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
          <div
            onClick={() => setShowSettings(true)}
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

        {/* Top Header */}
        <header className="dash-header" style={{ position: 'relative', zIndex: 20, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div onMouseDown={startDrag} className="drag-zone absolute inset-0" style={{ zIndex: 0 }} />

          {/* Nav tabs */}
          <div className="relative flex gap-6" style={{ zIndex: 10 }}>
            {(['overview', 'news', 'store'] as const).map((tab) => {
              const label = tab.charAt(0).toUpperCase() + tab.slice(1);
              const isActive = activeTab === tab;
              return (
                <span
                  key={tab}
                  onClick={() => { setActiveTab(tab); setSelectedNews(null); setSelectedStoreItem(null); }}
                  style={{
                    cursor: 'pointer',
                    fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em',
                    color: isActive ? 'white' : 'rgba(255,255,255,0.4)',
                    borderBottom: isActive ? '2px solid white' : '2px solid transparent',
                    paddingBottom: '4px',
                    transition: 'color 0.15s, border-color 0.15s',
                  }}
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
            {/* Lang switcher */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-1.5 transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '5px 10px', borderRadius: '4px' }}
              >
                <Globe size={13} style={{ color: 'rgba(255,255,255,0.6)' }} />
                <span className="text-[10px] font-bold uppercase">{lang}</span>
              </button>
              {showLangMenu && (
                <div className="absolute top-full right-0 mt-1 overflow-hidden" style={{ width: '120px', background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                  <button onClick={() => { setLang('vi'); setShowLangMenu(false); }} className="w-full text-left hover:bg-white/10 transition-colors" style={{ padding: '8px 12px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Vietnamese</button>
                  <button onClick={() => { setLang('en'); setShowLangMenu(false); }} className="w-full text-left hover:bg-white/10 transition-colors" style={{ padding: '8px 12px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}>English</button>
                </div>
              )}
            </div>
            <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)' }} />
            <button onClick={minimize} className="flex items-center justify-center hover:bg-white/10 transition-colors" style={{ width: '32px', height: '32px', borderRadius: '4px' }}>
              <Minus size={18} />
            </button>
            <button onClick={closeApp} className="flex items-center justify-center hover:bg-red-600 transition-colors" style={{ width: '32px', height: '32px', borderRadius: '4px' }}>
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        {activeTab === 'overview' && (
        <div key={gameKey} style={{ position: 'relative', zIndex: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 56px', maxWidth: '600px' }}>
          <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.5)' }}>
            <ShieldCheck size={12} style={{ color: activeGame.accent }} />
            <span>NhomToong Certified</span>
          </div>

          <h1 className="dash-title" style={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', fontSize: 'clamp(40px, 6vw, 68px)', lineHeight: 0.95, letterSpacing: '-0.04em', marginBottom: '14px', wordBreak: 'break-word' }}>
            {activeGame.name}
          </h1>

          <div className="dash-tags" style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {[t('gameGenre'), `v${activeGame.version}`].map(tag => (
              <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', padding: '3px 10px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                {tag}
              </span>
            ))}
          </div>

          <p className="dash-desc" style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.65, marginBottom: '32px', maxWidth: '480px' }}>{activeGame.desc}</p>

          {/* Action buttons */}
          <div className="dash-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={handleAction}
              disabled={isDownloading || isRunning}
              style={{
                position: 'relative',
                height: '60px',
                padding: '0 40px',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 900,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                background: isRunning
                  ? 'rgba(255,255,255,0.06)'
                  : activeGame.state === 'buy'
                    ? `linear-gradient(135deg, ${activeGame.accent}, ${activeGame.accent}cc)`
                    : isFinished || activeGame.state === 'play' ? '#dc2626' : 'white',
                color: isRunning ? 'rgba(255,255,255,0.5)' : activeGame.state === 'buy' ? 'white' : isFinished || activeGame.state === 'play' ? 'white' : 'black',
                border: isRunning ? '1px solid rgba(255,255,255,0.1)' : 'none',
                cursor: isDownloading || isRunning ? 'default' : 'pointer',
                overflow: 'hidden',
                transition: 'transform 0.15s, box-shadow 0.15s',
                boxShadow: isRunning
                  ? 'none'
                  : activeGame.state === 'buy'
                    ? `0 8px 24px ${activeGame.accent}55`
                    : isFinished || activeGame.state === 'play' ? '0 8px 24px rgba(220,38,38,0.35)' : '0 8px 24px rgba(0,0,0,0.3)',
                minWidth: '180px',
              }}
              onMouseEnter={e => { if (!isDownloading && !isRunning) { e.currentTarget.style.transform = 'translateY(-2px)'; }}}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              {/* Download progress fill */}
              {isDownloading && (
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(220,38,38,0.3), rgba(220,38,38,0.1))', width: `${progress}%`, transition: 'width 0.3s ease', zIndex: 0 }} />
              )}
              {/* Shimmer on idle install */}
              {!isDownloading && activeGame.state === 'install' && !isFinished && (
                <div className="btn-shimmer" style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
              )}
              <span style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '10px' }}>
                {isRunning
                  ? <>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e', animation: 'pulse 1.5s ease-in-out infinite', flexShrink: 0 }} />
                      <span>Running...</span>
                    </>
                  : activeGame.state === 'buy'
                    ? <><ShoppingCart size={20} /><span>{t('btnBuy')} · {(activeGame.price / 1000).toFixed(0)}K ₫</span></>
                    : isFinished || activeGame.state === 'play'
                    ? <><Play fill="currentColor" size={20} /><span>{t('btnPlay')}</span></>
                    : isDownloading
                      ? <>
                          <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.2)', borderTopColor: 'black', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                          <span>{t('statusDownloading')} {progress}%</span>
                        </>
                      : <><Download size={20} /><span>{t('btnInstall')}</span></>
                }
              </span>
            </button>

            <StatusButton status={activeGame.serverStatus} />
          </div>

          <div className="dash-links" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'color 0.15s' }}
              onClick={() => setShowSysReq(true)}
              onMouseEnter={e => (e.currentTarget.style.color = 'white')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
            >
              <Monitor size={12} /><span>{t('requirements')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'color 0.15s' }}
              onClick={() => {
                // Build a synthetic news article from patch notes and navigate to it
                const latest = activeGame.patchNotes[0];
                const body = activeGame.patchNotes.map(p =>
                  `v${p.version} — ${p.date}\n${p.changes.map(c => `• ${c}`).join('\n')}`
                ).join('\n\n');
                const syntheticNews = {
                  id: -1,
                  tag: 'Patch Notes',
                  tagColor: activeGame.accent,
                  title: `Patch Notes — v${latest.version}`,
                  excerpt: latest.changes[0],
                  date: latest.date,
                  image: activeGame.banner,
                  featured: false,
                  body,
                };
                setActiveTab('news');
                setSelectedNews(syntheticNews as typeof GAMES[0]['news'][0]);
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'white')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
            >
              <FileText size={12} /><span>{t('patchNotes')}</span>
            </div>
          </div>
        </div>
        )}

        {/* News Tab */}
        {activeTab === 'news' && !selectedNews && (
        <div key="news" style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px' }}>
          {/* Section header */}
          <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.4)' }}>
              Latest News
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['All', 'Update', 'Event', 'Dev Blog'].map((f, i) => (
                <span key={f} style={{
                  padding: '3px 10px', borderRadius: '4px', fontSize: '9px', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer',
                  background: i === 0 ? 'white' : 'rgba(255,255,255,0.06)',
                  color: i === 0 ? 'black' : 'rgba(255,255,255,0.5)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  transition: 'background 0.15s, color 0.15s',
                }}
                  onMouseEnter={e => { if (i !== 0) { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}}
                  onMouseLeave={e => { if (i !== 0) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}}
                >{f}</span>
              ))}
            </div>
          </div>

          {/* Slideshow */}
          {(() => {
            return (
              <div className="dash-title" style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', height: '220px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
                onMouseEnter={() => setSlideHovered(true)}
                onMouseLeave={() => setSlideHovered(false)}
                onClick={() => setSelectedNews(featuredNews[safeSlideIndex])}
              >
                {featuredNews.map((item, idx) => (
                  <div key={item.id} style={{ position: 'absolute', inset: 0, opacity: idx === safeSlideIndex ? 1 : 0, transition: 'opacity 0.6s ease', pointerEvents: idx === safeSlideIndex ? 'auto' : 'none' }}>
                    <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(6,6,8,0.95) 0%, rgba(6,6,8,0.4) 50%, transparent 100%)' }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 24px' }}>
                      <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '3px', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', background: item.tagColor, color: 'white', marginBottom: '8px' }}>{item.tag}</span>
                      <h2 style={{ fontSize: '18px', fontWeight: 900, lineHeight: 1.2, marginBottom: '6px', letterSpacing: '-0.02em' }}>{item.title}</h2>
                      <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, marginBottom: '8px', maxWidth: '600px' }}>{item.excerpt}</p>
                      <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.date}</span>
                    </div>
                  </div>
                ))}
                {[{ dir: -1, side: 'left' }, { dir: 1, side: 'right' }].map(({ dir, side }) => (
                  <button key={side} onClick={e => { e.stopPropagation(); setSlideIndex(i => (i + dir + featuredNews.length) % featuredNews.length); }}
                    style={{
                      position: 'absolute', top: '50%', [side]: '12px', transform: `translateY(-50%) ${slideHovered ? 'translateX(0)' : dir === -1 ? 'translateX(-8px)' : 'translateX(8px)'}`,
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)',
                      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', zIndex: 10, fontSize: '16px', lineHeight: 1,
                      opacity: slideHovered ? 1 : 0,
                      transition: 'opacity 0.2s ease, transform 0.2s ease, background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.5)')}
                  >{dir === -1 ? '‹' : '›'}</button>
                ))}
                <div style={{ position: 'absolute', bottom: '12px', right: '16px', display: 'flex', gap: '6px', zIndex: 10 }}>
                  {featuredNews.map((_, idx) => (
                    <div key={idx} onClick={e => { e.stopPropagation(); setSlideIndex(idx); }} style={{ width: idx === safeSlideIndex ? '20px' : '6px', height: '6px', borderRadius: '3px', background: idx === safeSlideIndex ? 'white' : 'rgba(255,255,255,0.3)', cursor: 'pointer', transition: 'width 0.3s ease, background 0.3s ease' }} />
                  ))}
                </div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 10 }}>
                  <div key={safeSlideIndex} style={{ height: '100%', background: 'white', animation: 'slideProgress 4s linear forwards' }} />
                </div>
              </div>
            );
          })()}

          {/* Small cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {activeGame.news.filter(n => !n.featured).map((item, idx) => (
              <div key={item.id} className="dash-tags"
                onClick={() => setSelectedNews(item)}
                style={{
                  borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                  transition: 'border-color 0.2s, background 0.2s, transform 0.2s',
                  animationDelay: `${0.1 + idx * 0.07}s`,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ height: '100px', overflow: 'hidden' }}>
                  <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.06)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                </div>
                <div style={{ padding: '12px' }}>
                  <span style={{ display: 'inline-block', padding: '2px 6px', borderRadius: '3px', fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', background: item.tagColor, color: 'white', marginBottom: '6px' }}>{item.tag}</span>
                  <p style={{ fontSize: '12px', fontWeight: 700, lineHeight: 1.35, marginBottom: '6px', color: 'rgba(255,255,255,0.9)' }}>{item.title}</p>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* News Detail View */}
        {activeTab === 'news' && selectedNews && (
        <div key={`news-detail-${selectedNews.id}`} style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px', animation: 'dashSlideUp 0.35s cubic-bezier(0.16,1,0.3,1) both' }}>
          {/* Back button */}
          <div style={{ marginBottom: '20px' }}>
            <button onClick={() => setSelectedNews(null)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px', padding: '6px 14px', color: 'rgba(255,255,255,0.7)',
              fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
              cursor: 'pointer', transition: 'background 0.15s, color 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
            >‹ Back to News</button>
          </div>

          {/* Hero image */}
          <div style={{ borderRadius: '12px', overflow: 'hidden', height: '200px', marginBottom: '24px', position: 'relative', border: '1px solid rgba(255,255,255,0.08)' }}>
            <img src={selectedNews.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(6,6,8,0.7) 0%, transparent 60%)' }} />
          </div>

          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '4px', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', background: selectedNews.tagColor, color: 'white' }}>{selectedNews.tag}</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{selectedNews.date}</span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1.2, letterSpacing: '-0.02em', marginBottom: '20px', color: 'white' }}>{selectedNews.title}</h1>

          {/* Divider */}
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', marginBottom: '20px' }} />

          {/* Body */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '680px' }}>
            {selectedNews.body.split('\n\n').map((block, i) => {
              const lines = block.split('\n');
              const heading = lines[0];
              const bullets = lines.slice(1).filter(l => l.startsWith('•'));
              const isVersionBlock = /^v\d/.test(heading) && bullets.length > 0;
              if (isVersionBlock) {
                return (
                  <div key={i}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: activeGame.accent, marginBottom: '8px', letterSpacing: '-0.01em' }}>{heading}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {bullets.map((b, bi) => (
                        <div key={bi} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: i === 0 ? activeGame.accent : 'rgba(255,255,255,0.3)', marginTop: '7px', flexShrink: 0 }} />
                          <span style={{ fontSize: '13px', lineHeight: 1.65, color: i === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)', fontWeight: 400 }}>{b.replace(/^•\s*/, '')}</span>
                        </div>
                      ))}
                    </div>
                    {i < selectedNews.body.split('\n\n').length - 1 && (
                      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginTop: '16px' }} />
                    )}
                  </div>
                );
              }
              return (
                <p key={i} style={{ fontSize: '13px', lineHeight: 1.75, color: i === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.6)', fontWeight: i === 0 ? 500 : 400 }}>{block}</p>
              );
            })}
          </div>
        </div>
        )}

        {/* Store Tab */}
        {activeTab === 'store' && (
        <div key="store" style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px' }}>
          {/* Header row */}
          <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.4)' }}>
              Item Shop
            </div>
            {/* NT Balance */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '6px 14px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 6px #f59e0b' }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#f59e0b', letterSpacing: '0.05em' }}>5,000 NT</span>
            </div>
          </div>

          {/* Category filter — derived from active game's store items */}
          <div className="dash-title" style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {['All', ...Array.from(new Set(activeGame.storeItems.map(i => i.category)))].map(cat => (
              <span key={cat} onClick={() => setStoreCategory(cat)} style={{
                padding: '4px 12px', borderRadius: '4px', fontSize: '9px', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer',
                background: storeCategory === cat ? 'white' : 'rgba(255,255,255,0.06)',
                color: storeCategory === cat ? 'black' : 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.1)',
                transition: 'background 0.15s, color 0.15s',
              }}
                onMouseEnter={e => { if (storeCategory !== cat) { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}}
                onMouseLeave={e => { if (storeCategory !== cat) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}}
              >{cat}</span>
            ))}
          </div>

          {/* Items grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            {activeGame.storeItems.filter(item => storeCategory === 'All' || item.category === storeCategory).map((item, idx) => (
              <div key={item.id} className="dash-tags"
                onClick={() => setSelectedStoreItem(item)}
                style={{
                  borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.03)', border: `1px solid ${selectedStoreItem?.id === item.id ? item.rarityColor + '80' : 'rgba(255,255,255,0.07)'}`,
                  transition: 'border-color 0.2s, background 0.2s, transform 0.2s, box-shadow 0.2s',
                  animationDelay: `${idx * 0.05}s`,
                  position: 'relative',
                  boxShadow: selectedStoreItem?.id === item.id ? `0 0 0 1px ${item.rarityColor}40` : 'none',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = item.rarityColor + '60'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${item.rarityColor}20`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = selectedStoreItem?.id === item.id ? item.rarityColor + '80' : 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = selectedStoreItem?.id === item.id ? `0 0 0 1px ${item.rarityColor}40` : 'none'; }}
              >
                {/* Badge */}
                {item.badge && (
                  <div style={{
                    position: 'absolute', top: '8px', right: '8px', zIndex: 5,
                    padding: '2px 6px', borderRadius: '3px', fontSize: '8px', fontWeight: 800,
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                    background: item.badge === 'SALE' ? '#ef4444' : item.badge === 'NEW' ? '#22c55e' : '#f59e0b',
                    color: 'white',
                  }}>{item.badge}</div>
                )}

                {/* Image */}
                <div style={{ height: '120px', overflow: 'hidden', position: 'relative' }}>
                  <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40px', background: `linear-gradient(to top, ${item.rarityColor}30, transparent)` }} />
                </div>

                {/* Info */}
                <div style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: item.rarityColor }}>{item.rarity}</span>
                    <span style={{ fontSize: '8px', color: 'rgba(255,255,255,0.2)' }}>·</span>
                    <span style={{ fontSize: '8px', fontWeight: 600, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>{item.category}</span>
                  </div>
                  <p style={{ fontSize: '12px', fontWeight: 700, lineHeight: 1.3, marginBottom: '10px', color: 'rgba(255,255,255,0.9)' }}>{item.name}</p>
                  <button style={{
                    width: '100%', padding: '7px', borderRadius: '5px', border: 'none',
                    background: 'rgba(255,255,255,0.08)', color: 'white',
                    fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                  >
                    <span style={{ color: '#f59e0b', fontWeight: 900 }}>⬡</span>
                    {item.price.toLocaleString()} NT
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Store Item Detail Panel — slide in from right */}
        {activeTab === 'store' && selectedStoreItem && (
          <>
            {/* Backdrop */}
            <div
              onClick={() => setSelectedStoreItem(null)}
              style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', animation: 'dashFadeIn 0.2s ease both' }}
            />
            {/* Panel */}
            <div style={{
              position: 'absolute', top: 0, right: 0, bottom: 0, width: '320px', zIndex: 50,
              background: '#0f0f12', borderLeft: `1px solid ${selectedStoreItem.rarityColor}30`,
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
              animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both',
              boxShadow: `-8px 0 40px rgba(0,0,0,0.6), -1px 0 0 ${selectedStoreItem.rarityColor}20`,
            }}>
              {/* Hero image */}
              <div style={{ position: 'relative', height: '200px', flexShrink: 0 }}>
                <img src={selectedStoreItem.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, #0f0f12 0%, transparent 60%)` }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${selectedStoreItem.rarityColor}15 0%, transparent 60%)` }} />
                {/* Close button */}
                <button
                  onClick={() => setSelectedStoreItem(null)}
                  style={{
                    position: 'absolute', top: '12px', right: '12px',
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)',
                    color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'background 0.15s, color 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.6)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                ><X size={13} /></button>
                {/* Badge */}
                {selectedStoreItem.badge && (
                  <div style={{
                    position: 'absolute', top: '12px', left: '12px',
                    padding: '3px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 800,
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    background: selectedStoreItem.badge === 'SALE' ? '#ef4444' : selectedStoreItem.badge === 'NEW' ? '#22c55e' : '#f59e0b',
                    color: 'white',
                  }}>{selectedStoreItem.badge}</div>
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1, overflow: 'hidden auto', padding: '20px 24px 24px' }}>
                {/* Rarity + category */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: selectedStoreItem.rarityColor, boxShadow: `0 0 6px ${selectedStoreItem.rarityColor}` }} />
                    <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: selectedStoreItem.rarityColor }}>{selectedStoreItem.rarity}</span>
                  </div>
                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>·</span>
                  <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>{selectedStoreItem.category}</span>
                </div>

                {/* Name */}
                <h2 style={{ fontSize: '20px', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '16px', color: 'white' }}>{selectedStoreItem.name}</h2>

                {/* Divider */}
                <div style={{ height: '1px', background: `linear-gradient(to right, ${selectedStoreItem.rarityColor}40, transparent)`, marginBottom: '16px' }} />

                {/* Stats rows */}
                {[
                  { label: 'Game', value: activeGame.name },
                  { label: 'Type', value: selectedStoreItem.category },
                  { label: 'Rarity', value: selectedStoreItem.rarity },
                  { label: 'Tradeable', value: 'No' },
                  { label: 'Limited', value: selectedStoreItem.badge === 'SALE' || selectedStoreItem.badge === 'HOT' ? 'Yes' : 'No' },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{row.label}</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>{row.value}</span>
                  </div>
                ))}

                {/* Description placeholder */}
                <p style={{ fontSize: '12px', lineHeight: 1.65, color: 'rgba(255,255,255,0.4)', marginTop: '16px', marginBottom: '24px' }}>
                  A premium cosmetic item for {activeGame.name}. Equip it to stand out from the crowd and show off your style in-game.
                </p>

                {/* Price + Buy */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${selectedStoreItem.rarityColor}25`, borderRadius: '10px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>Price</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ color: '#f59e0b', fontSize: '16px', lineHeight: 1 }}>⬡</span>
                      <span style={{ fontSize: '20px', fontWeight: 900, color: '#f59e0b', letterSpacing: '-0.02em' }}>{selectedStoreItem.price.toLocaleString()}</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)' }}>NT</span>
                    </div>
                  </div>
                  <button style={{
                    width: '100%', padding: '12px', borderRadius: '8px', border: 'none',
                    background: selectedStoreItem.rarityColor, color: 'white',
                    fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em',
                    cursor: 'pointer', transition: 'opacity 0.15s, transform 0.15s',
                    boxShadow: `0 4px 20px ${selectedStoreItem.rarityColor}50`,
                  }}
                    onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >Purchase Now</button>
                  <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.2)', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Balance: 5,000 NT · After: {(5000 - selectedStoreItem.price).toLocaleString()} NT
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="dash-footer" style={{ position: 'relative', zIndex: 20, height: '64px', background: 'rgba(10,10,12,0.95)', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 64px' }}>
          <div className="flex gap-10">
            <div className="flex items-center gap-2">
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e' }} />
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.6)' }}>{t('server')}: {t('online')}</span>
            </div>
            <div>
              <div style={{ fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)' }}>{t('ping')}</div>
              <div style={{ fontSize: '10px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.6)' }}>24 MS</div>
            </div>
          </div>
          <div className="text-right">
            <div style={{ fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)' }}>Build</div>
            <div style={{ fontSize: '10px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>v2.0-NT_STABLE_032026</div>
          </div>
        </footer>

        {/* ── Buy Game Panel ── */}
        {showBuyPanel && (
          <>
            <div onClick={() => setShowBuyPanel(false)} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', animation: 'dashFadeIn 0.2s ease both' }} />
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '460px', zIndex: 70, background: '#0d0d10', borderLeft: `1px solid ${activeGame.accent}30`, display: 'flex', flexDirection: 'column', animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: `-12px 0 60px rgba(0,0,0,0.8), -1px 0 0 ${activeGame.accent}20`, overflow: 'hidden' }}>

              {/* Hero banner */}
              <div style={{ position: 'relative', height: '180px', flexShrink: 0 }}>
                <img src={activeGame.banner} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, #0d0d10 0%, rgba(13,13,16,0.5) 60%, transparent 100%)` }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${activeGame.accent}20 0%, transparent 60%)` }} />
                <button onClick={() => setShowBuyPanel(false)} style={{ position: 'absolute', top: '12px', right: '12px', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.6)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                ><X size={13} /></button>
                <div style={{ position: 'absolute', bottom: '16px', left: '24px' }}>
                  <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: activeGame.accent, marginBottom: '4px' }}>Purchase</div>
                  <div style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '-0.02em', color: 'white', fontStyle: 'italic', textTransform: 'uppercase' }}>{activeGame.name}</div>
                </div>
              </div>

              {/* Content */}
              <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px' }}>

                {/* Purchase type selector */}
                <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '12px' }}>Purchase Type</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '28px' }}>
                  {([
                    { id: 'self' as const, label: 'Buy for myself', desc: 'Game will be added directly to your library', icon: '🎮' },
                    { id: 'gift' as const, label: 'Gift to a friend', desc: 'Send as a gift to another NhomToong account', icon: '🎁' },
                    { id: 'key' as const, label: 'Get a game key', desc: 'Receive a redeemable key via email', icon: '🔑' },
                  ]).map(opt => {
                    const isSelected = buyType === opt.id;
                    return (
                      <div key={opt.id} onClick={() => setBuyType(opt.id)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '10px', border: `1px solid ${isSelected ? activeGame.accent + '60' : 'rgba(255,255,255,0.07)'}`, background: isSelected ? activeGame.accent + '12' : 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'border-color 0.15s, background 0.15s', position: 'relative' }}
                        onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}}
                        onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}}
                      >
                        {/* Radio dot */}
                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: `2px solid ${isSelected ? activeGame.accent : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'border-color 0.15s' }}>
                          {isSelected && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: activeGame.accent }} />}
                        </div>
                        <span style={{ fontSize: '20px', lineHeight: 1 }}>{opt.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: isSelected ? 'white' : 'rgba(255,255,255,0.7)', marginBottom: '2px' }}>{opt.label}</div>
                          <div style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{opt.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Gift recipient input */}
                {buyType === 'gift' && (
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '10px' }}>Recipient</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', padding: '11px 14px' }}>
                      <User size={14} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
                      <input type="text" placeholder="Enter username or email" style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500 }} />
                    </div>
                    <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.25)', marginTop: '6px' }}>The recipient must have a NhomToong account.</div>
                  </div>
                )}

                {/* Key delivery note */}
                {buyType === 'key' && (
                  <div style={{ marginBottom: '24px', padding: '14px 16px', borderRadius: '10px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#f59e0b', marginBottom: '4px' }}>Key Delivery</div>
                    <div style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.45)', lineHeight: 1.55 }}>Your game key will be sent to your registered email within a few minutes of purchase. Keys are single-use and non-refundable.</div>
                  </div>
                )}

                {/* Divider */}
                <div style={{ height: '1px', background: `linear-gradient(to right, ${activeGame.accent}40, transparent)`, marginBottom: '20px' }} />

                {/* Price summary */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${activeGame.accent}20`, borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{activeGame.name}</span>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: 'white' }}>{activeGame.price.toLocaleString('vi-VN')} ₫</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total</span>
                    <span style={{ fontSize: '20px', fontWeight: 900, color: activeGame.accent, letterSpacing: '-0.02em' }}>{activeGame.price.toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>

                {/* CTA */}
                <button style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', background: `linear-gradient(135deg, ${activeGame.accent}, ${activeGame.accent}cc)`, color: 'white', fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', transition: 'opacity 0.15s, transform 0.15s', boxShadow: `0 6px 24px ${activeGame.accent}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <ShoppingCart size={16} />
                  {buyType === 'gift' ? 'Send as Gift' : buyType === 'key' ? 'Get Game Key' : 'Purchase Now'}
                </button>

                <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.18)', marginTop: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  By purchasing you agree to the NhomToong Terms of Service
                </p>
              </div>
            </div>
          </>
        )}

        {/* ── System Requirements Panel ── */}
        {showSysReq && (
          <>
            <div onClick={() => setShowSysReq(false)} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', animation: 'dashFadeIn 0.2s ease both' }} />
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '420px', zIndex: 70, background: '#0d0d10', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: '-12px 0 60px rgba(0,0,0,0.7)', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Monitor size={15} style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'white' }}>{t('requirements')}</span>
                </div>
                <button onClick={() => setShowSysReq(false)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
                ><X size={13} /></button>
              </div>
              {/* Content */}
              <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {([
                    { label: t('minReq'), data: activeGame.sysreq.min, accent: 'rgba(255,255,255,0.06)' },
                    { label: t('recReq'), data: activeGame.sysreq.rec, accent: `${activeGame.accent}18` },
                  ] as const).map(({ label, data, accent }) => (
                    <div key={label}>
                      <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '10px' }}>{label}</div>
                      <div style={{ background: accent, borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                        {([
                          { k: 'OS', v: data.os },
                          { k: 'CPU', v: data.cpu },
                          { k: 'RAM', v: data.ram },
                          { k: 'GPU', v: data.gpu },
                          { k: 'Storage', v: data.storage },
                        ]).map((row, i, arr) => (
                          <div key={row.k} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '11px 16px', borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                            <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', width: '52px', flexShrink: 0, paddingTop: '1px' }}>{row.k}</span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.8)', lineHeight: 1.4 }}>{row.v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── Patch Notes Panel ── */}
        {showPatchNotes && (
          <>
            <div onClick={() => setShowPatchNotes(false)} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', animation: 'dashFadeIn 0.2s ease both' }} />
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '420px', zIndex: 70, background: '#0d0d10', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: '-12px 0 60px rgba(0,0,0,0.7)', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={15} style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'white' }}>{t('patchNotes')}</span>
                </div>
                <button onClick={() => setShowPatchNotes(false)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
                ><X size={13} /></button>
              </div>
              {/* Content */}
              <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {activeGame.patchNotes.map((patch, pi) => (
                    <div key={patch.version}>
                      {/* Version header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 900, color: pi === 0 ? activeGame.accent : 'rgba(255,255,255,0.7)', letterSpacing: '-0.01em' }}>v{patch.version}</span>
                        {pi === 0 && <span style={{ fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', background: activeGame.accent, color: 'white', padding: '2px 7px', borderRadius: '3px' }}>Latest</span>}
                        <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>{patch.date}</span>
                      </div>
                      {/* Changes list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {patch.changes.map((change, ci) => (
                          <div key={ci} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: pi === 0 ? activeGame.accent : 'rgba(255,255,255,0.25)', marginTop: '6px', flexShrink: 0 }} />
                            <span style={{ fontSize: '12px', fontWeight: 500, color: pi === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.45)', lineHeight: 1.55 }}>{change}</span>
                          </div>
                        ))}
                      </div>
                      {/* Divider between patches */}
                      {pi < activeGame.patchNotes.length - 1 && (
                        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginTop: '20px' }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── Settings Panel ── */}
        {showSettings && (
          <>
            {/* Backdrop */}
            <div onClick={() => setShowSettings(false)} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', animation: 'dashFadeIn 0.2s ease both' }} />

            {/* Panel */}
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '680px', zIndex: 70, background: '#0d0d10', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: '-12px 0 60px rgba(0,0,0,0.7)', overflow: 'hidden' }}>

              {/* Panel Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Settings size={15} style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'white' }}>Settings</span>
                </div>
                <button onClick={() => setShowSettings(false)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
                ><X size={13} /></button>
              </div>

              {/* Body: sidebar + content */}
              <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* Left nav */}
                <div style={{ width: '200px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.06)', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {[
                    { id: 'general',   label: 'General',   icon: <Settings size={14} /> },
                    { id: 'games',     label: 'Games',     icon: <Gamepad2 size={14} /> },
                    { id: 'download',  label: 'Downloads', icon: <HardDrive size={14} /> },
                    { id: 'account',   label: 'Account',   icon: <User size={14} /> },
                    { id: 'about',     label: 'About',     icon: <Info size={14} /> },
                  ].map(item => (
                    <div key={item.id} onClick={() => setSettingsTab(item.id)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', borderRadius: '6px', cursor: 'pointer', background: settingsTab === item.id ? 'rgba(255,255,255,0.09)' : 'transparent', color: settingsTab === item.id ? 'white' : 'rgba(255,255,255,0.4)', transition: 'background 0.15s, color 0.15s', position: 'relative', overflow: 'hidden' }}
                      onMouseEnter={e => { if (settingsTab !== item.id) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}}
                      onMouseLeave={e => { if (settingsTab !== item.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}}
                    >
                      {settingsTab === item.id && <div style={{ position: 'absolute', left: 0, top: '20%', bottom: '20%', width: '2px', borderRadius: '1px', background: 'white' }} />}
                      <span style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Right content */}
                <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px 28px' }}>

                  {/* ── GENERAL ── */}
                  {settingsTab === 'general' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <SettingsSection title="Application">
                        <SettingsRow label="Language" desc="Interface display language">
                          <select style={{ background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', padding: '6px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                            <option>English</option>
                            <option>Tiếng Việt</option>
                          </select>
                        </SettingsRow>
                        <SettingsRow label="Launch on startup" desc="Start launcher when Windows boots">
                          <SettingsToggle />
                        </SettingsRow>
                        <SettingsRow label="Minimize to tray" desc="Keep running in system tray when closed">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Hardware acceleration" desc="Use GPU for launcher rendering">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                      </SettingsSection>
                      <SettingsSection title="Notifications">
                        <SettingsRow label="Game updates" desc="Notify when a game update is available">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Events & promotions" desc="News about in-game events and sales">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Friend activity" desc="When friends come online or start a game">
                          <SettingsToggle />
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  )}

                  {/* ── GAMES ── */}
                  {settingsTab === 'games' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <SettingsSection title="Installed Games">
                        {GAMES.map(game => (
                          <div key={game.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            {/* Game color dot */}
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: game.accent + '22', border: `1px solid ${game.accent}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <LayoutGrid size={16} style={{ color: game.accent }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '12px', fontWeight: 800, color: 'white', marginBottom: '2px', letterSpacing: '0.02em' }}>{game.name}</div>
                              <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>C:\Games\NhomToong\{game.id}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                              <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#22c55e', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '4px', padding: '2px 7px' }}>Installed</span>
                              <button style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
                                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.18)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.08)')}
                              ><Trash2 size={13} /></button>
                            </div>
                          </div>
                        ))}
                      </SettingsSection>
                      <SettingsSection title="Game Settings">
                        <SettingsRow label="Close launcher on game start" desc="Hide launcher window when a game launches">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Reopen on game exit" desc="Bring launcher back when game closes">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Verify files before launch" desc="Check game integrity on each launch">
                          <SettingsToggle />
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  )}

                  {/* ── DOWNLOADS ── */}
                  {settingsTab === 'download' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <SettingsSection title="Storage">
                        <SettingsRow label="Install directory" desc="Default location for game installations">
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '5px', padding: '5px 10px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>C:\Games\NhomToong</span>
                            <button style={{ padding: '5px 10px', borderRadius: '5px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                            >Browse</button>
                          </div>
                        </SettingsRow>
                      </SettingsSection>
                      <SettingsSection title="Network">
                        <SettingsRow label="Download speed limit" desc="Max bandwidth used during downloads">
                          <select style={{ background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', padding: '6px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                            <option>Unlimited</option>
                            <option>10 MB/s</option>
                            <option>20 MB/s</option>
                            <option>50 MB/s</option>
                          </select>
                        </SettingsRow>
                        <SettingsRow label="Download while playing" desc="Allow downloads to run during gameplay">
                          <SettingsToggle />
                        </SettingsRow>
                        <SettingsRow label="Auto-update games" desc="Download updates automatically in background">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  )}

                  {/* ── ACCOUNT ── */}
                  {settingsTab === 'account' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <SettingsSection title="Security">
                        <SettingsRow label="Change password" desc="Update your account password">
                          <button style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                          >Change</button>
                        </SettingsRow>
                        <SettingsRow label="Two-factor authentication" desc="Add an extra layer of security">
                          <SettingsToggle />
                        </SettingsRow>
                      </SettingsSection>
                      <SettingsSection title="Session">
                        <SettingsRow label="Sign out" desc="Log out of your NhomToong account">
                          <button onClick={() => { setShowSettings(false); setIsLoggedIn(false); }} style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)', color: '#f87171', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.22)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.12)')}
                          >Sign Out</button>
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  )}

                  {/* ── ABOUT ── */}
                  {settingsTab === 'about' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 0 24px', gap: '12px' }}>
                        <div style={{ width: '64px', height: '64px', background: 'white', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                          <span style={{ color: 'black', fontWeight: 900, fontSize: '24px', letterSpacing: '-0.02em' }}>NT</span>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '16px', fontWeight: 900, color: 'white', letterSpacing: '-0.01em' }}>NhomToong Launcher</div>
                          <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>Version 2.0 — NT_STABLE_032026</div>
                        </div>
                      </div>
                      <SettingsSection title="System">
                        {[
                          { label: 'Launcher version', value: '2.0.0' },
                          { label: 'Build', value: 'NT_STABLE_032026' },
                          { label: 'Platform', value: 'Windows x64' },
                          { label: 'Tauri runtime', value: '2.x' },
                        ].map(row => (
                          <SettingsRow key={row.label} label={row.label} desc="">
                            <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>{row.value}</span>
                          </SettingsRow>
                        ))}
                      </SettingsSection>
                      <SettingsSection title="Updates">
                        <SettingsRow label="Auto-update launcher" desc="Download launcher updates automatically">
                          <SettingsToggle defaultOn />
                        </SettingsRow>
                        <SettingsRow label="Launcher update" desc="Check if a newer version is available">
                          <button style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                          >Check Now</button>
                        </SettingsRow>
                      </SettingsSection>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
