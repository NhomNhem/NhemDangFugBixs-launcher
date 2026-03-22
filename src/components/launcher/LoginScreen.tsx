import { useState, useRef } from 'react';
import { X, Minus, Lock, Eye, EyeOff, Mail, UserCircle } from 'lucide-react';
import { useI18nContext } from '../../context/I18nContext';
import { login, register } from '../../services/apiService';

interface LoginScreenProps {
  banner: string;
  onLogin: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onStartDrag: () => void;
}

const anim = (name: string, duration: string, delay: string): React.CSSProperties => ({
  animation: `${name} ${duration} cubic-bezier(0.16,1,0.3,1) ${delay} both`,
});

function Spinner() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: '7px', height: '7px', borderRadius: '50%',
          background: 'rgba(0,0,0,0.45)',
          display: 'inline-block',
          flexShrink: 0,
          animation: `loginDot 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  );
}

export function LoginScreen({ banner, onLogin, onMinimize, onClose, onStartDrag }: LoginScreenProps) {
  const { t } = useI18nContext();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginShake, setLoginShake] = useState(0);
  const [loginEmailErr, setLoginEmailErr] = useState(false);
  const [loginPwErr, setLoginPwErr] = useState(false);
  const loginLock = useRef(false);

  const [regEmail, setRegEmail] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [regError, setRegError] = useState('');
  const [regEmailErr, setRegEmailErr] = useState(false);
  const [regNameErr, setRegNameErr] = useState(false);
  const [regPwErr, setRegPwErr] = useState(false);
  const registerLock = useRef(false);

  const switchMode = (next: 'login' | 'register') => {
    if (loginLock.current || registerLock.current) return;
    setLoginError(''); setLoginEmailErr(false); setLoginPwErr(false);
    setRegError(''); setRegEmailErr(false); setRegNameErr(false); setRegPwErr(false);
    setMode(next);
  };

  // Shake fires once per error — cooldown prevents replay on spam
  const shakeCooldown = useRef(false);
  const triggerShake = (setter: React.Dispatch<React.SetStateAction<number>>) => {
    if (shakeCooldown.current) return;
    shakeCooldown.current = true;
    setter(v => v + 1);
    setTimeout(() => { shakeCooldown.current = false; }, 500);
  };

  const handleLogin = async () => {
    if (loginLock.current) return;
    const emailMissing = !loginEmail.trim();
    const pwMissing = !loginPassword.trim();
    setLoginEmailErr(emailMissing);
    setLoginPwErr(pwMissing);
    if (emailMissing || pwMissing) {
      setLoginError(t('fieldRequired'));
      triggerShake(setLoginShake);
      return;
    }
    loginLock.current = true;
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const delay = new Promise<void>(r => setTimeout(r, 3000));
      const [result] = await Promise.allSettled([
        login(loginEmail.trim(), loginPassword),
        delay,
      ]);
      if (result.status === 'fulfilled') {
        onLogin();
      } else {
        const msg = result.reason instanceof Error ? result.reason.message : String(result.reason);
        console.error('[Login] error:', msg);
        if (msg === 'ACCOUNT_BANNED') setLoginError('Tài khoản đã bị khóa.');
        else if (msg === 'SESSION_EXPIRED') setLoginError('Phiên đăng nhập hết hạn.');
        else if (msg === 'UNAUTHORIZED' || msg === 'INVALID_CREDENTIALS') setLoginError(t('loginError'));
        else setLoginError(t('loginError'));
        triggerShake(setLoginShake);
      }
    } finally {
      setIsLoggingIn(false);
      loginLock.current = false;
    }
  };

  const handleRegister = async () => {
    if (registerLock.current) return;
    const emailMissing = !regEmail.trim();
    const nameMissing = !regDisplayName.trim();
    const pwMissing = !regPassword.trim();
    setRegEmailErr(emailMissing);
    setRegNameErr(nameMissing);
    setRegPwErr(pwMissing);
    if (emailMissing || nameMissing || pwMissing) {
      setRegError(t('fieldRequired'));
      return;
    }
    registerLock.current = true;
    setIsRegistering(true);
    setRegError('');
    try {
      const delay = new Promise<void>(r => setTimeout(r, 3000));
      const [result] = await Promise.allSettled([
        register(regEmail.trim(), regPassword, regDisplayName.trim()),
        delay,
      ]);
      if (result.status === 'fulfilled') {
        onLogin();
      } else {
        const msg = result.reason instanceof Error ? result.reason.message : String(result.reason);
        console.error('[Register] error:', msg);
        if (msg === 'EMAIL_EXISTS') setRegError('Email này đã được sử dụng.');
        else if (msg === 'WEAK_PASSWORD') setRegError('Mật khẩu quá yếu (tối thiểu 8 ký tự).');
        else setRegError(t('registerError'));
      }
    } finally {
      setIsRegistering(false);
      registerLock.current = false;
    }
  };

  const inputWrap = (hasErr: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    borderRadius: '10px',
    border: `1px solid ${hasErr ? 'rgba(248,113,113,0.55)' : 'rgba(255,255,255,0.08)'}`,
    background: hasErr ? 'rgba(248,113,113,0.06)' : 'rgba(255,255,255,0.04)',
    padding: '11px 14px',
    transition: 'border-color 0.2s, background 0.2s',
  });

  const inputStyle: React.CSSProperties = {
    flex: 1, background: 'transparent', border: 'none',
    outline: 'none', color: 'white', fontSize: '13px', fontWeight: 500,
  };

  const btnStyle = (loading: boolean): React.CSSProperties => ({
    width: '100%', border: 'none', borderRadius: '10px', padding: '13px',
    fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em',
    marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    background: loading ? 'rgba(200,200,200,1)' : 'white',
    color: loading ? 'rgba(0,0,0,0.4)' : 'black',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'background 0.2s, color 0.2s',
  });

  const iconColor = 'rgba(255,255,255,0.35)';
  const iconErrColor = 'rgba(248,113,113,0.55)';

  const eyeBtn = (show: boolean, toggle: () => void): React.ReactNode => (
    <button type="button" onClick={toggle}
      style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: show ? 'rgba(255,255,255,0.7)' : iconColor, transition: 'color 0.15s', flexShrink: 0 }}
      onMouseEnter={e => (e.currentTarget.style.color = 'white')}
      onMouseLeave={e => (e.currentTarget.style.color = show ? 'rgba(255,255,255,0.7)' : iconColor)}
    >
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  );

  const errorRow = (msg: string, shake: number) => (
    <div style={{ minHeight: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{
        color: '#f87171', fontSize: '11px', fontWeight: 600, textAlign: 'center', margin: 0,
        opacity: msg ? 1 : 0,
        transition: 'opacity 0.15s ease',
        // shake class applied via key only when shake increments — no flicker on repeat
        animation: shake > 0 ? `shake 0.35s ease` : 'none',
        animationFillMode: 'forwards',
      }} key={shake}>{msg || ' '}</p>
    </div>
  );

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#060608', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>

      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40px', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '25%', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '25%', zIndex: 5 }} />
      <div onMouseDown={onStartDrag} className="drag-zone" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '25%', zIndex: 5 }} />

      <div className="login-overlay drag-zone" onMouseDown={onStartDrag} style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <img src={banner} className="login-bg" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25, transformOrigin: 'center center' }} alt="" />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 30%, rgba(6,6,8,0.7) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #060608 0%, transparent 50%, rgba(6,6,8,0.6) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(6,6,8,0.4) 0%, transparent 40%, rgba(6,6,8,0.4) 100%)' }} />
      </div>

      <div style={{ position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.025) 0%, transparent 70%)', zIndex: 1, pointerEvents: 'none', ...anim('fadeIn', '1.5s', '0.3s') }} />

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

      <div style={{
        position: 'relative', zIndex: 10, width: '360px',
        padding: '40px 36px', borderRadius: '16px',
        background: 'rgba(12,12,16,0.92)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset',
        ...anim('slideUp', '0.6s', '0.1s'),
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px', ...anim('slideUp', '0.5s', '0.25s') }}>
          <div style={{ width: '60px', height: '60px', background: 'white', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
            <span style={{ color: 'black', fontWeight: 900, fontSize: '22px', letterSpacing: '-0.02em' }}>NT</span>
          </div>
          <h2 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.9)' }}>
            {mode === 'login' ? t('loginTitle') : t('registerTitle')}
          </h2>
        </div>

        <div key={mode} style={{ display: 'flex', flexDirection: 'column', gap: '10px', ...anim('slideUpSoft', '0.35s', '0s') }}>
          {mode === 'login' ? (
            <>
              <div className="login-input-wrap" style={inputWrap(loginEmailErr)}>
                <Mail size={14} style={{ color: loginEmailErr ? iconErrColor : iconColor, flexShrink: 0 }} />
                <input type="text" placeholder={t('email')} value={loginEmail}
                  onChange={e => { setLoginEmail(e.target.value); setLoginEmailErr(false); if (loginError) setLoginError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  style={inputStyle}
                />
              </div>

              <div className="login-input-wrap" style={inputWrap(loginPwErr)}>
                <Lock size={14} style={{ color: loginPwErr ? iconErrColor : iconColor, flexShrink: 0 }} />
                <input type={showLoginPw ? 'text' : 'password'} placeholder={t('password')} value={loginPassword}
                  onChange={e => { setLoginPassword(e.target.value); setLoginPwErr(false); if (loginError) setLoginError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  style={inputStyle} className="no-pw-reveal"
                />
                {eyeBtn(showLoginPw, () => setShowLoginPw(v => !v))}
              </div>

              {errorRow(loginError, loginShake)}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} style={{ accentColor: '#ef4444', width: '13px', height: '13px' }} />
                  {t('rememberMe')}
                </label>
                <span style={{ cursor: 'pointer', transition: 'color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
                >{t('forgotPass')}</span>
              </div>

              <button
                className={isLoggingIn ? undefined : 'login-btn-main'}
                onClick={handleLogin}
                disabled={isLoggingIn}
                style={btnStyle(isLoggingIn)}
              >
                {isLoggingIn ? <Spinner /> : t('btnLogin')}
              </button>
            </>
          ) : (
            <>
              <div className="login-input-wrap" style={inputWrap(regEmailErr)}>
                <Mail size={14} style={{ color: regEmailErr ? iconErrColor : iconColor, flexShrink: 0 }} />
                <input type="email" placeholder={t('email')} value={regEmail}
                  onChange={e => { setRegEmail(e.target.value); setRegEmailErr(false); if (regError) setRegError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleRegister()}
                  style={inputStyle}
                />
              </div>

              <div className="login-input-wrap" style={inputWrap(regNameErr)}>
                <UserCircle size={14} style={{ color: regNameErr ? iconErrColor : iconColor, flexShrink: 0 }} />
                <input type="text" placeholder={t('displayName')} value={regDisplayName}
                  onChange={e => { setRegDisplayName(e.target.value); setRegNameErr(false); if (regError) setRegError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleRegister()}
                  style={inputStyle}
                />
              </div>

              <div className="login-input-wrap" style={inputWrap(regPwErr)}>
                <Lock size={14} style={{ color: regPwErr ? iconErrColor : iconColor, flexShrink: 0 }} />
                <input type={showRegPw ? 'text' : 'password'} placeholder={t('password')} value={regPassword}
                  onChange={e => { setRegPassword(e.target.value); setRegPwErr(false); if (regError) setRegError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleRegister()}
                  style={inputStyle} className="no-pw-reveal"
                />
                {eyeBtn(showRegPw, () => setShowRegPw(v => !v))}
              </div>

              <div style={{ minHeight: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{
                  color: '#f87171', fontSize: '11px', fontWeight: 600, textAlign: 'center', margin: 0,
                  opacity: regError ? 1 : 0,
                }}>{regError || ' '}</p>
              </div>

              <button
                className={isRegistering ? undefined : 'login-btn-main'}
                onClick={handleRegister}
                disabled={isRegistering}
                style={btnStyle(isRegistering)}
              >
                {isRegistering ? <Spinner /> : t('btnRegister')}
              </button>
            </>
          )}

          <p onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            style={{ textAlign: 'center', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.18)', marginTop: '14px', cursor: 'pointer', transition: 'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.18)')}
          >
            {mode === 'login' ? t('noAccount') : t('hasAccount')}
          </p>
        </div>
      </div>
    </div>
  );
}
