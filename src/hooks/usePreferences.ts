import { useEffect, useState } from 'react';
import { DEFAULT_PREFERENCES, getPreferences } from '../preferences';
import type { Preferences } from '../types';

/** Current preferences, updated as soon as they change. */
export function usePreferences(): Preferences {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    const load = () => void getPreferences().then(setPrefs);
    load();
    chrome.storage.onChanged.addListener(load);
    return () => chrome.storage.onChanged.removeListener(load);
  }, []);

  return prefs;
}
