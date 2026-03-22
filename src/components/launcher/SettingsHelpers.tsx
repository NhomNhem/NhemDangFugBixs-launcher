import { useState } from 'react';
import type React from 'react';

export function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.25)', marginBottom: '12px' }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

export function SettingsRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: desc ? '2px' : 0 }}>{label}</div>
        {desc && <div style={{ fontSize: '10px', fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{desc}</div>}
      </div>
      <div style={{ flexShrink: 0, marginLeft: '16px' }}>{children}</div>
    </div>
  );
}

export function SettingsToggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div onClick={() => setOn(v => !v)} style={{ width: '40px', height: '22px', borderRadius: '11px', background: on ? 'white' : 'rgba(255,255,255,0.12)', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '3px', left: on ? '21px' : '3px', width: '16px', height: '16px', borderRadius: '50%', background: on ? 'black' : 'rgba(255,255,255,0.4)', transition: 'left 0.2s, background 0.2s' }} />
    </div>
  );
}
