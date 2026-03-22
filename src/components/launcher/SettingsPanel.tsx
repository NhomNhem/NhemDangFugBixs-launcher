import { X, Settings, Gamepad2, HardDrive, User, Info, LayoutGrid, Trash2 } from 'lucide-react';
import { SettingsSection, SettingsRow, SettingsToggle } from './SettingsHelpers';
import type { GameData } from '../../data/games';

interface SettingsPanelProps {
  games: GameData[];
  settingsTab: string;
  onTabChange: (tab: string) => void;
  onClose: () => void;
  onSignOut: () => void;
}

export function SettingsPanel({ games, settingsTab, onTabChange, onClose, onSignOut }: SettingsPanelProps) {
  const navItems = [
    { id: 'general',  label: 'General',   icon: <Settings size={14} /> },
    { id: 'games',    label: 'Games',     icon: <Gamepad2 size={14} /> },
    { id: 'download', label: 'Downloads', icon: <HardDrive size={14} /> },
    { id: 'account',  label: 'Account',   icon: <User size={14} /> },
    { id: 'about',    label: 'About',     icon: <Info size={14} /> },
  ];

  return (
    <>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)', animation: 'dashFadeIn 0.2s ease both' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '680px', zIndex: 70, background: '#0d0d10', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', animation: 'storeDetailIn 0.3s cubic-bezier(0.16,1,0.3,1) both', boxShadow: '-12px 0 60px rgba(0,0,0,0.7)', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Settings size={15} style={{ color: 'rgba(255,255,255,0.4)' }} />
            <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'white' }}>Settings</span>
          </div>
          <button onClick={onClose} style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s, color 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'white'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
          ><X size={13} /></button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left nav */}
          <div style={{ width: '200px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.06)', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {navItems.map(item => (
              <div key={item.id} onClick={() => onTabChange(item.id)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', borderRadius: '6px', cursor: 'pointer', background: settingsTab === item.id ? 'rgba(255,255,255,0.09)' : 'transparent', color: settingsTab === item.id ? 'white' : 'rgba(255,255,255,0.4)', transition: 'background 0.15s, color 0.15s', position: 'relative', overflow: 'hidden' }}
                onMouseEnter={e => { if (settingsTab !== item.id) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}}
                onMouseLeave={e => { if (settingsTab !== item.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}}
              >
                {settingsTab === item.id && <div style={{ position: 'absolute', left: 0, top: '20%', bottom: '20%', width: '2px', borderRadius: '1px', background: 'white' }} />}
                <span style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</span>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Right content */}
          <div style={{ flex: 1, overflow: 'hidden auto', padding: '24px 28px' }}>

            {settingsTab === 'general' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <SettingsSection title="Application">
                  <SettingsRow label="Language" desc="Interface display language">
                    <select style={{ background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', padding: '6px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                      <option>English</option>
                      <option>Tiếng Việt</option>
                    </select>
                  </SettingsRow>
                  <SettingsRow label="Launch on startup" desc="Start launcher when Windows boots">
                    <SettingsToggle />
                  </SettingsRow>
                  <SettingsRow label="Minimize to tray" desc="Keep running in system tray when closed">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Hardware acceleration" desc="Use GPU for launcher rendering">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                </SettingsSection>
                <SettingsSection title="Notifications">
                  <SettingsRow label="Game updates" desc="Notify when a game update is available">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Events & promotions" desc="News about in-game events and sales">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Friend activity" desc="When friends come online or start a game">
                    <SettingsToggle />
                  </SettingsRow>
                </SettingsSection>
              </div>
            )}

            {settingsTab === 'games' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <SettingsSection title="Installed Games">
                  {games.map(game => (
                    <div key={game.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: game.accent + '22', border: `1px solid ${game.accent}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <LayoutGrid size={16} style={{ color: game.accent }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: 'white', marginBottom: '2px', letterSpacing: '0.02em' }}>{game.name}</div>
                        <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>C:\Games\NhomToong\{game.id}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#22c55e', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '4px', padding: '2px 7px' }}>Installed</span>
                        <button style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.18)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.08)')}
                        ><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </SettingsSection>
                <SettingsSection title="Game Settings">
                  <SettingsRow label="Close launcher on game start" desc="Hide launcher window when a game launches">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Reopen on game exit" desc="Bring launcher back when game closes">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Verify files before launch" desc="Check game integrity on each launch">
                    <SettingsToggle />
                  </SettingsRow>
                </SettingsSection>
              </div>
            )}

            {settingsTab === 'download' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <SettingsSection title="Storage">
                  <SettingsRow label="Install directory" desc="Default location for game installations">
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '5px', padding: '5px 10px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>C:\Games\NhomToong</span>
                      <button style={{ padding: '5px 10px', borderRadius: '5px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                      >Browse</button>
                    </div>
                  </SettingsRow>
                </SettingsSection>
                <SettingsSection title="Network">
                  <SettingsRow label="Download speed limit" desc="Max bandwidth used during downloads">
                    <select style={{ background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white', padding: '6px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                      <option>Unlimited</option>
                      <option>10 MB/s</option>
                      <option>20 MB/s</option>
                      <option>50 MB/s</option>
                    </select>
                  </SettingsRow>
                  <SettingsRow label="Download while playing" desc="Allow downloads to run during gameplay">
                    <SettingsToggle />
                  </SettingsRow>
                  <SettingsRow label="Auto-update games" desc="Download updates automatically in background">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                </SettingsSection>
              </div>
            )}

            {settingsTab === 'account' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <SettingsSection title="Security">
                  <SettingsRow label="Change password" desc="Update your account password">
                    <button style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    >Change</button>
                  </SettingsRow>
                  <SettingsRow label="Two-factor authentication" desc="Add an extra layer of security">
                    <SettingsToggle />
                  </SettingsRow>
                </SettingsSection>
                <SettingsSection title="Session">
                  <SettingsRow label="Sign out" desc="Log out of your NhomToong account">
                    <button onClick={onSignOut} style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)', color: '#f87171', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.22)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.12)')}
                    >Sign Out</button>
                  </SettingsRow>
                </SettingsSection>
              </div>
            )}

            {settingsTab === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 0 24px', gap: '12px' }}>
                  <div style={{ width: '64px', height: '64px', background: 'white', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                    <span style={{ color: 'black', fontWeight: 900, fontSize: '24px', letterSpacing: '-0.02em' }}>NT</span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 900, color: 'white', letterSpacing: '-0.01em' }}>NhomToong Launcher</div>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>Version 2.0 — NT_STABLE_032026</div>
                  </div>
                </div>
                <SettingsSection title="System">
                  {[
                    { label: 'Launcher version', value: '2.0.0' },
                    { label: 'Build', value: 'NT_STABLE_032026' },
                    { label: 'Platform', value: 'Windows x64' },
                    { label: 'Tauri runtime', value: '2.x' },
                  ].map(row => (
                    <SettingsRow key={row.label} label={row.label} desc="">
                      <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>{row.value}</span>
                    </SettingsRow>
                  ))}
                </SettingsSection>
                <SettingsSection title="Updates">
                  <SettingsRow label="Auto-update launcher" desc="Download launcher updates automatically">
                    <SettingsToggle defaultOn />
                  </SettingsRow>
                  <SettingsRow label="Launcher update" desc="Check if a newer version is available">
                    <button style={{ padding: '6px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    >Check Now</button>
                  </SettingsRow>
                </SettingsSection>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
