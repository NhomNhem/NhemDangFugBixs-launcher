import { X } from 'lucide-react';
import type { ServerStatus } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface StatusPopupProps {
  status: ServerStatus;
  onClose: () => void;
}

const COLOR = {
  ok:    { dot: '#22c55e', text: '#4ade80', border: 'rgba(34,197,94,0.25)' },
  warn:  { dot: '#f59e0b', text: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  error: { dot: '#ef4444', text: '#f87171', border: 'rgba(239,68,68,0.3)' },
};

export function StatusPopup({ status, onClose }: StatusPopupProps) {
  const { language } = useI18nContext();
  const c = COLOR[status.level];
  const message = language === 'vi' && status.messageVi ? status.messageVi : status.message;
  const detail  = language === 'vi' && status.detailVi  ? status.detailVi  : status.detail;

  return (
    <>
      {/* Dismiss overlay */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 90 }} />

      {/* Popup — positioned to the right of the button */}
      <div style={{
        position: 'absolute',
        // vertically centered on the button
        top: '50%',
        transform: 'translateY(-50%)',
        // sit to the right of the button
        left: 'calc(100% + 12px)',
        width: '280px',
        background: '#141418',
        border: `1px solid ${c.border}`,
        borderRadius: '10px',
        padding: '14px 16px',
        zIndex: 100,
        boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
        animation: 'slideInRight 0.2s cubic-bezier(0.16,1,0.3,1) both',
      }}>
        {/* Arrow — points left, aligned to center of button */}
        <div style={{
          position: 'absolute',
          left: '-5px',
          top: '50%',
          transform: 'translateY(-50%) rotate(45deg)',
          width: '8px',
          height: '8px',
          background: '#141418',
          borderLeft: `1px solid ${c.border}`,
          borderBottom: `1px solid ${c.border}`,
        }} />

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
              background: c.dot, boxShadow: `0 0 6px ${c.dot}`,
            }} />
            <span style={{
              fontSize: '11px', fontWeight: 800, textTransform: 'uppercase',
              letterSpacing: '0.08em', color: c.text,
            }}>{message}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: '0', display: 'flex', lineHeight: 1 }}
            onMouseEnter={e => (e.currentTarget.style.color = 'white')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
          ><X size={12} /></button>
        </div>

        <p style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.45)', lineHeight: 1.55, margin: 0 }}>
          {detail}
        </p>
      </div>
    </>
  );
}
