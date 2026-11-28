import type { FC } from 'react';
import { Mail, MapPin, Shield, MessageSquare } from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicFooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export const PublicFooter: FC<PublicFooterProps> = ({
  onNavigateSection,
}) => {
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  return (
    <footer 
      id="contact" 
      className={`text-xs border-t transition-colors ${
        isDark ? 'bg-[#06080D] text-zinc-400 border-zinc-800' : 'bg-slate-900 text-slate-400 border-slate-800'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-md">
                S
              </div>
              <div>
                <span className="text-base font-black text-white tracking-tight block">
                  Apex Growth Digital
                </span>
                <span className="text-[11px] text-amber-500 font-medium">
                  Sri Ganganagar, Rajasthan
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              High-intent digital marketing agency engineering custom websites, AI SEO search dominance, verified Google/Meta lead generation, and operations CRM.
            </p>
          </div>

          {/* Col 2: Services Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Core Capabilities
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('ai-seo-scanner')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  AI SEO & ChatGPT Citations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  Meta & Instagram Lead Ads
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  Google Search PPC & High-Intent Ads
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  High-Converting Websites (&lt;1s Speed)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('packages')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  Transparent Retainers & Pricing
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Dedicated Office Contacts (Phone number hidden, direct WhatsApp preserved) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Office & Support Desk
            </h4>
            <div className="space-y-2 text-slate-400">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="leading-snug">{AGENCY_CONFIG.address}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`https://wa.me/918005844014`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 font-semibold hover:underline"
                >
                  Direct WhatsApp Helpdesk (Click to Chat)
                </a>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-mono text-white truncate">{AGENCY_CONFIG.salesEmail}</span>
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                GST Registered Agency • Sri Ganganagar, RJ
              </div>
            </div>
          </div>

          {/* Col 4: Enterprise Privacy & Client Support Subdomain */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Client Support & Security
            </h4>
            <p className="text-xs text-slate-400">
              Enterprise data protection with 256-bit encryption. Strict client confidentiality with private isolated workspaces.
            </p>
            <div className="space-y-2 pt-1">
              <a
                href="./support.html"
                className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <span className="font-semibold text-xs text-white group-hover:text-amber-400 transition-colors">Client Support Subdomain</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">24/7 SLA</span>
              </a>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 flex items-center space-x-2">
                <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Zero-Trust Privacy • Strict Confidentiality</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 space-y-4 sm:space-y-0">
          <div>
            © {new Date().getFullYear()} Apex Growth Digital / Shivam Web Agency. All rights reserved.
          </div>
          <div className="flex items-center space-x-6">
            <span>Kedar Chowk, Sri Ganganagar, Rajasthan</span>
            <span>•</span>
            <span className="text-slate-400">Built for Real Business ROI</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
