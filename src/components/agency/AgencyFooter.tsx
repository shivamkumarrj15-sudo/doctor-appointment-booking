import type { FC } from 'react';
import {
  MessageCircle,
  Phone,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { agencyConfig } from '../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../utils/agencyWhatsApp';
import type { SimplePageId } from './AgencyNavbar';

interface AgencyFooterProps {
  onNavigate: (page: SimplePageId) => void;
}

export const AgencyFooter: FC<AgencyFooterProps> = ({ onNavigate }) => {
  const defaultWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I would like to inquire about website development.'
  );

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white font-black text-base shadow-sm">
                S
              </div>
              <span className="font-black text-lg text-white">
                Shivam <span className="text-cyan-400">Web Agency</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sri Ganganagar's dedicated website design & development agency. High-converting mobile-first websites with automated WhatsApp lead funnels.
            </p>
          </div>

          {/* Quick Page Links */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white block">
              Quick Links
            </span>
            <div className="flex flex-col space-y-1.5 text-xs text-slate-400">
              <button
                onClick={() => onNavigate('book')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                1. Plan चुनें व बुक करें
              </button>
              <button
                onClick={() => onNavigate('location')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                2. Office Location व Google Map
              </button>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-2 text-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-white block">
              Office & WhatsApp
            </span>
            <div className="text-slate-300 space-y-1.5">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <a href={`tel:+91${agencyConfig.contact.phone}`} className="hover:text-white">
                  +91 {agencyConfig.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 fill-emerald-400" />
                <a
                  href={defaultWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 text-emerald-400 font-bold"
                >
                  WhatsApp: +91 8005844014
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Shivam Web Agency. All rights reserved.</span>
          <span className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Kedar Chowk, Sri Ganganagar</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
