import { useState } from 'react';
import type { FC } from 'react';
import { 
  MessageSquare, 
  Mail, 
  MapPin, 
  Menu, 
  X, 
  Sun, 
  Moon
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
  const { theme, toggleTheme } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'services', label: 'Services' },
    { id: 'packages', label: 'Pricing & Retainers' },
    { id: 'ai-seo-scanner', label: 'AI SEO Scanner' },
    { id: 'bento-showcase', label: 'Case Studies' },
    { id: 'communication-hub', label: 'Contact Hub' },
    { id: 'faq', label: 'FAQ' },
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
      {/* Top Reassurance Micro-Bar (Phone Number Hidden, Address Preserved) */}
      <div className={`text-[11px] py-1.5 px-4 hidden md:block border-b transition-colors ${
        isDark ? 'bg-zinc-950 text-zinc-400 border-zinc-900' : 'bg-slate-50 text-slate-500 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span>Office: {AGENCY_CONFIG.address}</span>
            </span>
            <span className="text-zinc-600 dark:text-zinc-700">•</span>
            <span>Mon - Sat (9:30 AM - 8:00 PM IST)</span>
            <span className="text-zinc-600 dark:text-zinc-700">•</span>
            <span className="font-semibold text-amber-500">INR (India)</span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href={`mailto:${AGENCY_CONFIG.salesEmail}`}
              className="hover:underline flex items-center space-x-1 text-zinc-300"
            >
              <Mail className="w-3 h-3 text-amber-500" />
              <span>{AGENCY_CONFIG.salesEmail}</span>
            </a>
            <span className="text-zinc-600 dark:text-zinc-700">•</span>
            {/* Phone Number Hidden - Direct WhatsApp Action */}
            <button
              type="button"
              onClick={() => onOpenWhatsAppModal()}
              className="flex items-center space-x-1.5 font-bold text-amber-500 hover:text-amber-400 transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>Live WhatsApp Strategist (Click to Chat)</span>
            </button>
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
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-black font-black text-lg shadow-md group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-xl font-black tracking-tight group-hover:text-amber-500 transition-colors ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  Apex Growth Digital
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold">
                  AI SEO
                </span>
              </div>
              <p className={`text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                High-Converting Websites, Ads & CRM • Sri Ganganagar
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

          {/* Controls: Theme Toggle and Actions */}
          <div className="hidden sm:flex items-center space-x-2.5">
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
              <Mail className="w-3.5 h-3.5 text-amber-500" />
              <span>Email Proposal</span>
            </button>

            {/* WhatsApp Consultation */}
            <button
              onClick={() => onOpenWhatsAppModal()}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 text-black shadow-md shadow-amber-500/20 hover:shadow-lg transition-all flex items-center space-x-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 fill-black" />
              <span>Consult on WhatsApp</span>
            </button>
          </div>

          {/* Mobile Actions */}
          <div className="flex sm:hidden items-center space-x-2">
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border text-xs cursor-pointer ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-amber-400' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl border cursor-pointer ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
              title="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className={`sm:hidden border-b p-4 space-y-2 animate-fadeIn ${
          isDark ? 'bg-[#0B0F17] border-zinc-800' : 'bg-white border-slate-200'
        }`}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left py-3 px-3.5 rounded-xl text-sm font-bold block transition-colors ${
                isDark ? 'text-zinc-300 hover:bg-zinc-900 hover:text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-col gap-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEmailModal();
              }}
              className={`w-full py-3 rounded-xl border text-xs font-bold transition-colors ${
                isDark ? 'border-zinc-800 text-zinc-300' : 'border-slate-300 text-slate-700'
              }`}
            >
              Email Proposal
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWhatsAppModal();
              }}
              className="w-full py-3 rounded-xl bg-amber-500 text-black font-black text-xs shadow-md shadow-amber-500/20"
            >
              Consult on WhatsApp
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
