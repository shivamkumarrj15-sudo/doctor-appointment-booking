import type { FC } from 'react';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';
import type { PortalType } from '../../../utils/portalRouting';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicFooterProps {
  onNavigatePortal: (portal: PortalType) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const PublicFooter: FC<PublicFooterProps> = ({
  onNavigatePortal,
  onNavigateSection,
}) => {
  const { theme, language, t } = useThemeLanguage();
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
                  Shivam Agency
                </span>
                <span className="text-[11px] text-amber-500 font-medium">
                  {language === 'hi' ? 'श्रीगंगानगर, राजस्थान' : 'Sri Ganganagar, Rajasthan'}
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              {t('footer.brand_desc')}
            </p>
          </div>

          {/* Col 2: Services Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {t('footer.capabilities')}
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
                  {language === 'hi' ? 'पारदर्शी प्राइसिंग व प्लान्स' : 'Transparent Retainers'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Dedicated Office Contacts */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {t('footer.office_contacts')}
            </h4>
            <div className="space-y-2 text-slate-400">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="leading-snug">{AGENCY_CONFIG.address}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-mono text-white font-semibold">{AGENCY_CONFIG.phoneFormatted}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-mono text-white truncate">{AGENCY_CONFIG.supportEmail}</span>
              </div>
            </div>
          </div>

          {/* Col 4: Subdomain Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {t('footer.portals')}
            </h4>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onNavigatePortal('support')}
                className="w-full text-left p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all block group cursor-pointer"
              >
                <div className="font-bold text-white text-xs group-hover:text-amber-400">
                  🎧 {t('footer.support_portal')}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">support.shivamweb.agency</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigatePortal('admin')}
                className="w-full text-left p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all block group cursor-pointer"
              >
                <div className="font-bold text-white text-xs group-hover:text-amber-400 flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>{t('footer.admin_portal')}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">admin.shivamweb.agency (PIN: 5014)</div>
              </button>
            </div>
          </div>

        </div>

        {/* Massive Bold Brand Watermark Banner */}
        <div className="pt-8 border-t border-slate-800/80 select-none overflow-hidden">
          <div className="text-[52px] sm:text-[90px] lg:text-[130px] font-black tracking-tighter text-slate-800/40 leading-none uppercase">
            Shivam Agency
          </div>
        </div>

        {/* Legal Copyright Line */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} {AGENCY_CONFIG.legalName}. {t('footer.copyright')}</p>
          <div className="flex items-center space-x-4">
            <span>Sri Ganganagar, Rajasthan</span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">100% Inbound Lead Ready</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
