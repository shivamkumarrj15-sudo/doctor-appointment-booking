import { useState } from 'react';
import type { FC } from 'react';
import { 
  Phone, 
  MessageSquare, 
  Mail, 
  MapPin, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Globe 
} from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicNavbarProps {
  onOpenWhatsAppModal: (service?: string, pkg?: string) => void;
  onOpenEmailModal: (service?: string, pkg?: string) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const PublicNavbar: FC<PublicNavbarProps> = ({
  onOpenWhatsAppModal,
  onOpenEmailModal,
  onNavigateSection,
}) => {
  const { theme, toggleTheme, language, toggleLanguage, t } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'services', label: t('nav.services') },
    { id: 'ai-seo-scanner', label: 'AI SEO Scanner' },
    { id: 'packages', label: t('nav.pricing') },
    { id: 'communication-hub', label: language === 'hi' ? 'संपर्क केंद्र' : 'Contact Hub' },
    { id: 'faq', label: t('nav.faq') },
  ];

  const handleNavClick = (id: string) => {
    onNavigateSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md transition-colors border-b ${
      isDark 
        ? 'bg-[#0A0B0E]/95 border-zinc-800/80 text-white' 
        : 'bg-white/95 border-slate-200/80 text-slate-900 shadow-xs'
    }`}>
      {/* Top Reassurance Micro-Bar (Lenoretech Style) */}
      <div className={`text-[11px] py-1.5 px-4 hidden md:block border-b transition-colors ${
        isDark ? 'bg-zinc-950 text-zinc-400 border-zinc-900' : 'bg-slate-50 text-slate-500 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-orange-500" />
              <span>श्रीगंगानगर लोकल ऑफिस: {AGENCY_CONFIG.address}</span>
            </span>
            <span className="text-slate-300 dark:text-zinc-700">•</span>
            <span>{t('nav.mon_sat')}</span>
            <span className="text-slate-300 dark:text-zinc-700">•</span>
            <span className="font-semibold text-orange-600 dark:text-orange-400">{t('nav.currency')}</span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href={`mailto:${AGENCY_CONFIG.salesEmail}`}
              className="hover:underline flex items-center space-x-1"
            >
              <Mail className="w-3 h-3 text-orange-500" />
              <span>{AGENCY_CONFIG.salesEmail}</span>
            </a>
            <span className="text-slate-300 dark:text-zinc-700">•</span>
            <a
              href={`tel:${AGENCY_CONFIG.phone}`}
              className="flex items-center space-x-1.5 font-bold hover:text-orange-500 transition-colors"
            >
              <Phone className="w-3 h-3 text-emerald-500" />
              <span className="font-mono">{AGENCY_CONFIG.phoneFormatted}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          
          {/* Brand Logo */}
          <div
            onClick={() => handleNavClick('hero')}
            className="cursor-pointer flex items-center space-x-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-lg shadow-md group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-xl font-black tracking-tight group-hover:text-orange-500 transition-colors ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  Shivam Agency
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-500 border border-orange-500/20 font-bold">
                  AI SEO
                </span>
              </div>
              <p className={`text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                Digital Growth & Performance Ads • Sri Ganganagar
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isDark 
                    ? 'text-zinc-300 hover:text-white hover:bg-zinc-900' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Controls: Language, Theme Toggle, and Actions */}
          <div className="hidden sm:flex items-center space-x-2.5">
            
            {/* Language Switcher Pill */}
            <button
              type="button"
              onClick={toggleLanguage}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                isDark 
                  ? 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700' 
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Switch Language (English / हिन्दी)"
            >
              <Globe className="w-3.5 h-3.5 text-orange-500" />
              <span>{language === 'en' ? 'EN' : 'हिन्दी'}</span>
            </button>

            {/* Theme Toggle Button (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark 
                  ? 'border-zinc-800 bg-zinc-900 text-amber-400 hover:bg-zinc-800' 
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-slate-800" />}
            </button>

            {/* Email Proposal */}
            <button
              onClick={() => onOpenEmailModal()}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 cursor-pointer ${
                isDark 
                  ? 'border-zinc-800 hover:border-zinc-600 text-zinc-300 hover:text-white bg-zinc-950' 
                  : 'border-slate-200 hover:border-slate-400 text-slate-700 hover:text-slate-900 bg-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-orange-500" />
              <span>{language === 'hi' ? 'ईमेल प्रपोजल' : 'Email Proposal'}</span>
            </button>

            {/* WhatsApp Consultation */}
            <button
              onClick={() => onOpenWhatsAppModal()}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md shadow-orange-500/20 hover:shadow-lg transition-all flex items-center space-x-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 fill-white" />
              <span>{t('nav.book_consult')}</span>
            </button>
          </div>

          {/* Mobile Actions */}
          <div className="flex sm:hidden items-center space-x-1.5">
            <button
              onClick={toggleLanguage}
              className="px-2 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300"
            >
              {language === 'en' ? 'EN' : 'हिन्दी'}
            </button>
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg text-xs bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-amber-400"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className={`sm:hidden border-b p-4 space-y-3 animate-fadeIn ${
          isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-slate-200'
        }`}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left py-2 px-3 rounded-lg text-sm font-semibold block ${
                isDark ? 'text-zinc-300 hover:bg-zinc-900 hover:text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEmailModal();
              }}
              className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-zinc-800 text-xs font-bold"
            >
              Email प्रपोजल
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWhatsAppModal();
              }}
              className="w-full py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs"
            >
              WhatsApp पर बात करें
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
