import { useState } from 'react';
import type { FC } from 'react';
import {
  Menu,
  X,
  MessageCircle,
  Phone,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { agencyConfig } from '../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../utils/agencyWhatsApp';

export type PageId = 'home' | 'services' | 'portfolio' | 'pricing' | 'contact';
export type SimplePageId = 'book' | 'location';

interface AgencyNavbarProps {
  activePage: SimplePageId;
  onNavigate: (page: SimplePageId) => void;
}

export const AgencyNavbar: FC<AgencyNavbarProps> = ({
  activePage,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { id: SimplePageId; label: string }[] = [
    { id: 'book', label: '1. Plan चुनें व बुक करें' },
    { id: 'location', label: '2. Office व Google Map' },
  ];

  const handleNavClick = (page: SimplePageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const defaultWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I want to get a website made for my business. Please guide me.'
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top micro-bar for local trust */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-slate-200">
              Shivam Web Agency
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">
              Kedar Chowk, Purani Abadi, Sri Ganganagar
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <a
              href={`tel:+91${agencyConfig.contact.phone}`}
              className="hover:text-white transition-colors flex items-center gap-1 font-semibold"
            >
              <Phone className="w-3 h-3 text-blue-400" />
              <span>{agencyConfig.contact.phoneFormatted}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('book')}
            className="flex items-center gap-2.5 text-left group focus:outline-hidden cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white font-black text-lg shadow-md group-hover:scale-105 transition-transform">
              S
            </div>
            <div>
              <div className="font-black text-base sm:text-lg tracking-tight text-slate-900 leading-none">
                Shivam <span className="text-blue-600">Web Agency</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1 mt-0.5">
                <span>Sri Ganganagar</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                  <ShieldCheck className="w-3 h-3 inline" /> Verified
                </span>
              </div>
            </div>
          </button>

          {/* Desktop 2 Navigation Tabs */}
          <nav className="hidden sm:flex items-center gap-2">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'text-blue-600 bg-blue-50 border border-blue-200/80 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Button */}
          <div className="flex items-center gap-2">
            <a
              href={defaultWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white px-3.5 py-2 sm:px-4 sm:py-2 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp Direct</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation"
              className="sm:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white p-3 space-y-2 shadow-lg">
          {navLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{link.label}</span>
                {isActive && <CheckCircle2 className="w-4 h-4 text-white" />}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
