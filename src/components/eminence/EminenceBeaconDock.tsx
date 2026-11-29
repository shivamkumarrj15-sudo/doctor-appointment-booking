import type { FC } from 'react';
import { Mail, Layers, LifeBuoy, Sparkles } from 'lucide-react';
import { useEminence } from '../../context/EminenceContext';

interface EminenceBeaconDockProps {
  onNavigateSection: (id: string) => void;
}

/**
 * High-visibility eye-catching conversion & communication dock for both Desktop (right edge vertical)
 * and Mobile (ergonomic bottom sticky bar) so visitors can instantly inquire about pricing or services.
 */
export const EminenceBeaconDock: FC<EminenceBeaconDockProps> = ({
  onNavigateSection,
}) => {
  const { openQuickModal, selectedServices, selectedScope } = useEminence();

  return (
    <>
      {/* DESKTOP / TABLET: Right-Edge Floating Signal Capsule */}
      <aside
        aria-label="Quick Inquiry & Pricing Actions"
        className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center p-1.5 rounded-3xl bg-zinc-950/90 backdrop-blur-xl border border-white/20 shadow-[0_0_40px_rgba(0,0,0,0.8)] space-y-1.5 animate-fade-up"
      >
        {/* Top Live Signal Beacon */}
        <div className="px-2 py-1.5 flex flex-col items-center border-b border-white/10 w-full">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-zinc-400 mt-1">
            Live
          </span>
        </div>

        {/* Action 1: Instant Inquiry / Pricing via Gmail (Primary White Glow Trigger) */}
        <button
          type="button"
          onClick={() => openQuickModal('inquiry')}
          title="Ask Pricing or Start Project via Gmail"
          className="group relative w-12 py-2.5 px-1 rounded-2xl bg-white text-black flex flex-col items-center justify-center space-y-1 hover:bg-zinc-200 active:scale-95 transition-all cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.22)]"
        >
          {selectedServices.length > 0 && (
            <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-emerald-500 text-black text-[10px] font-black flex items-center justify-center shadow-md">
              {selectedServices.length}
            </span>
          )}
          <Mail className="w-4 h-4" />
          <span className="text-[9px] font-black leading-none tracking-tight">Inquire</span>
        </button>

        {/* Action 2: Jump to Pricing / Engagement Scopes */}
        <button
          type="button"
          onClick={() => onNavigateSection('scopes')}
          title="View Packages & Pricing Scopes"
          className="w-12 py-2.5 px-1 rounded-2xl bg-zinc-900/80 hover:bg-white/15 text-zinc-300 hover:text-white border border-white/10 flex flex-col items-center justify-center space-y-1 active:scale-95 transition-all cursor-pointer relative"
        >
          {selectedScope && (
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
          )}
          <Layers className="w-4 h-4" />
          <span className="text-[9px] font-bold leading-none">Pricing</span>
        </button>

        {/* Action 3: Quick Services Pick */}
        <button
          type="button"
          onClick={() => onNavigateSection('services')}
          title="Explore Core Services"
          className="w-12 py-2.5 px-1 rounded-2xl bg-zinc-900/80 hover:bg-white/15 text-zinc-300 hover:text-white border border-white/10 flex flex-col items-center justify-center space-y-1 active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-[9px] font-bold leading-none">Services</span>
        </button>

        {/* Action 4: Customer Support Portal */}
        <a
          href="./support.html"
          title="Open Customer Support Desk"
          className="w-12 py-2.5 px-1 rounded-2xl bg-zinc-900/80 hover:bg-white/15 text-zinc-300 hover:text-white border border-white/10 flex flex-col items-center justify-center space-y-1 active:scale-95 transition-all"
        >
          <LifeBuoy className="w-4 h-4" />
          <span className="text-[9px] font-bold leading-none">Support</span>
        </a>
      </aside>

      {/* MOBILE (Phone): Bottom High-Contrast Signal Action Dock */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] bg-zinc-950/95 backdrop-blur-xl border-t border-white/15 flex items-center gap-2 shadow-[0_-10px_30px_rgba(0,0,0,0.85)]">
        <button
          type="button"
          onClick={() => openQuickModal('inquiry')}
          className="flex-1 py-3 px-3.5 rounded-full bg-white text-black font-black text-xs flex items-center justify-center space-x-2 cursor-pointer active:scale-95 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
          </span>
          <Mail className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {selectedServices.length > 0
              ? `Ask Quote (${selectedServices.length})`
              : 'Ask Pricing / Gmail'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('scopes')}
          className="py-3 px-3.5 rounded-full bg-zinc-900 border border-white/15 text-white font-bold text-xs flex items-center justify-center space-x-1 active:scale-95 transition-transform cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Scopes</span>
        </button>

        <a
          href="./support.html"
          className="py-3 px-3.5 rounded-full bg-zinc-900 border border-white/15 text-white font-bold text-xs flex items-center justify-center space-x-1 active:scale-95 transition-transform"
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>Support</span>
        </a>
      </div>
    </>
  );
};
