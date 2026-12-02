import type { FC } from 'react';
import { Headphones, ShieldCheck } from 'lucide-react';
import { DIGITALPLAT_DOMAIN } from '../../config/siteData';
import { usePublic } from '../../context/PublicContext';

const YEAR = new Date().getFullYear();

export const PublicFooter: FC = () => {
  const { subdomain, brandName, primaryDomain, departmentEmail } = usePublic();

  const mainAnchors = [
    { label: 'Services & Plans', href: '#services' },
    { label: 'Automation Workflow', href: '#automation-architecture' },
    { label: 'Client Reviews', href: '#reviews' },
    { label: 'Customer Support Desk', href: '#contact' },
  ];

  return (
    <footer className="bg-[#060910] border-t border-white/8 pt-12 pb-24 md:pb-12 text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:pr-20 2xl:pr-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center space-x-2">
              <img src="./brand-mark.svg" alt="" className="w-6 h-6 rounded" />
              <span className="text-sm font-extrabold text-white">{brandName}</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Dedicated Customer Support &amp; digital systems built for growing businesses — websites, Gmail &amp; WhatsApp automation, and reliable client follow-up.
            </p>
            <div className="text-xs font-mono text-zinc-300">{departmentEmail}</div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-200">
              Customer Support &amp; Links
            </div>
            {subdomain === 'main' ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {mainAnchors.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-500">
                Internal Customer Support &amp; Inquiry Handling Operations
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-200 inline-flex items-center space-x-1.5">
              <Headphones className="w-3.5 h-3.5 text-emerald-400" />
              <span>Support Commitment</span>
            </div>
            <div className="font-mono text-zinc-300">{primaryDomain}</div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Every website inquiry and support question is tracked until resolved. Powered via {DIGITALPLAT_DOMAIN.registrarProvider}.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="inline-flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>© {YEAR} {brandName}. All rights reserved.</span>
          </span>
          <span>Customer Care · Automated Confirmations · Fast Resolution</span>
        </div>
      </div>
    </footer>
  );
};
