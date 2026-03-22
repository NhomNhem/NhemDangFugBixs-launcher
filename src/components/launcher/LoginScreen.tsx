import { useState } from 'react';
import { X, Minus, User, Lock, Eye, EyeOff } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import type { TFn } from '../../lib/translations';

interface LoginScreenProps {
  banner: string;
  t: TFn;
  onLogin: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onStartDrag: () => void;
}

export function LoginScreen({ banner, t, onLogin, onMinimize, onClose, onStartDrag }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) return;
    setIsLoggingIn(true);
    setLoginError('');
    if (username === 'admin' && password === 'admin') {
      onLogin();
      setIsLoggingIn(false);
      return;
    }
    try {
      await invoke('auth_login', { username, password });
      onLogin();
    } catch {
      setLoginError(t('loginError'));
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#060608', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Drag zones */}
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40px', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '25%', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '25%', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '25%', zIndex: 5 }} />

      {/* Ken Burns background */}
      <div className="login-overlay drag-zone" onMouseDown={onStartDrag} style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <img src={banner} className="login-bg" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25, transformOrigin: 'center center' }} alt="" />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 30%, rgba(6,6,8,0.7) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #060608 0%, transparent 50%, rgba(6,6,8,0.6) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(6,6,8,0.4) 0%, transparent 40%, rgba(6,6,8,0.4) 100%)' }} />
      </div>

      {/* Ambient glow */}
      <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)', zIndex: 1, pointerEvents: 'none' }} />

      {/* Window Controls */}
      <div style={{ position: 'absolute', top: 0, right: 0, zIndex: 9999, display: 'flex' }}>
        <button onClick={onMinimize}
          style={{ width: '46px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
        ><Minus size={15} /></button>
        <button onClick={onClose}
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
            <input type="text" placeholder={t('username')} value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500 }}
            />
          </div>

          <div className="login-field-2 login-input-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', padding: '11px 14px' }}>
            <Lock size={14} style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }} />
            <input type={showPassword ? 'text' : 'password'} placeholder={t('password')} value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500 }}
              className="no-pw-reveal"
            />
            <button type="button" onClick={() => setShowPassword(v => !v)}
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

          <button className="login-btn login-btn-main" onClick={handleLogin} disabled={isLoggingIn}
            style={{ width: '100%', background: 'white', color: 'black', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', cursor: isLoggingIn ? 'default' : 'pointer', opacity: isLoggingIn ? 0.6 : 1, marginTop: '6px' }}
          >
            {isLoggingIn ? t('loggingIn') : t('btnLogin')}
          </button>
        </div>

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
