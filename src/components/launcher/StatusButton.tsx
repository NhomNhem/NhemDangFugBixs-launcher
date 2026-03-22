import { useState } from 'react';
import { Info } from 'lucide-react';
import type { ServerStatus } from '../../data/games';
import { StatusPopup } from './StatusPopup';

interface StatusButtonProps {
  status: ServerStatus;
}

const DOT_COLOR = {
  ok:    '#22c55e',
  warn:  '#f59e0b',
  error: '#ef4444',
};

const BORDER_COLOR = {
  ok:    'rgba(255,255,255,0.1)',
  warn:  'rgba(245,158,11,0.4)',
  error: 'rgba(239,68,68,0.4)',
};

export function StatusButton({ status }: StatusButtonProps) {
  const [open, setOpen] = useState(false);
  const dot = DOT_COLOR[status.level];
  const border = BORDER_COLOR[status.level];

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '60px', height: '60px',
          background: open ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
          border: `1px solid ${border}`,
          borderRadius: '6px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'background 0.15s', position: 'relative',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
        onMouseLeave={e => (e.currentTarget.style.background = open ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)')}
      >
        <Info size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
        {/* Status dot — top-right, this is what the arrow points to */}
        <div style={{
          position: 'absolute', top: '8px', right: '8px',
          width: '7px', height: '7px', borderRadius: '50%',
          background: dot, boxShadow: `0 0 6px ${dot}`,
        }} />
      </button>

      {open && <StatusPopup status={status} onClose={() => setOpen(false)} />}
    </div>
  );
}
