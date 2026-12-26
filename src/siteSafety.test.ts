import { describe, expect, it } from 'vitest';
import { assessSite, findSiteFlags } from './siteSafety';
import type { PIIFinding, RequestRecord } from './types';

const record = (...piiFindings: PIIFinding[]) => ({ piiFindings }) as RequestRecord;
const card = (redactedPreview: string): PIIFinding => ({ type: 'credit_card', severity: 'critical', redactedPreview, location: 'body' });

describe('assessSite', () => {
  it('does not penalise a site for making many clean requests', () => {
    const result = assessSite('https://example.com', Array.from({ length: 200 }, () => record()));
    expect(result).toMatchObject({ verdict: 'safe', score: 0, piiFindings: 0, https: true });
  });

  it('counts a repeated finding once', () => {
    const result = assessSite('https://example.com', [record(card('4***1')), record(card('4***1'))]);
    expect(result).toMatchObject({ verdict: 'suspicious', score: 25, piiFindings: 1 });
  });

  it('rises to dangerous with several critical findings', () => {
    expect(assessSite('https://example.com', [record(card('4***1'), card('4***2'))])).toMatchObject({ verdict: 'dangerous', score: 50 });
  });

  it('says there is no data before any request is captured', () => {
    expect(assessSite('https://example.com', []).verdict).toBe('no data');
  });

  it('reports a site without HTTPS', () => {
    expect(assessSite('http://example.com', [record()])).toMatchObject({ verdict: 'suspicious', https: false });
  });
});

describe('findSiteFlags', () => {
  it.each(['https://example.com', 'http://localhost:3000', 'chrome://extensions', ''])('has no flags for %s', (origin) => {
    expect(findSiteFlags(origin)).toEqual([]);
  });

  it('flags IP addresses, encoded domains and risky endings', () => {
    expect(findSiteFlags('https://203.0.113.5')).toHaveLength(1);
    expect(findSiteFlags('https://xn--pple-43d.com')).toHaveLength(1);
    expect(findSiteFlags('https://login.example.tk')).toHaveLength(1);
  });

  it('groups suspicious links by domain and ignores normal ones', () => {
    const flags = findSiteFlags('https://example.com', ['https://a.tk/1', 'https://a.tk/2', 'https://github.com', 'mailto:a@b.tk', 'bad']);
    expect(flags).toEqual(['Links to 1 suspicious domain: a.tk']);
  });
});
