import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PREFERENCES } from '../preferences';
import { assessSite } from '../siteSafety';
import type { PIIFinding } from '../types';
import { alertIfCritical } from './alerts';
import { shouldProcessRequest } from './filterLogic';

const finding = (severity: PIIFinding['severity']): PIIFinding => ({ type: 'credit_card', severity, redactedPreview: '4***1', location: 'body' });
const alertsOn = { ...DEFAULT_PREFERENCES, showNotifications: true };
const create = vi.fn();

beforeEach(() => vi.stubGlobal('chrome', { notifications: { create }, runtime: { getURL: (p: string) => p } }));
afterEach(() => {
  create.mockClear();
  vi.unstubAllGlobals();
});

it('auto-capture off stops recording', () => {
  expect(shouldProcessRequest('https://example.com', DEFAULT_PREFERENCES)).toBe(true);
  expect(shouldProcessRequest('https://example.com', { ...DEFAULT_PREFERENCES, autoCapture: false })).toBe(false);
});

it('shield off skips phishing checks', () => {
  expect(assessSite('https://login.example.tk', [], [], true).flags).toHaveLength(1);
  expect(assessSite('https://login.example.tk', [], [], false).flags).toEqual([]);
});

describe('alertIfCritical', () => {
  it('stays quiet when alerts are off, permission is missing or nothing is critical', () => {
    expect(alertIfCritical('https://off.com', [finding('critical')], DEFAULT_PREFERENCES)).toBe(false);
    expect(alertIfCritical('https://low.com', [finding('high')], alertsOn)).toBe(false);
    vi.stubGlobal('chrome', {});
    expect(alertIfCritical('https://none.com', [finding('critical')], alertsOn)).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });

  it('alerts once per site every ten minutes', () => {
    const send = (origin: string, now: number) => alertIfCritical(origin, [finding('critical')], alertsOn, now);
    expect(send('https://a.com', 0)).toBe(true);
    expect(send('https://a.com', 60_000)).toBe(false);
    expect(send('https://b.com', 60_000)).toBe(true);
    expect(send('https://a.com', 600_000)).toBe(true);
    expect(create).toHaveBeenCalledTimes(3);
  });
});
