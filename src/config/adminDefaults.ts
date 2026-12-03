import type { DomainDnsRecord } from '../types/platform';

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
    purpose: 'Authenticated Contact & Customer Support CRM Portal (Supabase Auth)',
  },
  {
    id: 'dns-admin',
    subdomain: 'admin',
    type: 'CNAME',
    host: 'admin.predator.qzz.io',
    target: 'predator.qzz.io',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Authenticated Admin CRM, SLA & Operations Console (Supabase Auth)',
  },
];
