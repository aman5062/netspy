/**
 * The browser tab being inspected. The dashboard opens in its own tab, so the popup passes
 * the inspected tab's id in the URL; without it, the active tab is used.
 */
export async function getTargetTab(): Promise<chrome.tabs.Tab | undefined> {
  const id = Number(new URLSearchParams(window.location.search).get('tabId'));
  if (id > 0) return chrome.tabs.get(id);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

export async function openDashboard(): Promise<void> {
  const tab = await getTargetTab().catch(() => undefined);
  const query = tab?.id ? `?tabId=${tab.id}` : '';
  window.open(chrome.runtime.getURL(`dashboard.html${query}`), '_blank');
}
