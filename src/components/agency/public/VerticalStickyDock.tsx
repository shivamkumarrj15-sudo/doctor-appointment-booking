import type { FC } from 'react';
import { Calendar, PhoneCall, MessageSquare, Sparkles } from 'lucide-react';

interface VerticalStickyDockProps {
  onOpenAppointment: () => void;
  onOpenCallBack: () => void;
  onOpenWhatsApp: () => void;
}

export const VerticalStickyDock: FC<VerticalStickyDockProps> = ({
  onOpenAppointment,
  onOpenCallBack,
  onOpenWhatsApp,
}) => {
  return (
    <>
      {/* Desktop Vertical Sticky Dock (Right Center) */}
      <aside aria-label="Quick Actions" className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col rounded-l-2xl bg-[#0B0F17]/95 backdrop-blur-xl border-y border-l border-amber-500/30 shadow-2xl shadow-black/80 overflow-hidden divide-y divide-zinc-800">
        
        {/* 1. Appointment Button (Animated Calendar with Glow Ping) */}
        <button
          onClick={onOpenAppointment}
          className="group relative p-3.5 flex flex-col items-center justify-center text-zinc-300 hover:text-white hover:bg-amber-500/15 transition-all cursor-pointer w-22 space-y-1.5"
          title="Book 1-on-1 Strategy Consultation"
        >
          {/* Subtle animated background glow */}
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
          </span>

          <div className="relative w-7 h-7 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-amber-400 group-hover:scale-115 transition-transform duration-300" />
            <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1.5 animate-pulse" />
          </div>
          <span className="text-[10px] font-black tracking-tight text-center leading-tight group-hover:text-amber-400 transition-colors">
            Appointment
          </span>
        </button>

        {/* 2. Request Call Back Button (Animated Ringing Phone with Live Dot) */}
        <button
          onClick={onOpenCallBack}
          className="group relative p-3.5 flex flex-col items-center justify-center text-zinc-300 hover:text-white hover:bg-orange-500/15 transition-all cursor-pointer w-22 space-y-1.5"
          title="Request a Fast Phone Callback"
        >
          <div className="relative w-7 h-7 flex items-center justify-center">
            <PhoneCall className="w-5 h-5 text-orange-400 group-hover:scale-115 group-hover:rotate-12 transition-all duration-300 animate-pulse" />
          </div>
          <span className="text-[10px] font-black tracking-tight text-center leading-tight group-hover:text-orange-400 transition-colors">
            Request Call
          </span>
        </button>

        {/* 3. WhatsApp Direct Button (Animated Pulse Wave & Online Badge) */}
        <button
          onClick={onOpenWhatsApp}
          className="group relative p-3.5 flex flex-col items-center justify-center text-emerald-300 hover:text-white hover:bg-emerald-500/15 transition-all cursor-pointer w-22 space-y-1.5"
          title="Instant WhatsApp Consultation"
        >
          {/* Online status indicator */}
          <span className="absolute bottom-1 right-2 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>

          <div className="relative w-7 h-7 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-60" />
            <MessageSquare className="w-5 h-5 text-emerald-400 fill-emerald-400/30 group-hover:scale-115 group-hover:fill-emerald-400 transition-all duration-300" />
          </div>
          <span className="text-[10px] font-black tracking-tight text-center leading-tight group-hover:text-emerald-400 transition-colors">
            WhatsApp
          </span>
        </button>

      </aside>

      {/* Ergonomic Mobile Sticky Bottom Bar (Fixed at Bottom with 3 Large Thumb Touch Targets) */}
      <nav aria-label="Mobile Quick Actions" className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-[#0A0B0E]/95 backdrop-blur-xl border-t border-amber-500/30 px-3 py-2 shadow-2xl flex items-center justify-between gap-2">
        {/* 1. 1-on-1 Appointment */}
        <button
          onClick={onOpenAppointment}
          className="flex-1 py-2 px-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 active:scale-95 transition-all flex flex-col items-center justify-center relative cursor-pointer"
        >
          <span className="relative">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          </span>
          <span className="text-[10px] font-bold text-zinc-300 mt-0.5">Appointment</span>
        </button>

        {/* 2. Request Call Back */}
        <button
          onClick={onOpenCallBack}
          className="flex-1 py-2 px-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 active:scale-95 transition-all flex flex-col items-center justify-center relative cursor-pointer"
        >
          <PhoneCall className="w-4 h-4 text-orange-400" />
          <span className="text-[10px] font-bold text-zinc-300 mt-0.5">Callback</span>
        </button>

        {/* 3. WhatsApp Direct (High Prominence) */}
        <button
          onClick={onOpenWhatsApp}
          className="flex-[1.4] py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 active:scale-95 text-black font-black text-xs shadow-lg shadow-amber-500/30 transition-all flex items-center justify-center space-x-1.5 cursor-pointer relative overflow-hidden"
        >
          <span className="relative flex items-center justify-center">
            <span className="absolute w-2 h-2 rounded-full bg-emerald-400 animate-ping -top-0.5 -right-0.5" />
            <MessageSquare className="w-4 h-4 fill-black text-black" />
          </span>
          <span className="font-extrabold tracking-tight">WhatsApp</span>
        </button>
      </nav>
    </>
  );
};
