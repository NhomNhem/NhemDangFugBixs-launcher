import { useState } from 'react';
import { X, FileText } from 'lucide-react';
import type { GameData } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface PatchNotesPanelProps {
  game: GameData;
  onClose: () => void;
}

export function PatchNotesPanel({ game, onClose }: PatchNotesPanelProps) {
  const { t } = useI18nContext();
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 280);
  };

  return (
    <>
      <div onClick={handleClose} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', animation: closing ? 'fadeOut 0.28s ease both' : 'dashFadeIn 0.2s ease both' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '420px', zIndex: 70, background: '#0d0d10', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: closing ? 'storeDetailOut 0.28s cubic-bezier(0.4,0,1,1) both' : 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: '-12px 0 60px rgba(0,0,0,0.7)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={15} style={{ color: 'rgba(255,255,255,0.4)' }} />
            <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'white' }}>{t('patchNotes')}</span>
          </div>
          <button onClick={handleClose} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
          ><X size={13} /></button>
        </div>
        <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {(game.patchNotes ?? []).length === 0 ? (
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', textAlign: 'center', marginTop: '40px' }}>Chưa có bản cập nhật.</p>
            ) : (game.patchNotes ?? []).map((patch, pi) => (
              <div key={patch.version}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 900, color: pi === 0 ? game.accent : 'rgba(255,255,255,0.7)', letterSpacing: '-0.01em' }}>v{patch.version}</span>
                  {pi === 0 && <span style={{ fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', background: game.accent, color: 'white', padding: '2px 7px', borderRadius: '3px' }}>{t('latest')}</span>}
                  <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>{patch.date}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {patch.changes.map((change, ci) => (
                    <div key={ci} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: pi === 0 ? game.accent : 'rgba(255,255,255,0.25)', marginTop: '6px', flexShrink: 0 }} />
                      <span style={{ fontSize: '12px', fontWeight: 500, color: pi === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.45)', lineHeight: 1.55 }}>{change}</span>
                    </div>
                  ))}
                </div>
                {pi < (game.patchNotes ?? []).length - 1 && (
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginTop: '20px' }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
