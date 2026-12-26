import { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';
import { clearSiteRiskScores, DEFAULT_PREFERENCES, getPreferences, savePreferences } from '../preferences';
import { deleteAllRecords } from '../storage';
import type { Preferences } from '../types';

export const SettingsTab = () => {
  const { popConfirm, popAlert } = useModal();
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const p = await getPreferences();
      setPrefs(p);
      setIsLoading(false);
    };
    load();
  }, []);

  const update = async (next: Preferences) => {
    setPrefs(next);
    await savePreferences(next);
  };

  const toggle = async (field: keyof Preferences) => {
    if (typeof prefs[field] !== 'boolean') return;
    const next: Preferences = { ...prefs, [field]: !prefs[field] };
    // Ask first: Chrome only shows the prompt while handling the click.
    const permission =
      field === 'showNotifications' && next.showNotifications
        ? chrome.permissions.request({ permissions: ['notifications'] })
        : Promise.resolve(true);
    await update(next);
    if (!(await permission.catch(() => false))) {
      await update(prefs);
      popAlert('Alerts are off', 'Chrome needs your permission to show desktop alerts.');
    }
  };

  const handleSave = async () => {
    await savePreferences(prefs);
    popAlert('Saved', 'Your preferences have been updated.');
  };

  const handleReset = () => {
    popConfirm({
      title: 'Factory Reset?',
      message: 'This will clear all local extension preferences and captured data. This cannot be undone.',
      type: 'danger',
      confirmLabel: 'Reset Everything',
      onConfirm: async () => {
        await update(DEFAULT_PREFERENCES);
        await deleteAllRecords();
        await clearSiteRiskScores();
        popAlert('Success', 'Extension data has been purged successfully.');
      }
    }); 
  };

  if (isLoading) {
      return <div style={{ padding: '40px', textAlign: 'center' }}>Loading preferences...</div>;
  }

  const menuItems = [
    { id: 'autoCapture', label: 'Auto-capture Network', desc: 'Record network requests. Turn off to stop recording.', icon: '🛰️' },
    { id: 'enableShield', label: 'Shield Protection', desc: 'Check sites and links for signs of phishing.', icon: '🛡️' },
    { id: 'detectPII', label: 'PII Detection', desc: 'Look for personal data in new requests.', icon: '🔍' },
    { id: 'showNotifications', label: 'Desktop Alerts', desc: 'Alert when critical personal data is found in a request.', icon: '🔔' },
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Preferences</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Customize NetSpy to fit your development workflow. No server sync, all data stays local.</p>

      <div className="glass-card" style={{ padding: '0' }}>
         {menuItems.map((item, i) => (
           <div key={item.id} style={{ 
             padding: '20px 24px', 
             borderBottom: i < menuItems.length - 1 ? '1px solid var(--border-glass)' : 'none',
             display: 'flex',
             alignItems: 'center',
             justifyContent: 'space-between',
             gap: '24px'
           }}>
             <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
               <span style={{ fontSize: '24px' }}>{item.icon}</span>
               <div>
                  <div style={{ fontWeight: 700, fontSize: '16px' }}>{item.label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{item.desc}</div>
               </div>
             </div>
             
             <div 
               onClick={() => toggle(item.id as keyof Preferences)}
               style={{
                 width: '50px',
                 height: '26px',
                 borderRadius: '13px',
                 background: (prefs as any)[item.id] ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                 border: '1px solid var(--border-glass)',
                 cursor: 'pointer',
                 padding: '3px',
                 transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                 display: 'flex',
                 justifyContent: (prefs as any)[item.id] ? 'flex-end' : 'flex-start',
                 boxShadow: (prefs as any)[item.id] ? '0 0 10px rgba(59, 130, 246, 0.4)' : 'none'
               }}
             >
                <div style={{ 
                  width: '18px', 
                  height: '18px', 
                  borderRadius: '50%', 
                  background: 'white', 
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)' 
                }}></div>
             </div>
           </div>
         ))}
      </div>

      <div style={{ padding: '24px', textAlign: 'center' }}>
         <button className="btn-primary" style={{ padding: '12px 32px' }} onClick={handleSave}>Save All Changes</button>
         <button 
          className="btn-ghost" 
          style={{ padding: '12px 32px', marginLeft: '16px', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
          onClick={handleReset}
         >
           Reset All Factory Settings
         </button>
      </div>
    </div>
  );
};
