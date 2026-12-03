import type { FC } from 'react';
import { ArrowLeft, Mail, Sparkles } from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import { buildSubdomainLink } from '../../utils/integrations';

const SUBDOMAIN_LABELS: Record<'contact', string> = {
  contact: 'Customer Support & Contact Team Desk',
};

export const PublicNavbar: FC = () => {
  const {
    subdomain,
    brandName,
    primaryDomain,
    selectedServices,
    openEmailInquiry,
  } = usePublic();

  const homeUrl =
    subdomain === 'main'
      ? '#top'
      : buildSubdomainLink('main', 'index.html', primaryDomain);

  return (
    <header className="sticky top-0 z-40 bg-[#090D16]/94 backdrop-blur-xl border-b border-white/8">
      <div className="bg-emerald-500/[0.06] border-b border-emerald-500/15 px-4 py-1 text-center">
        <p className="text-[11px] font-medium text-zinc-200 tracking-wide inline-flex items-center justify-center gap-1.5">
          <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>
            Share honest feedback (2–3 lines, any rating) to unlock a 1–2% loyalty credit on your project.
          </span>
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3 shrink-0">
          <a href={homeUrl} className="flex items-center space-x-2.5 group">
            <img
              src="./brand-mark.svg"
              alt={`${brandName} logo`}
              className="w-7 h-7 rounded-md group-hover:opacity-90 transition-opacity"
            />
            <span className="text-sm font-extrabold tracking-tight text-white">
              {brandName}
            </span>
          </a>

          {subdomain === 'contact' && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/25 text-[11px] font-mono text-emerald-300">
              {SUBDOMAIN_LABELS.contact}
            </span>
          )}
        </div>

        {subdomain === 'main' ? (
          <nav className="hidden md:flex items-center space-x-5 text-xs font-medium text-zinc-400">
            <a href="#services" className="hover:text-white transition-colors">
              Services &amp; Pricing
            </a>
            <a href="#process" className="hover:text-white transition-colors">
              Process
            </a>
            <a href="#work" className="hover:text-white transition-colors">
              Work
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#reviews" className="hover:text-white transition-colors">
              Reviews
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </nav>
        ) : (
          <a
            href={homeUrl}
            className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Main Website</span>
          </a>
        )}

        <button
          type="button"
          onClick={openEmailInquiry}
          className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black font-extrabold text-xs inline-flex items-center space-x-1.5 transition-all hover:scale-[1.02] cursor-pointer shrink-0"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>
            {selectedServices.length > 0
              ? `Instant Inquiry (${selectedServices.length})`
              : 'Get Quote'}
          </span>
        </button>
      </div>
    </header>
  );
};
