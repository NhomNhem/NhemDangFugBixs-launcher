import type { NewsItem } from '../../data/games';

interface NewsDetailProps {
  news: NewsItem;
  accent: string;
  onBack: () => void;
}

export function NewsDetail({ news, accent, onBack }: NewsDetailProps) {
  return (
    <div key={`news-detail-${news.id}`} style={{ position: 'relative', zIndex: 20, flex: 1, overflow: 'hidden auto', padding: '0 40px 32px', animation: 'dashSlideUp 0.35s cubic-bezier(0.16,1,0.3,1) both' }}>
      <div style={{ marginBottom: '20px' }}>
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '6px', padding: '6px 14px', color: 'rgba(255,255,255,0.7)',
          fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
          cursor: 'pointer', transition: 'background 0.15s, color 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
        >‹ Back to News</button>
      </div>

      <div style={{ borderRadius: '12px', overflow: 'hidden', height: '200px', marginBottom: '24px', position: 'relative', border: '1px solid rgba(255,255,255,0.08)' }}>
        <img src={news.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(6,6,8,0.7) 0%, transparent 60%)' }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '4px', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', background: news.tagColor, color: 'white' }}>{news.tag}</span>
        <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{news.date}</span>
      </div>

      <h1 style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1.2, letterSpacing: '-0.02em', marginBottom: '20px', color: 'white' }}>{news.title}</h1>
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', marginBottom: '20px' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '680px' }}>
        {news.body.split('\n\n').map((block, i) => {
          const lines = block.split('\n');
          const heading = lines[0];
          const bullets = lines.slice(1).filter(l => l.startsWith('•'));
          const isVersionBlock = /^v\d/.test(heading) && bullets.length > 0;
          if (isVersionBlock) {
            return (
              <div key={i}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: accent, marginBottom: '8px', letterSpacing: '-0.01em' }}>{heading}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {bullets.map((b, bi) => (
                    <div key={bi} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: i === 0 ? accent : 'rgba(255,255,255,0.3)', marginTop: '7px', flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', lineHeight: 1.65, color: i === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)', fontWeight: 400 }}>{b.replace(/^•\s*/, '')}</span>
                    </div>
                  ))}
                </div>
                {i < news.body.split('\n\n').length - 1 && (
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginTop: '16px' }} />
                )}
              </div>
            );
          }
          return (
            <p key={i} style={{ fontSize: '13px', lineHeight: 1.75, color: i === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.6)', fontWeight: i === 0 ? 500 : 400 }}>{block}</p>
          );
        })}
      </div>
    </div>
  );
}
