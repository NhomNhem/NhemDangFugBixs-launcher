import { useState } from 'react';
import { X, Download, Monitor } from 'lucide-react';
import type { GameData } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface SysReqPanelProps {
  game: GameData;
  onClose: () => void;
}

export function SysReqPanel({ game, onClose }: SysReqPanelProps) {
  const { t } = useI18nContext();
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 300);
  };
  const sysreq = game.sysreq;
  const rows = sysreq ? [
    { k: 'OS',      icon: '🖥', min: sysreq.min.os,      rec: sysreq.rec.os },
    { k: 'CPU',     icon: '⚡', min: sysreq.min.cpu,     rec: sysreq.rec.cpu },
    { k: 'RAM',     icon: '💾', min: sysreq.min.ram,     rec: sysreq.rec.ram },
    { k: 'GPU',     icon: '🎮', min: sysreq.min.gpu,     rec: sysreq.rec.gpu },
    { k: 'Storage', icon: '💿', min: sysreq.min.storage, rec: sysreq.rec.storage },
  ] : [];

  return (
    <>
      <div onClick={handleClose} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', animation: closing ? 'fadeOut 0.3s ease both' : 'dashFadeIn 0.2s ease both' }} />
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 70,
        background: '#0d0d10', borderTop: `1px solid ${game.accent}30`,
        borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column',
        animation: closing ? 'slideDownSheet 0.3s cubic-bezier(0.4,0,1,1) both' : 'slideUpSheet 0.35s cubic-bezier(0.16,1,0.3,1) both',
        boxShadow: `0 -16px 60px rgba(0,0,0,0.8), 0 -1px 0 ${game.accent}20`,
        maxHeight: '80vh', overflow: 'hidden',
      }}>
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
          <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.12)' }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 28px 16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${game.accent}18`, border: `1px solid ${game.accent}40`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Monitor size={15} style={{ color: game.accent }} />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'white' }}>{t('requirements')}</div>
              <div style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', marginTop: '1px' }}>{game.name} · v{game.version}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '6px 12px' }}>
              <Download size={12} style={{ color: 'rgba(255,255,255,0.4)' }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.7)' }}>{sysreq?.downloadSize ?? '—'}</span>
            </div>
            <button onClick={handleClose} style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
            ><X size={13} /></button>
          </div>
        </div>

        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '20px' }} />

        {/* Content */}
        <div style={{ overflow: 'hidden auto', padding: '0 28px 28px' }}>
          {!sysreq ? (
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', textAlign: 'center', marginTop: '20px' }}>Chưa có thông tin cấu hình.</p>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
                  <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.3)' }}>{t('minReq')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: game.accent, boxShadow: `0 0 6px ${game.accent}` }} />
                  <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: game.accent }}>{t('recReq')}</span>
                </div>
              </div>
              {rows.map((row, i) => (
                <div key={row.k} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '14px 0', borderTop: `1px solid ${i === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.04)'}` }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.2)' }}>{row.k}</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', lineHeight: 1.4 }}>{row.min}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '10px 14px', borderRadius: '8px', background: `${game.accent}0d`, border: `1px solid ${game.accent}20`, margin: '-10px -14px' }}>
                    <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: `${game.accent}99` }}>{row.k}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.9)', lineHeight: 1.4 }}>{row.rec}</span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
