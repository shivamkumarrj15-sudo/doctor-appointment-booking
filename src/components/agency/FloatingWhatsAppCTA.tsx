import { useState } from 'react';
import type { FC } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { buildAgencyWhatsAppUrl } from '../../utils/agencyWhatsApp';

export const FloatingWhatsAppCTA: FC = () => {
  const [showTooltip, setShowTooltip] = useState(true);

  const defaultUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I visited your website and would like to get a quote for a website.'
  );

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-end gap-2">
      {/* Interactive Tooltip Bubble */}
      {showTooltip && (
        <div className="bg-white rounded-2xl p-3 shadow-xl border border-slate-200/90 text-xs text-slate-800 max-w-xs animate-in fade-in slide-in-from-bottom-2 duration-200 relative mr-1">
          <button
            onClick={() => setShowTooltip(false)}
            aria-label="Close tooltip"
            className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center text-[10px] cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-bold text-slate-900 text-xs">
              Shivam (Online)
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Need a website in Sri Ganganagar? Chat with us directly on WhatsApp!
          </p>
        </div>
      )}

      {/* Floating Button */}
      <a
        href={defaultUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shivam on WhatsApp"
        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all group relative cursor-pointer"
      >
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
        <MessageCircle className="w-7 h-7 fill-white" />
      </a>
    </div>
  );
};
