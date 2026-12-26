import type { PageHealth, PageMeta, RequestRecord } from '../types';
import { usePageData } from '../hooks/usePageData';
import { assessSite } from '../siteSafety';
import { HealthTab } from './HealthTab';
import { MetaTab } from './MetaTab';
import { SafetyTab } from './SafetyTab';

const Notice = ({ loading }: { loading: boolean }) => (
  <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
    {loading ? 'Reading the page…' : "NetSpy can't read this page. Reload it and try again. Browser pages can't be inspected."}
  </div>
);

export const PageMetaTab = ({ origin }: { origin: string }) => {
  const { data, loading } = usePageData<PageMeta>('GET_PAGE_META', origin);
  return data ? <MetaTab seo={data} /> : <Notice loading={loading} />;
};

export const PageHealthTab = ({ origin }: { origin: string }) => {
  const { data, loading } = usePageData<PageHealth>('GET_HEALTH', origin);
  return data ? <HealthTab metrics={data} /> : <Notice loading={loading} />;
};

export const PageSafetyTab = ({ origin, records, shield }: { origin: string; records: RequestRecord[]; shield: boolean }) => {
  const { data: links } = usePageData<string[]>('GET_PAGE_LINKS', origin);
  return <SafetyTab safety={assessSite(origin, records, links ?? [], shield)} />;
};
