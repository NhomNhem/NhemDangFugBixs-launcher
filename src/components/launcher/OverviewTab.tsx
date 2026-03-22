import { Download, Play, ShieldCheck, Monitor, FileText, ShoppingCart } from 'lucide-react';
import { StatusButton } from './StatusButton';
import type { GameData, NewsItem } from '../../data/games';
import { useI18nContext } from '../../context/I18nContext';

interface OverviewTabProps {
  game: GameData;
  gameKey: number;
  isDownloading: boolean;
  isFinished: boolean;
  isRunning: boolean;
  progress: number;
  onAction: () => void;
  onShowSysReq: () => void;
  onShowPatchNotes: () => void;
  onNavigateToPatchNotes: (news: NewsItem) => void;
}

export function OverviewTab({
  game, gameKey, isDownloading, isFinished, isRunning, progress,
  onAction, onShowSysReq, onNavigateToPatchNotes,
}: OverviewTabProps) {
  const { t, language } = useI18nContext();
  const handlePatchNotes = () => {
    if (!game.patchNotes?.length) return;
    const latest = game.patchNotes[0];
    const body = game.patchNotes.map(p =>
      `v${p.version} — ${p.date}\n${p.changes.map(c => `• ${c}`).join('\n')}`
    ).join('\n\n');
    const syntheticNews: NewsItem = {
      id: -1,
      tag: 'Patch Notes',
      tagColor: game.accent,
      title: `Patch Notes — v${latest.version}`,
      excerpt: latest.changes[0],
      date: latest.date,
      image: game.banner,
      featured: false,
      body,
    };
    onNavigateToPatchNotes(syntheticNews);
  };

  return (
    <div key={gameKey} style={{ position: 'relative', zIndex: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 56px', maxWidth: '600px' }}>
      <div className="dash-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.5)' }}>
        <ShieldCheck size={12} style={{ color: game.accent }} />
        <span>{t('certified')}</span>
      </div>

      <h1 className="dash-title" style={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', fontSize: 'clamp(40px, 6vw, 68px)', lineHeight: 0.95, letterSpacing: '-0.04em', marginBottom: '14px', wordBreak: 'break-word' }}>
        {game.name}
      </h1>

      <div className="dash-tags" style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {[t('gameGenre'), `v${game.version}`].map(tag => (
          <span key={tag} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', padding: '3px 10px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
            {tag}
          </span>
        ))}
      </div>

      <p className="dash-desc" style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.65, marginBottom: '32px', maxWidth: '480px' }}>
        {language === 'en' && game.descEn ? game.descEn : game.desc}
      </p>

      {/* Action buttons */}
      <div className="dash-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onAction}
          disabled={isDownloading || isRunning}
          style={{
            position: 'relative',
            height: '60px',
            padding: '0 40px',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 900,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            background: isRunning
              ? 'rgba(255,255,255,0.06)'
              : game.state === 'buy'
                ? `linear-gradient(135deg, ${game.accent}, ${game.accent}cc)`
                : isFinished || game.state === 'play' ? '#dc2626' : 'white',
            color: isRunning ? 'rgba(255,255,255,0.5)' : game.state === 'buy' ? 'white' : isFinished || game.state === 'play' ? 'white' : 'black',
            border: isRunning ? '1px solid rgba(255,255,255,0.1)' : 'none',
            cursor: isDownloading || isRunning ? 'default' : 'pointer',
            overflow: 'hidden',
            transition: 'transform 0.15s, box-shadow 0.15s',
            boxShadow: isRunning
              ? 'none'
              : game.state === 'buy'
                ? `0 8px 24px ${game.accent}55`
                : isFinished || game.state === 'play' ? '0 8px 24px rgba(220,38,38,0.35)' : '0 8px 24px rgba(0,0,0,0.3)',
            minWidth: '180px',
          }}
          onMouseEnter={e => { if (!isDownloading && !isRunning) e.currentTarget.style.transform = 'translateY(-2px)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          {isDownloading && (
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(220,38,38,0.3), rgba(220,38,38,0.1))', width: `${progress}%`, transition: 'width 0.3s ease', zIndex: 0 }} />
          )}
          {!isDownloading && game.state === 'install' && !isFinished && (
            <div className="btn-shimmer" style={{ position: 'absolute', inset: 0, zIndex: 1 }} />
          )}
          <span style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isRunning
              ? <>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e', animation: 'pulse 1.5s ease-in-out infinite', flexShrink: 0 }} />
                  <span>Running...</span>
                </>
              : game.state === 'buy'
                ? <><ShoppingCart size={20} /><span>{t('btnBuy')} · {(game.price / 1000).toFixed(0)}K ₫</span></>
                : isFinished || game.state === 'play'
                ? <><Play fill="currentColor" size={20} /><span>{t('btnPlay')}</span></>
                : isDownloading
                  ? <>
                      <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.2)', borderTopColor: 'black', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      <span>{t('statusDownloading')} {progress}%</span>
                    </>
                  : <><Download size={20} /><span>{t('btnInstall')}</span></>
            }
          </span>
        </button>

        <StatusButton status={game.serverStatus} />
      </div>

      <div className="dash-links" style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'color 0.15s' }}
          onClick={onShowSysReq}
          onMouseEnter={e => (e.currentTarget.style.color = 'white')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
        >
          <Monitor size={12} /><span>{t('requirements')}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'color 0.15s' }}
          onClick={handlePatchNotes}
          onMouseEnter={e => (e.currentTarget.style.color = 'white')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
        >
          <FileText size={12} /><span>{t('patchNotes')}</span>
        </div>
      </div>
    </div>
  );
}
