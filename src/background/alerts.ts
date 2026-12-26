// Desktop alerts for critical personal data, when the user has turned them on
import type { PIIFinding, Preferences } from '../types';

const QUIET_MS = 10 * 60 * 1000;
const lastAlert = new Map<string, number>();

/** Alerts at most once per site every ten minutes. Returns whether an alert was sent. */
export function alertIfCritical(origin: string, findings: PIIFinding[], prefs: Preferences, now = Date.now()): boolean {
  if (!prefs.showNotifications || !chrome.notifications) return false;
  if (!findings.some((f) => f.severity === 'critical')) return false;
  if (now - (lastAlert.get(origin) ?? -Infinity) < QUIET_MS) return false;

  lastAlert.set(origin, now);
  chrome.notifications.create(`netspy:${origin}`, {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icons/icon128.png'),
    title: 'Sensitive data sent',
    message: `NetSpy found critical personal data in a request from ${origin}`,
  });
  return true;
}
