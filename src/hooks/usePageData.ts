import { useEffect, useState } from 'react';
import { getTargetTab } from '../targetTab';

type PageMessage = 'GET_PAGE_META' | 'GET_HEALTH' | 'GET_PAGE_LINKS';

export interface PageData<T> {
  data: T | null;
  loading: boolean;
}

/** Asks the inspected page's content script for data. `data` stays null if the page can't be read. */
export function usePageData<T>(type: PageMessage, origin: string): PageData<T> {
  const [state, setState] = useState<PageData<T>>({ data: null, loading: true });

  useEffect(() => {
    let current = true;
    setState({ data: null, loading: true });
    (async () => {
      let data: T | null = null;
      try {
        const tab = await getTargetTab();
        if (tab?.id) data = ((await chrome.tabs.sendMessage(tab.id, { type })) as T) ?? null;
      } catch {
        // No content script on this page, such as a browser page or a tab opened before install.
      }
      if (current) setState({ data, loading: false });
    })();
    return () => {
      current = false;
    };
  }, [type, origin]);

  return state;
}
