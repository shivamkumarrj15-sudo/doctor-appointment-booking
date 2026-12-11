import type { DomainDnsRecord } from '../types/platform';

export const RECOMMENDED_DIGITALPLAT_DOMAINS = [
  'growthpulse.qzz.io',
  'growthpulsehq.dpdns.org',
  'growthpulsedigital.us.kg',
  'getgrowthpulse.qzz.io',
  'growthpulselabs.xx.kg',
];

export const DEFAULT_DNS_RECORDS: DomainDnsRecord[] = [
  {
    id: 'dns-root',
    subdomain: '@',
    type: 'A',
    host: 'growthpulse.qzz.io',
    target: '185.199.108.153',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Public Main Website',
  },
  {
    id: 'dns-contact',
    subdomain: 'contact',
    type: 'CNAME',
    host: 'contact.growthpulse.qzz.io',
    target: 'growthpulse.qzz.io',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Authenticated Contact & Customer Support CRM Portal (Supabase Auth)',
  },
  {
    id: 'dns-admin',
    subdomain: 'admin',
    type: 'CNAME',
    host: 'admin.growthpulse.qzz.io',
    target: 'growthpulse.qzz.io',
    sslStatus: 'TLS 1.3 Active',
    purpose: 'Authenticated Admin CRM, SLA & Operations Console (Supabase Auth)',
  },
];
