import type { FC } from 'react';
import {
  MessageCircle,
  Phone,
  MapPin,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { agencyConfig } from '../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../utils/agencyWhatsApp';
import type { PageId } from './AgencyNavbar';

interface AgencyFooterProps {
  onNavigate: (page: PageId) => void;
  onOpenAuditModal: () => void;
}

export const AgencyFooter: FC<AgencyFooterProps> = ({
  onNavigate,
  onOpenAuditModal,
}) => {
  const defaultWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I would like to inquire about website development.'
  );

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Col 1: Brand Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white font-black text-xl shadow-md">
                S
              </div>
              <div>
                <span className="font-black text-xl text-white tracking-tight">
                  Shivam <span className="text-cyan-400">Web Agency</span>
                </span>
                <span className="text-[11px] text-slate-400 block">
                  Sri Ganganagar, Rajasthan
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Sri Ganganagar's dedicated website design and development agency. We craft lightning-fast, mobile-optimized business websites with direct WhatsApp lead funnels.
            </p>

            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                ⚡ 48-Hour Delivery Available
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-emerald-400">
                📱 WhatsApp-First Architecture
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Website Pages
            </span>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-cyan-400 transition-colors text-left cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="hover:text-cyan-400 transition-colors text-left cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('portfolio')}
                  className="hover:text-cyan-400 transition-colors text-left cursor-pointer"
                >
                  Portfolio
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('pricing')}
                  className="hover:text-cyan-400 transition-colors text-left cursor-pointer"
                >
                  Pricing & Calculator
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-cyan-400 transition-colors text-left cursor-pointer"
                >
                  Contact & Map
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Services (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Solutions
            </span>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Business Websites</li>
              <li>Doctor & Clinic Portals</li>
              <li>E-Commerce Stores</li>
              <li>Ad Landing Pages</li>
              <li>Website Redesign</li>
              <li>Google PageSpeed Fix</li>
            </ul>
          </div>

          {/* Col 4: Contact & Office (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Direct Office
            </span>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan 335001
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a
                  href={`tel:+91${agencyConfig.contact.phone}`}
                  className="hover:text-white"
                >
                  {agencyConfig.contact.phoneFormatted}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 fill-emerald-400" />
                <a
                  href={defaultWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 text-emerald-400 font-bold"
                >
                  +91 8005844014 (WhatsApp)
                </a>
              </div>
              <div className="pt-2">
                <button
                  onClick={onOpenAuditModal}
                  className="w-full py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Free 10-Min Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Micro-Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} Shivam Web Agency. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Sri Ganganagar, Rajasthan</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
