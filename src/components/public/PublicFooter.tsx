import { useState } from 'react';
import type { FC } from 'react';
import { Headphones, ShieldCheck, X } from 'lucide-react';
import { DIGITALPLAT_DOMAIN } from '../../config/siteData';
import { usePublic } from '../../context/PublicContext';

const YEAR = new Date().getFullYear();

export const PublicFooter: FC = () => {
  const { subdomain, brandName, primaryDomain, departmentEmail } = usePublic();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const mainAnchors = [
    { label: 'Services & Pricing', href: '#services' },
    { label: 'Work & Process', href: '#process' },
    { label: 'About Company', href: '#about' },
    { label: 'FAQ & Reviews', href: '#faq' },
    { label: 'Customer Support', href: '#contact' },
  ];

  return (
    <footer className="bg-[#060910] border-t border-white/8 pt-12 pb-24 md:pb-12 text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:pr-20 2xl:pr-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center space-x-2">
              <img src="./brand-mark.svg" alt="" className="w-6 h-6 rounded" />
              <span className="text-sm font-extrabold text-white">
                {brandName} Digital Systems
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              Dedicated Customer Support &amp; web engineering for business websites, automated WhatsApp &amp; email workflows, and measurable digital growth.
            </p>
            <div className="text-xs font-mono text-zinc-300">{departmentEmail}</div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-200">
              Customer Support &amp; Navigation
            </div>
            {subdomain === 'main' ? (
              <ul className="grid grid-cols-2 gap-2 text-xs">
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
              Every inquiry and support question is tracked through verified resolution. Powered via {DIGITALPLAT_DOMAIN.registrarProvider}.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500">
          <span className="inline-flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>© {YEAR} {brandName} Digital Systems. All rights reserved.</span>
          </span>

          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white underline cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#101624] border border-white/15 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {legalModal === 'privacy' ? (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  {brandName} collects only the inquiry name (optional — saved as <code>unknown</code> if omitted), email address (when provided for email auto-replies), selected services, and message content needed to respond to your request.
                </p>
                <p>
                  Visitor records and internal team notes are restricted to authenticated operations portals and are never sold or shared with third-party data brokers.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  Project timelines, revision rounds, and custom domain DNS setup are documented upfront prior to starting development. Clients retain ownership of their domain and deployed website assets.
                </p>
                <p>
                  The 1–2% feedback loyalty credit applies equally to all verified 2–3 line reviews submitted with a real name regardless of positive or constructive feedback.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
