import { useState } from 'react';

const PREF_KEY = 'close_action_pref';

interface Props {
  onMinimizeToTray: () => void;
  onQuit: () => void;
  onCancel: () => void;
}

/** Call this before showing the dialog — returns true if should skip dialog */
export function shouldSkipCloseDialog(): boolean {
  return !!localStorage.getItem(PREF_KEY);
}

/** Call this to execute the saved preference directly */
export function executeSavedCloseAction(onMinimize: () => void, onQuit: () => void) {
  const pref = localStorage.getItem(PREF_KEY);
  if (pref === 'minimize') onMinimize();
  else if (pref === 'quit') onQuit();
}

export function CloseConfirmDialog({ onMinimizeToTray, onQuit, onCancel }: Props) {
  const [dontAsk, setDontAsk] = useState(false);

  const handle = (action: 'minimize' | 'quit') => {
    if (dontAsk) localStorage.setItem(PREF_KEY, action);
    if (action === 'minimize') onMinimizeToTray();
    else onQuit();
  };

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(3px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#111113',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '6px',
          padding: '28px 28px 22px',
          width: '320px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
        }}
      >
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '8px' }}>
          Exit?
        </h3>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '20px', lineHeight: 1.5 }}>
          Minimize to tray or quit the launcher completely?
        </p>

        {/* Don't ask again */}
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={dontAsk}
            onChange={e => setDontAsk(e.target.checked)}
            style={{ accentColor: 'white', width: '13px', height: '13px', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', userSelect: 'none' }}>
            Don't ask again
          </span>
        </label>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Btn label="Minimize" onClick={() => handle('minimize')} />
          <Btn label="Quit" onClick={() => handle('quit')} danger />
        </div>

        <button
          onClick={onCancel}
          style={{
            width: '100%', marginTop: '8px', padding: '8px',
            background: 'none', border: 'none', borderRadius: '4px',
            fontSize: '12px', color: 'rgba(255,255,255,0.25)', cursor: 'pointer',
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
        >
          cancel
        </button>
      </div>
    </div>
  );
}

function Btn({ label, onClick, danger }: { label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '10px',
        background: 'transparent',
        border: `1px solid ${danger ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.25)'}`,
        borderRadius: '4px',
        fontSize: '13px', fontWeight: 600,
        color: danger ? '#f87171' : 'white',
        cursor: 'pointer',
        transition: 'background 0.15s, border-color 0.15s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.08)';
        e.currentTarget.style.borderColor = danger ? 'rgba(239,68,68,0.8)' : 'rgba(255,255,255,0.5)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.borderColor = danger ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.25)';
      }}
    >
      {label}
    </button>
  );
}
