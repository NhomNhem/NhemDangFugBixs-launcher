import { X } from 'lucide-react';
import type { ServerStatus } from '../../data/games';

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
  const c = COLOR[status.level];

  return (
    <>
      {/* Dismiss overlay */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 90 }} />

      {/* Popup — positioned above button, arrow aligned to dot (right side) */}
      <div style={{
        position: 'absolute',
        // sit above the button
        bottom: 'calc(100% + 12px)',
        // align right edge of popup to right edge of button (dot is at right: 8px)
        right: '-4px',
        width: '280px',
        background: '#141418',
        border: `1px solid ${c.border}`,
        borderRadius: '10px',
        padding: '14px 16px',
        zIndex: 100,
        boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
        animation: 'dashSlideUp 0.2s cubic-bezier(0.16,1,0.3,1) both',
      }}>
        {/* Arrow — points down, aligned to dot position (right: ~11px from right edge of popup) */}
        <div style={{
          position: 'absolute',
          bottom: '-5px',
          // dot is at button right:8px, button width 60px → dot center ~14px from right of button
          // popup right edge = button right edge + 4px → dot is ~18px from popup right
          right: '18px',
          width: '8px',
          height: '8px',
          background: '#141418',
          transform: 'rotate(45deg)',
          borderRight: `1px solid ${c.border}`,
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
            }}>{status.message}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: '0', display: 'flex', lineHeight: 1 }}
            onMouseEnter={e => (e.currentTarget.style.color = 'white')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
          ><X size={12} /></button>
        </div>

        <p style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.45)', lineHeight: 1.55, margin: 0 }}>
          {status.detail}
        </p>
      </div>
    </>
  );
}
