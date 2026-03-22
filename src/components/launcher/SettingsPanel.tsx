import { useState } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { useI18nContext } from '../../context/I18nContext';
import type { GameData } from '../../data/games';

interface Props {
  games: GameData[];
  settingsTab: string;
  onTabChange: (tab: string) => void;
  onClose: () => void;
  onSignOut: () => void;
}

interface ToggleProps {
  value: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ value, onChange }: ToggleProps) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        width: '40px', height: '22px', borderRadius: '11px', cursor: 'pointer',
        background: value ? 'white' : 'rgba(255,255,255,0.15)',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute', top: '3px',
        left: value ? '21px' : '3px',
        width: '16px', height: '16px', borderRadius: '50%',
        background: value ? '#0a0a0c' : 'rgba(255,255,255,0.5)',
        transition: 'left 0.2s, background 0.2s',
      }} />
    </div>
  );
}

interface RowProps {
  label: string;
  desc?: string;
  children: React.ReactNode;
}

function SettingRow({ label, desc, children }: RowProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ flex: 1, marginRight: '24px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{label}</div>
        {desc && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{desc}</div>}
      </div>
      {children}
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.3)', marginTop: '24px', marginBottom: '4px' }}>
      {label}
    </div>
  );
}

export function SettingsPanel({ games, settingsTab, onTabChange, onClose, onSignOut }: Props) {
  const { t, language, changeLanguage } = useI18nContext();
  const [closing, setClosing] = useState(false);

  // Toggle states
  const [startup, setStartup] = useState(false);
  const [minimizeToTray, setMinimizeToTray] = useState(true);
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [notifyUpdates, setNotifyUpdates] = useState(true);
  const [notifyEvents, setNotifyEvents] = useState(false);
  const [notifyFriends, setNotifyFriends] = useState(true);
  const [closeOnLaunch, setCloseOnLaunch] = useState(false);
  const [reopenOnExit, setReopenOnExit] = useState(true);
  const [verifyFiles, setVerifyFiles] = useState(false);
  const [speedLimit, setSpeedLimit] = useState(false);
  const [dlWhilePlaying, setDlWhilePlaying] = useState(true);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [autoUpdateLauncher, setAutoUpdateLauncher] = useState(true);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 280);
  };

  const tabs = [
    { id: 'general',   label: t('settingsGeneral') },
    { id: 'games',     label: t('settingsGames') },
    { id: 'downloads', label: t('settingsDownloads') },
    { id: 'account',   label: t('settingsAccount') },
    { id: 'about',     label: t('settingsAbout') },
  ];

  const panelStyle: React.CSSProperties = {
    position: 'absolute', inset: 0, zIndex: 100,
    background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    animation: closing ? 'fadeOut 0.28s ease forwards' : 'fadeIn 0.2s ease both',
  };

  const cardStyle: React.CSSProperties = {
    width: '780px', height: '560px',
    background: '#111114',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    display: 'flex',
    overflow: 'hidden',
    animation: closing ? 'popupOut 0.28s cubic-bezier(0.4,0,1,1) forwards' : 'popupIn 0.25s cubic-bezier(0.16,1,0.3,1) both',
    boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
  };

  return (
    <div style={panelStyle}>
      <div style={cardStyle}>
        {/* Sidebar nav */}
        <div style={{ width: '180px', minWidth: '180px', background: '#0d0d10', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', padding: '20px 0' }}>
          <div style={{ padding: '0 16px 16px', fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.04em' }}>
            {t('settings')}
          </div>
          {tabs.map(tab => {
            const active = settingsTab === tab.id;
            return (
              <button key={tab.id} onClick={() => onTabChange(tab.id)}
                style={{
                  width: '100%', textAlign: 'left', padding: '9px 16px',
                  fontSize: '12px', fontWeight: active ? 700 : 500,
                  color: active ? 'white' : 'rgba(255,255,255,0.45)',
                  background: active ? 'rgba(255,255,255,0.08)' : 'transparent',
                  borderLeft: active ? '2px solid white' : '2px solid transparent',
                  transition: 'background 0.15s, color 0.15s',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; }}}
              >
                {tab.label}
                {active && <ChevronRight size={12} style={{ opacity: 0.5 }} />}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'white' }}>
              {tabs.find(t => t.id === settingsTab)?.label}
            </span>
            <button onClick={handleClose}
              style={{ width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)', transition: 'background 0.15s, color 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Scrollable body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px 24px' }}>

            {/* ── GENERAL ── */}
            {settingsTab === 'general' && (
              <>
                <SectionLabel label={t('settingApplication')} />
                <SettingRow label={t('settingLanguage')} desc={t('settingLanguageDesc')}>
                  <select value={language} onChange={e => changeLanguage(e.target.value as 'en' | 'vi')}
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px', color: 'white', fontSize: '12px', padding: '5px 10px', outline: 'none' }}>
                    <option value="en" style={{ background: '#1a1a1e' }}>English</option>
                    <option value="vi" style={{ background: '#1a1a1e' }}>Tiếng Việt</option>
                  </select>
                </SettingRow>
                <SettingRow label={t('settingStartup')} desc={t('settingStartupDesc')}>
                  <Toggle value={startup} onChange={setStartup} />
                </SettingRow>
                <SettingRow label={t('settingMinimizeToTray')} desc={t('settingMinimizeToTrayDesc')}>
                  <Toggle value={minimizeToTray} onChange={setMinimizeToTray} />
                </SettingRow>
                <SettingRow label={t('settingHardwareAccel')} desc={t('settingHardwareAccelDesc')}>
                  <Toggle value={hardwareAccel} onChange={setHardwareAccel} />
                </SettingRow>

                <SectionLabel label={t('settingNotifications')} />
                <SettingRow label={t('settingGameUpdates')} desc={t('settingGameUpdatesDesc')}>
                  <Toggle value={notifyUpdates} onChange={setNotifyUpdates} />
                </SettingRow>
                <SettingRow label={t('settingEvents')} desc={t('settingEventsDesc')}>
                  <Toggle value={notifyEvents} onChange={setNotifyEvents} />
                </SettingRow>
                <SettingRow label={t('settingFriendActivity')} desc={t('settingFriendActivityDesc')}>
                  <Toggle value={notifyFriends} onChange={setNotifyFriends} />
                </SettingRow>
              </>
            )}

            {/* ── GAMES ── */}
            {settingsTab === 'games' && (
              <>
                <SectionLabel label={t('settingInstalledGames')} />
                {games.map(game => (
                  <div key={game.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {game.icon
                      ? <img src={game.icon} alt={game.name} style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} />
                      : <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)' }} />
                    }
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{game.name}</div>
                      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '1px' }}>{t('settingInstalled')}</div>
                    </div>
                  </div>
                ))}

                <SectionLabel label="Behavior" />
                <SettingRow label={t('settingCloseOnLaunch')} desc={t('settingCloseOnLaunchDesc')}>
                  <Toggle value={closeOnLaunch} onChange={setCloseOnLaunch} />
                </SettingRow>
                <SettingRow label={t('settingReopenOnExit')} desc={t('settingReopenOnExitDesc')}>
                  <Toggle value={reopenOnExit} onChange={setReopenOnExit} />
                </SettingRow>
                <SettingRow label={t('settingVerifyFiles')} desc={t('settingVerifyFilesDesc')}>
                  <Toggle value={verifyFiles} onChange={setVerifyFiles} />
                </SettingRow>
              </>
            )}

            {/* ── DOWNLOADS ── */}
            {settingsTab === 'downloads' && (
              <>
                <SectionLabel label={t('settingStorage')} />
                <SettingRow label={t('settingInstallDir')} desc={t('settingInstallDirDesc')}>
                  <button style={{ fontSize: '11px', fontWeight: 700, padding: '5px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', transition: 'background 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                  >{t('settingBrowse')}</button>
                </SettingRow>

                <SectionLabel label={t('settingNetwork')} />
                <SettingRow label={t('settingSpeedLimit')} desc={t('settingSpeedLimitDesc')}>
                  <Toggle value={speedLimit} onChange={setSpeedLimit} />
                </SettingRow>
                <SettingRow label={t('settingDownloadWhilePlaying')} desc={t('settingDownloadWhilePlayingDesc')}>
                  <Toggle value={dlWhilePlaying} onChange={setDlWhilePlaying} />
                </SettingRow>
                <SettingRow label={t('settingAutoUpdate')} desc={t('settingAutoUpdateDesc')}>
                  <Toggle value={autoUpdate} onChange={setAutoUpdate} />
                </SettingRow>
              </>
            )}

            {/* ── ACCOUNT ── */}
            {settingsTab === 'account' && (
              <>
                <SectionLabel label={t('settingSecurity')} />
                <SettingRow label={t('settingChangePassword')} desc={t('settingChangePasswordDesc')}>
                  <button style={{ fontSize: '11px', fontWeight: 700, padding: '5px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', transition: 'background 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                  >{t('settingChange')}</button>
                </SettingRow>
                <SettingRow label={t('settingTwoFactor')} desc={t('settingTwoFactorDesc')}>
                  <Toggle value={twoFactor} onChange={setTwoFactor} />
                </SettingRow>

                <SectionLabel label={t('settingSession')} />
                <SettingRow label={t('settingSignOut')} desc={t('settingSignOutDesc')}>
                  <button onClick={onSignOut}
                    style={{ fontSize: '11px', fontWeight: 700, padding: '5px 14px', borderRadius: '6px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', transition: 'background 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.25)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; }}
                  >{t('signOut')}</button>
                </SettingRow>
              </>
            )}

            {/* ── ABOUT ── */}
            {settingsTab === 'about' && (
              <>
                <SectionLabel label={t('settingSystem')} />
                <SettingRow label="NhomToong Launcher" desc="Version 0.1.0">
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>v0.1.0</span>
                </SettingRow>

                <SectionLabel label={t('settingUpdates')} />
                <SettingRow label={t('settingAutoUpdateLauncher')} desc={t('settingAutoUpdateLauncherDesc')}>
                  <Toggle value={autoUpdateLauncher} onChange={setAutoUpdateLauncher} />
                </SettingRow>
                <SettingRow label={t('settingCheckUpdate')} desc={t('settingCheckUpdateDesc')}>
                  <button style={{ fontSize: '11px', fontWeight: 700, padding: '5px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', transition: 'background 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                  >{t('settingCheckNow')}</button>
                </SettingRow>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
