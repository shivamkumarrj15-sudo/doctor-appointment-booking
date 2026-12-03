import type { DomainDnsRecord } from '../types/platform';

export const DEFAULT_ADMIN_PASSCODE =
  (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined)?.trim() ||
  'predator-admin-2026';

export const DEFAULT_TEAM_PASSCODE =
  (import.meta.env.VITE_TEAM_PASSCODE as string | undefined)?.trim() ||
  'predator-team-2026';

export function verifyContactTeamPasscode(input: string): boolean {
  const clean = input.trim();
  return clean === DEFAULT_TEAM_PASSCODE || clean === DEFAULT_ADMIN_PASSCODE;
}

export const RECOMMENDED_DIGITALPLAT_DOMAINS = [
  'predator.qzz.io',
  'predatorhq.dpdns.org',
  'predatordigital.us.kg',
  'getpredator.qzz.io',
  'predatorlabs.xx.kg',
];

export const DEFAULT_DNS_RECORDS: DomainDnsRecord[] = [
  {
    id: 'dns-root',
    subdomain: '@',
    type: 'A',
    host: 'predator.qzz.io',
    target: '185.199.108.153',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Public Main Website',
  },
  {
    id: 'dns-contact',
    subdomain: 'contact',
    type: 'CNAME',
    host: 'contact.predator.qzz.io',
    target: 'predator.qzz.io',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Protected Contact & Customer Support Team Portal (Auth Gated)',
  },
  {
    id: 'dns-admin',
    subdomain: 'admin',
    type: 'CNAME',
    host: 'admin.predator.qzz.io',
    target: 'predator.qzz.io',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Protected Operator Admin, CRM & Ads Console (Auth Gated)',
  },
];
