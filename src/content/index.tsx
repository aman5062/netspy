// Content script - Background tasks only (console capture, metadata extraction)
// UI widget has been removed as per user request.

import { readPageHealth, readPageMeta } from './pageInfo';

// ── Console log capture ───────────────────────────────────────────────────────

interface LogEntry {
  level: 'log' | 'warn' | 'error' | 'info';
  message: string;
  timestamp: number;
}

const capturedLogs: LogEntry[] = [];
const MAX_LOGS = 200;

(['log', 'warn', 'error', 'info'] as const).forEach(level => {
  const original = console[level].bind(console);
  console[level] = (...args: unknown[]) => {
    original(...args);
    capturedLogs.push({
      level,
      message: args.map(a => {
        try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
        catch { return String(a); }
      }).join(' '),
      timestamp: Date.now(),
    });
    if (capturedLogs.length > MAX_LOGS) capturedLogs.shift();
  };
});

// ── Message handler ───────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_PAGE_LINKS') {
    const links: string[] = [];
    document.querySelectorAll('a[href]').forEach(el => {
      const href = (el as HTMLAnchorElement).href;
      if (href) links.push(href);
    });
    sendResponse(links);
    return true;
  }

  if (message.type === 'GET_CONSOLE_LOGS') {
    sendResponse([...capturedLogs]);
    return true;
  }

  if (message.type === 'CLEAR_CONSOLE_LOGS') {
    capturedLogs.length = 0;
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === 'GET_PAGE_META') {
    sendResponse(readPageMeta(document));
    return true;
  }

  if (message.type === 'TOGGLE_OUTLINES') {
    const id = 'dev-sphere-outlines';
    let style = document.getElementById(id);
    if (style) {
      style.remove();
      sendResponse({ active: false });
    } else {
      style = document.createElement('style');
      style.id = id;
      style.textContent = '* { outline: 1px solid rgba(255,0,0,0.3) !important; }';
      document.head.appendChild(style);
      sendResponse({ active: true });
    }
    return true;
  }

  if (message.type === 'CLEAR_STORAGE') {
    localStorage.clear();
    sessionStorage.clear();
    // Cookies can only be cleared for the current domain via document.cookie
    document.cookie.split(';').forEach(c => {
      document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
    });
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === 'GET_HEALTH') {
    sendResponse(readPageHealth(document));
    return true;
  }
});

