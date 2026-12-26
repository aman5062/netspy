import { useEffect, useState } from 'react';
import type { RequestRecord, Preferences } from '../types';
import { getRecordsByOrigin } from '../storage';
import { getPreferences } from '../preferences';
import { getTargetTab } from '../targetTab';

// Components
import { Shell } from '../components/Shell';
import { NetworkTab } from '../components/NetworkTab';
import { ResourceTab } from '../components/ResourceTab';
import { TesterTab } from '../components/TesterTab';
import { PageHealthTab, PageMetaTab, PageSafetyTab } from '../components/PageTabs';
import { SettingsTab } from '../components/SettingsTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('network');
  const [records, setRecords] = useState<RequestRecord[]>([]);
  const [, setPrefs] = useState<Preferences | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<RequestRecord | null>(null);
  const [origin, setOrigin] = useState<string>('');

  useEffect(() => {
    const init = async () => {
      try {
        const tab = await getTargetTab();
        if (tab?.url) {
          const u = new URL(tab.url);
          setOrigin(u.origin);
          const recs = await getRecordsByOrigin(u.origin);
          setRecords(recs);
        }
        const p = await getPreferences();
        setPrefs(p);
      } catch (e) {
        console.error('Initialization error:', e);
      }
    };
    init();
    
    // Auto-refresh interval
    const interval = setInterval(init, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Shell activeTab={activeTab} setActiveTab={setActiveTab}>
      <div style={{ paddingBottom: '100px' }}>
        {activeTab === 'network' && (
          <NetworkTab 
            records={records} 
            onSelect={setSelectedRecord} 
            selectedId={selectedRecord?.id || null} 
          />
        )}
        
        {activeTab === 'safety' && (
          <PageSafetyTab origin={origin} records={records} />
        )}

        {activeTab === 'resources' && (
          <ResourceTab 
            resources={records.map(r => ({
              url: r.url,
              type: (r.resourceType === 'image' || r.resourceType === 'script' || r.resourceType === 'stylesheet') 
                ? r.resourceType.replace('stylesheet', 'style') as any 
                : 'fetch',
              size: r.requestBody?.length || 0,
              status: r.responseStatusCode
            }))} 
          />
        )}

        {activeTab === 'meta' && (
          <PageMetaTab origin={origin} />
        )}

        {activeTab === 'tester' && <TesterTab />}

        {activeTab === 'health' && (
          <PageHealthTab origin={origin} />
        )}

        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </Shell>
  );
}
