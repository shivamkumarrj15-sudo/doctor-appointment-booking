import { useState } from 'react';
import type { FC } from 'react';
import { ArrowUpRight, Menu, X, LifeBuoy } from 'lucide-react';
import { useEminence } from '../../context/EminenceContext';

interface EminenceNavbarProps {
  onNavigateSection: (id: string) => void;
}

export const EminenceNavbar: FC<EminenceNavbarProps> = ({ onNavigateSection }) => {
  const { selectedServices, openQuickModal } = useEminence();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'services', label: 'Services' },
    { id: 'about', label: 'About' },
    { id: 'scopes', label: 'Packages' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleLink = (id: string) => {
    onNavigateSection(id);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 pt-4 pointer-events-none">
      <div className="max-w-6xl mx-auto flex items-center justify-between pointer-events-auto">
        {/* Left Brand Mark */}
        <button
          type="button"
          onClick={() => handleLink('hero')}
          className="flex items-center space-x-2.5 px-3.5 py-2 rounded-full bg-zinc-950/80 backdrop-blur-xl border border-white/10 hover:border-white/25 transition-all cursor-pointer group"
        >
          <span className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center font-black text-xs tracking-tighter group-hover:scale-105 transition-transform">
            E
          </span>
          <span className="text-sm font-bold tracking-tight text-white">Eminence</span>
        </button>

        {/* Center Floating Glass Pill Menu */}
        <nav className="hidden md:flex items-center space-x-1 px-2 py-1.5 rounded-full bg-zinc-950/80 backdrop-blur-xl border border-white/10 shadow-2xl">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLink(item.id)}
              className="px-4 py-1.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <a
            href="./support.html"
            className="px-4 py-1.5 rounded-full text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all flex items-center space-x-1.5"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Support</span>
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2">
          {selectedServices.length > 0 && (
            <button
              type="button"
              onClick={() => openQuickModal('inquiry')}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-full bg-zinc-900/90 border border-white/20 text-[11px] font-semibold text-white hover:bg-zinc-800 transition-all cursor-pointer animate-fade-up"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{selectedServices.length} Selected</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openQuickModal('inquiry')}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-white text-black font-bold text-xs hover:bg-zinc-200 transition-all shadow-lg shadow-white/10 cursor-pointer group"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-full bg-zinc-950/90 border border-white/10 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden mt-3 max-w-6xl mx-auto p-4 rounded-3xl bg-zinc-950/95 backdrop-blur-xl border border-white/15 shadow-2xl space-y-2 pointer-events-auto animate-fade-up">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLink(item.id)}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <a
            href="./support.html"
            className="w-full flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <LifeBuoy className="w-4 h-4" />
            <span>Customer Support Portal</span>
          </a>
        </div>
      )}
    </header>
  );
};
