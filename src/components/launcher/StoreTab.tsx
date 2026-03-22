import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { GameData, StoreItem } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface StoreTabProps {
  game: GameData;
  storeCategory: string;
  selectedItem: StoreItem | null;
  onCategoryChange: (cat: string) => void;
  onSelectItem: (item: StoreItem) => void;
  onCloseDetail: () => void;
}

export function StoreTab({ game, storeCategory, selectedItem, onCategoryChange, onSelectItem, onCloseDetail }: StoreTabProps) {
  const { t } = useI18nContext();
  const [closing, setClosing] = useState(false);
  const categories = ['All', ...Array.from(new Set(game.storeItems.map(i => i.category)))];
  const filtered = game.storeItems.filter(item => storeCategory === 'All' || item.category === storeCategory);

  // Reset closing state when a new item is selected
  useEffect(() => { if (selectedItem) setClosing(false); }, [selectedItem]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onCloseDetail, 220);
  };

  return (
    <div key="store" style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px' }}>
      {/* Header */}
      <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.4)' }}>
          {t('itemShop')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '6px 14px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 6px #f59e0b' }} />
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#f59e0b', letterSpacing: '0.05em' }}>5,000 NT</span>
        </div>
      </div>

      {/* Category filter */}
      <div className="dash-title" style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <span key={cat} onClick={() => onCategoryChange(cat)} style={{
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
        {filtered.map((item, idx) => (
          <div key={item.id} className="dash-tags"
            onClick={() => onSelectItem(item)}
            style={{
              borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
              background: 'rgba(255,255,255,0.03)', border: `1px solid ${selectedItem?.id === item.id ? item.rarityColor + '80' : 'rgba(255,255,255,0.07)'}`,
              transition: 'border-color 0.2s, background 0.2s, transform 0.2s, box-shadow 0.2s',
              animationDelay: `${idx * 0.05}s`,
              position: 'relative',
              boxShadow: selectedItem?.id === item.id ? `0 0 0 1px ${item.rarityColor}40` : 'none',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = item.rarityColor + '60'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${item.rarityColor}20`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = selectedItem?.id === item.id ? item.rarityColor + '80' : 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = selectedItem?.id === item.id ? `0 0 0 1px ${item.rarityColor}40` : 'none'; }}
          >
            {item.badge && (
              <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 5, padding: '2px 6px', borderRadius: '3px', fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', background: item.badge === 'SALE' ? '#ef4444' : item.badge === 'NEW' ? '#22c55e' : '#f59e0b', color: 'white' }}>{item.badge}</div>
            )}
            <div style={{ height: '120px', overflow: 'hidden', position: 'relative' }}>
              <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
              />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40px', background: `linear-gradient(to top, ${item.rarityColor}30, transparent)` }} />
            </div>
            <div style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <span style={{ fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: item.rarityColor }}>{item.rarity}</span>
                <span style={{ fontSize: '8px', color: 'rgba(255,255,255,0.2)' }}>·</span>
                <span style={{ fontSize: '8px', fontWeight: 600, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>{item.category}</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: 700, lineHeight: 1.3, marginBottom: '10px', color: 'rgba(255,255,255,0.9)' }}>{item.name}</p>
              <button style={{ width: '100%', padding: '7px', borderRadius: '5px', border: 'none', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'background 0.15s' }}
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

      {/* Store Item Detail Panel */}
      {selectedItem && (
        <>
          <div
            onClick={handleClose}
            style={{
              position: 'absolute', inset: 0, zIndex: 40,
              background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)',
              animation: closing ? 'fadeOut 0.22s ease both' : 'dashFadeIn 0.2s ease both',
            }}
          />
          <div style={{
            position: 'absolute', top: 0, right: 0, bottom: 0, width: '320px', zIndex: 50,
            background: '#0f0f12', borderLeft: `1px solid ${selectedItem.rarityColor}30`,
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            animation: closing ? 'storeDetailOut 0.22s cubic-bezier(0.4,0,1,1) both' : 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both',
            boxShadow: `-8px 0 40px rgba(0,0,0,0.6), -1px 0 0 ${selectedItem.rarityColor}20`,
          }}>
            <div style={{ position: 'relative', height: '200px', flexShrink: 0 }}>
              <img src={selectedItem.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, #0f0f12 0%, transparent 60%)` }} />
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${selectedItem.rarityColor}15 0%, transparent 60%)` }} />
              <button onClick={handleClose} style={{ position: 'absolute', top: '12px', right: '12px', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'white'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.6)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
              ><X size={13} /></button>
              {selectedItem.badge && (
                <div style={{ position: 'absolute', top: '12px', left: '12px', padding: '3px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', background: selectedItem.badge === 'SALE' ? '#ef4444' : selectedItem.badge === 'NEW' ? '#22c55e' : '#f59e0b', color: 'white' }}>{selectedItem.badge}</div>
              )}
            </div>
            <div style={{ flex: 1, overflow: 'hidden auto', padding: '20px 24px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: selectedItem.rarityColor, boxShadow: `0 0 6px ${selectedItem.rarityColor}` }} />
                  <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: selectedItem.rarityColor }}>{selectedItem.rarity}</span>
                </div>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>·</span>
                <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>{selectedItem.category}</span>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '16px', color: 'white' }}>{selectedItem.name}</h2>
              <div style={{ height: '1px', background: `linear-gradient(to right, ${selectedItem.rarityColor}40, transparent)`, marginBottom: '16px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t('price')}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ color: '#f59e0b', fontWeight: 900, fontSize: '14px' }}>⬡</span>
                  <span style={{ fontSize: '18px', fontWeight: 900, color: 'white', letterSpacing: '-0.02em' }}>{selectedItem.price.toLocaleString()}</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)' }}>NT</span>
                </div>
              </div>
              <button style={{ width: '100%', padding: '13px', borderRadius: '8px', border: 'none', background: `linear-gradient(135deg, ${selectedItem.rarityColor}, ${selectedItem.rarityColor}cc)`, color: 'white', fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', transition: 'opacity 0.15s, transform 0.15s', boxShadow: `0 6px 20px ${selectedItem.rarityColor}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <span style={{ fontWeight: 900 }}>⬡</span>
                {selectedItem.price.toLocaleString()} NT
              </button>
              <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.18)', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {t('purchaseFinal')}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
