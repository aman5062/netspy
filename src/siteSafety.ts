// Site safety: pure functions, no I/O
import { computeRiskScore } from './riskScorer';
import type { PIIFinding, RequestRecord } from './types';

export type Verdict = 'safe' | 'suspicious' | 'dangerous' | 'no data';

export interface SiteSafety {
  verdict: Verdict;
  score: number;
  piiFindings: number;
  flags: string[];
  https: boolean;
  shield: boolean;
}

const SUSPICIOUS_TLDS = new Set(['tk', 'ml', 'ga', 'cf', 'gq', 'zip', 'mov', 'top', 'click', 'country', 'kim', 'work']);

function parse(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

const isLocal = (host: string) => host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host === '[::1]';
const isIp = (host: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
const isPunycode = (host: string) => host.split('.').some((part) => part.startsWith('xn--'));
const hasSuspiciousTld = (host: string) => SUSPICIOUS_TLDS.has(host.split('.').pop() ?? '');

export function findSiteFlags(origin: string, links: string[] = []): string[] {
  const site = parse(origin);
  if (!site || !/^https?:$/.test(site.protocol)) return [];

  const flags: string[] = [];
  const host = site.hostname;
  if (!isLocal(host)) {
    if (site.protocol !== 'https:') flags.push('This site does not use HTTPS');
    if (isIp(host)) flags.push('This site uses an IP address instead of a domain name');
    if (isPunycode(host)) flags.push('The domain uses encoded characters that can imitate another site');
    if (hasSuspiciousTld(host)) flags.push(`The domain ending .${host.split('.').pop()} is often used for phishing`);
  }

  const riskyHosts = new Set(
    links
      .map(parse)
      .filter((u): u is URL => u !== null && /^https?:$/.test(u.protocol))
      .map((u) => u.hostname)
      .filter((h) => h !== host && !isLocal(h) && (isIp(h) || isPunycode(h) || hasSuspiciousTld(h))),
  );
  if (riskyHosts.size > 0) flags.push(`Links to ${riskyHosts.size} suspicious ${riskyHosts.size === 1 ? 'domain' : 'domains'}: ${[...riskyHosts].slice(0, 3).join(', ')}`);

  return flags;
}

/** Repeats of the same finding across requests count once, so busy sites are not penalised. */
export function uniqueFindings(records: RequestRecord[]): PIIFinding[] {
  const seen = new Map<string, PIIFinding>();
  for (const finding of records.flatMap((r) => r.piiFindings)) {
    seen.set([finding.type, finding.redactedPreview, finding.location, finding.fieldName].join('|'), finding);
  }
  return [...seen.values()];
}

export function assessSite(origin: string, records: RequestRecord[], links: string[] = [], shield = true): SiteSafety {
  const findings = uniqueFindings(records);
  const score = computeRiskScore(findings);
  const flags = shield ? findSiteFlags(origin, links) : [];

  let verdict: Verdict = 'safe';
  if (score >= 50) verdict = 'dangerous';
  else if (score >= 20 || flags.length > 0) verdict = 'suspicious';
  else if (records.length === 0) verdict = 'no data';

  return { verdict, score, piiFindings: findings.length, flags, https: origin.startsWith('https:'), shield };
}
