import { useState } from 'react';
import { X, ShoppingCart } from 'lucide-react';
import type { GameData } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface BuyPanelProps {
  game: GameData;
  buyType: 'self' | 'gift' | 'key';
  onBuyTypeChange: (t: 'self' | 'gift' | 'key') => void;
  onClose: () => void;
}

export function BuyPanel({ game, buyType, onBuyTypeChange, onClose }: BuyPanelProps) {
  const { t } = useI18nContext();
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 280);
  };

  const buyOptions = [
    { id: 'self' as const, label: t('buyForMyself'), desc: t('buyForMyselfDesc') },
    { id: 'gift' as const, label: t('sendAsGift'), desc: t('sendAsGiftDesc') },
    { id: 'key' as const, label: t('getGameKey'), desc: t('getGameKeyDesc') },
  ];

  const ctaLabel = buyType === 'gift' ? t('sendAsGift') : buyType === 'key' ? t('getGameKey') : t('purchaseNow');

  return (
    <>
      <div onClick={handleClose} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', animation: closing ? 'fadeOut 0.28s ease both' : 'dashFadeIn 0.2s ease both' }} />
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, width: '380px', zIndex: 70,
        background: '#0d0d10', borderLeft: `1px solid ${game.accent}30`,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        animation: closing ? 'storeDetailOut 0.28s cubic-bezier(0.4,0,1,1) both' : 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both',
        boxShadow: `-12px 0 60px rgba(0,0,0,0.8), -1px 0 0 ${game.accent}20`,
      }}>
        {/* Hero */}
        <div style={{ position: 'relative', height: '180px', flexShrink: 0 }}>
          <img src={game.banner} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, #0d0d10 0%, rgba(13,13,16,0.4) 60%, transparent 100%)` }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${game.accent}15 0%, transparent 60%)` }} />
          <button onClick={handleClose} style={{ position: 'absolute', top: '12px', right: '12px', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.6)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
          ><X size={13} /></button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'hidden auto', padding: '20px 24px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: game.accent, boxShadow: `0 0 6px ${game.accent}` }} />
            <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: game.accent }}>{t('purchaseGame')}</span>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '20px', color: 'white' }}>{game.name}</h2>

          {/* Purchase type */}
          <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '10px' }}>{t('purchaseType')}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
            {buyOptions.map(opt => (
              <div key={opt.id} onClick={() => onBuyTypeChange(opt.id)} style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                background: buyType === opt.id ? `${game.accent}12` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${buyType === opt.id ? game.accent + '40' : 'rgba(255,255,255,0.07)'}`,
                transition: 'background 0.15s, border-color 0.15s',
              }}
                onMouseEnter={e => { if (buyType !== opt.id) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'; }}}
                onMouseLeave={e => { if (buyType !== opt.id) { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}}
              >
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: `2px solid ${buyType === opt.id ? game.accent : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'border-color 0.15s' }}>
                  {buyType === opt.id && <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: game.accent }} />}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: buyType === opt.id ? 'white' : 'rgba(255,255,255,0.7)', marginBottom: '2px' }}>{opt.label}</div>
                  <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{opt.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {buyType === 'gift' && (
            <div style={{ marginBottom: '20px', padding: '14px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>{t('recipientUsername')}</div>
              <input type="text" placeholder="..." style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '8px 12px', color: 'white', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          )}

          {buyType === 'key' && (
            <div style={{ marginBottom: '24px', padding: '14px 16px', borderRadius: '10px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#f59e0b', marginBottom: '4px' }}>{t('keyDelivery')}</div>
              <div style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.45)', lineHeight: 1.55 }}>{t('keyDeliveryDesc')}</div>
            </div>
          )}

          <div style={{ height: '1px', background: `linear-gradient(to right, ${game.accent}40, transparent)`, marginBottom: '20px' }} />

          {/* Price summary */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${game.accent}20`, borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{game.name}</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: 'white' }}>{game.price.toLocaleString('vi-VN')} ₫</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t('total')}</span>
              <span style={{ fontSize: '20px', fontWeight: 900, color: game.accent, letterSpacing: '-0.02em' }}>{game.price.toLocaleString('vi-VN')} ₫</span>
            </div>
          </div>

          <button style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', background: `linear-gradient(135deg, ${game.accent}, ${game.accent}cc)`, color: 'white', fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', transition: 'opacity 0.15s, transform 0.15s', boxShadow: `0 6px 24px ${game.accent}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <ShoppingCart size={16} />
            {ctaLabel}
          </button>

          <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.18)', marginTop: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {t('purchaseTerms')}
          </p>
        </div>
      </div>
    </>
  );
}
