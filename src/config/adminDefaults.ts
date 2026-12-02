import type { DomainDnsRecord } from '../types/platform';

export const DEFAULT_ADMIN_PASSCODE =
  (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined)?.trim() ||
  'predator-admin-2026';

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
    target: 'Edge Origin',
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
    purpose: 'Private Contact & Customer Support Team Subdomain (Unlisted)',
  },
  {
    id: 'dns-admin',
    subdomain: 'admin',
    type: 'CNAME',
    host: 'admin.predator.qzz.io',
    target: 'isolated-admin-origin',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Private Operator Admin, CRM & AI Ads Studio (Unlisted)',
  },
];
