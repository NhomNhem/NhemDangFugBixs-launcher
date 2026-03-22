import { useState, useEffect } from 'react';
import type { NewsItem } from '../../data/games';

interface NewsTabProps {
  news: NewsItem[];
  gameId: string;
  onSelectNews: (item: NewsItem) => void;
}

export function NewsTab({ news, gameId, onSelectNews }: NewsTabProps) {
  const featuredNews = news.filter(n => n.featured || n.id <= 4);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideHovered, setSlideHovered] = useState(false);
  const safeIndex = Math.min(slideIndex, Math.max(0, featuredNews.length - 1));

  useEffect(() => {
    setSlideIndex(0);
  }, [gameId]);

  useEffect(() => {
    if (featuredNews.length === 0) return;
    const t = setInterval(() => setSlideIndex(i => (i + 1) % featuredNews.length), 4000);
    return () => clearInterval(t);
  }, [featuredNews.length, gameId]);

  return (
    <div key="news" style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px' }}>
      {/* Header */}
      <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.4)' }}>
          Latest News
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['All', 'Update', 'Event', 'Dev Blog'].map((f, i) => (
            <span key={f} style={{
              padding: '3px 10px', borderRadius: '4px', fontSize: '9px', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer',
              background: i === 0 ? 'white' : 'rgba(255,255,255,0.06)',
              color: i === 0 ? 'black' : 'rgba(255,255,255,0.5)',
              border: '1px solid rgba(255,255,255,0.1)',
              transition: 'background 0.15s, color 0.15s',
            }}
              onMouseEnter={e => { if (i !== 0) { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}}
              onMouseLeave={e => { if (i !== 0) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}}
            >{f}</span>
          ))}
        </div>
      </div>

      {/* Slideshow */}
      {featuredNews.length > 0 && (
        <div className="dash-title" style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', height: '220px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}
          onMouseEnter={() => setSlideHovered(true)}
          onMouseLeave={() => setSlideHovered(false)}
          onClick={() => onSelectNews(featuredNews[safeIndex])}
        >
          {featuredNews.map((item, idx) => (
            <div key={item.id} style={{ position: 'absolute', inset: 0, opacity: idx === safeIndex ? 1 : 0, transition: 'opacity 0.6s ease', pointerEvents: idx === safeIndex ? 'auto' : 'none' }}>
              <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(6,6,8,0.95) 0%, rgba(6,6,8,0.4) 50%, transparent 100%)' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 24px' }}>
                <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '3px', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', background: item.tagColor, color: 'white', marginBottom: '8px' }}>{item.tag}</span>
                <h2 style={{ fontSize: '18px', fontWeight: 900, lineHeight: 1.2, marginBottom: '6px', letterSpacing: '-0.02em' }}>{item.title}</h2>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, marginBottom: '8px', maxWidth: '600px' }}>{item.excerpt}</p>
                <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.date}</span>
              </div>
            </div>
          ))}
          {/* Prev/Next arrows */}
          {[{ dir: -1, side: 'left' }, { dir: 1, side: 'right' }].map(({ dir, side }) => (
            <button key={side} onClick={e => { e.stopPropagation(); setSlideIndex(i => (i + dir + featuredNews.length) % featuredNews.length); }}
              style={{
                position: 'absolute', top: '50%', [side]: '12px', transform: `translateY(-50%) ${slideHovered ? 'translateX(0)' : dir === -1 ? 'translateX(-8px)' : 'translateX(8px)'}`,
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', zIndex: 10, fontSize: '16px', lineHeight: 1,
                opacity: slideHovered ? 1 : 0,
                transition: 'opacity 0.2s ease, transform 0.2s ease, background 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.5)')}
            >{dir === -1 ? '‹' : '›'}</button>
          ))}
          {/* Dots */}
          <div style={{ position: 'absolute', bottom: '12px', right: '16px', display: 'flex', gap: '6px', zIndex: 10 }}>
            {featuredNews.map((_, idx) => (
              <div key={idx} onClick={e => { e.stopPropagation(); setSlideIndex(idx); }} style={{ width: idx === safeIndex ? '20px' : '6px', height: '6px', borderRadius: '3px', background: idx === safeIndex ? 'white' : 'rgba(255,255,255,0.3)', cursor: 'pointer', transition: 'width 0.3s ease, background 0.3s ease' }} />
            ))}
          </div>
          {/* Progress bar */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 10 }}>
            <div key={safeIndex} style={{ height: '100%', background: 'white', animation: 'slideProgress 4s linear forwards' }} />
          </div>
        </div>
      )}

      {/* Small cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        {news.filter(n => !n.featured).map((item, idx) => (
          <div key={item.id} className="dash-tags"
            onClick={() => onSelectNews(item)}
            style={{
              borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
              transition: 'border-color 0.2s, background 0.2s, transform 0.2s',
              animationDelay: `${0.1 + idx * 0.07}s`,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <div style={{ height: '100px', overflow: 'hidden' }}>
              <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.06)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
              />
            </div>
            <div style={{ padding: '12px' }}>
              <span style={{ display: 'inline-block', padding: '2px 6px', borderRadius: '3px', fontSize: '8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', background: item.tagColor, color: 'white', marginBottom: '6px' }}>{item.tag}</span>
              <p style={{ fontSize: '12px', fontWeight: 700, lineHeight: 1.35, marginBottom: '6px', color: 'rgba(255,255,255,0.9)' }}>{item.title}</p>
              <span style={{ fontSize: '9px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
