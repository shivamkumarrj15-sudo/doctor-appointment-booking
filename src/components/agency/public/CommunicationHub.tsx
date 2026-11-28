import type { FC } from 'react';
import { 
  MessageSquare, 
  Mail, 
  LifeBuoy, 
  Sparkles, 
  ArrowUpRight,
  Zap,
  Phone
} from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface CommunicationHubProps {
  onOpenWhatsAppOrder: (service?: string, pkg?: string) => void;
  onOpenEmailOrder: (service?: string, pkg?: string) => void;
  onNavigateToSupportPortal: () => void;
}

export const CommunicationHub: FC<CommunicationHubProps> = ({
  onOpenWhatsAppOrder,
  onOpenEmailOrder,
  onNavigateToSupportPortal,
}) => {
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  const handleSupportWhatsApp = () => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const msg = `Hello Apex Growth Customer Care Desk,\n\nI am an active client requiring assistance with my ongoing digital marketing retainers:\n\n📅 Date: ${today}\n⚠️ Topic: Campaign Optimization / Creative Update / Technical Assistance\n\nPlease connect me with my designated Account Strategist.`;
    const url = `https://wa.me/${AGENCY_CONFIG.supportWhatsappIntl}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <section 
      id="communication-hub" 
      className={`py-16 sm:py-20 relative overflow-hidden transition-colors border-t ${
        isDark 
          ? 'bg-[#0B0F17] text-white border-zinc-800' 
          : 'bg-slate-50 text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full text-xs font-bold tracking-wide bg-amber-500/10 border border-amber-500/30 text-amber-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Dedicated Communication Hub</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            <span>Direct Channels for </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
              New Consultations
            </span>{' '}
            <span>& Client Support</span>
          </h2>

          <p className={`text-xs sm:text-sm max-w-xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
            Zero communication bottlenecks. Direct WhatsApp routing, automated email scopes, and 24/7 SLA ticket desks.
          </p>
        </div>

        {/* 4 Cards Layout (2 Top Consultations + 2 Bottom Support) */}
        <div className="space-y-6 max-w-5xl mx-auto">
          
          {/* SECTION A: CONSULTATION & NEW ENQUIRIES */}
          <div className="space-y-2.5">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-amber-500">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Section A: New Inquiries & Strategy Consultations</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Option 1: WhatsApp Consultation */}
              <div
                onClick={() => onOpenWhatsAppOrder()}
                className={`p-6 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-5 ${
                  isDark 
                    ? 'bg-zinc-900/80 border-zinc-800 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10' 
                    : 'bg-white border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
                      <MessageSquare className="w-5 h-5 fill-emerald-500/30" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
                      ⚡ ZERO-FRICTION
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black group-hover:text-amber-500 transition-colors">
                      1. Direct WhatsApp Strategy Chat
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      Instantly opens WhatsApp with your pre-selected service, plan, and reference code. Zero mandatory form filling.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span>Connect on WhatsApp Now →</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              {/* Option 2: Email Proposal Form */}
              <div
                onClick={() => onOpenEmailOrder()}
                className={`p-6 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-5 ${
                  isDark 
                    ? 'bg-zinc-900/80 border-zinc-800 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10' 
                    : 'bg-white border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center font-bold">
                      <Mail className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold">
                      FORMAL SCOPE
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black group-hover:text-amber-500 transition-colors">
                      2. Formal Email Proposal & Scope
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      Submit your project goals to receive a customized PDF scope, strategy blueprint, and itemized quotation in 2 hours.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-bold text-amber-500">
                  <span>Request PDF Proposal →</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

            </div>
          </div>

          {/* SECTION B: EXISTING CLIENT SUPPORT & TICKETING */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-indigo-400">
              <LifeBuoy className="w-4 h-4 text-indigo-400" />
              <span>Section B: Existing Retainer Client Support & SLA Desk</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Option 3: Support WhatsApp (Phone Number Hidden) */}
              <div
                onClick={handleSupportWhatsApp}
                className={`p-6 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-5 ${
                  isDark 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-indigo-500' 
                    : 'bg-white border-slate-200 hover:border-indigo-500 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold">
                      <Phone className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                      DEDICATED LEAD
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black group-hover:text-indigo-400 transition-colors">
                      3. Dedicated Client Support WhatsApp
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      Priority direct care channel for active clients. Request rapid ad budget modifications, creative changes, or technical reviews.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-bold text-indigo-400">
                  <span>Connect with Support Lead →</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              {/* Option 4: Dedicated Ticket Desk */}
              <div
                onClick={onNavigateToSupportPortal}
                className={`p-6 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-5 ${
                  isDark 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-indigo-500' 
                    : 'bg-white border-slate-200 hover:border-indigo-500 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold">
                      <LifeBuoy className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                      SLA TRACKED
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black group-hover:text-indigo-400 transition-colors">
                      4. Client Ticket & Resolution Desk
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      Log issues across 20 distinct categories with guaranteed turnaround times and direct notifications to our engineering leads.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-bold text-indigo-400">
                  <span>Open Ticket Portal →</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
