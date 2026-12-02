import { useState } from 'react';
import type { FC } from 'react';
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import { buildWhatsAppUrl } from '../../utils/integrations';

/**
 * Two cleanly separated sidebar buttons:
 * - WhatsApp: Opens WhatsApp desktop/mobile directly to the configured owner WhatsApp number
 *   while saving the lead to Admin CRM & alerting the team automatically (zero Email mixing).
 * - Email: Opens the dedicated Email-only inquiry modal.
 */
export const SideContactPanel: FC = () => {
  const {
    brandName,
    departmentWhatsApp,
    selectedServices,
    selectedRequirements,
    selectedPlan,
    openEmailInquiry,
    openWhatsAppInquiry,
    submitInquiry,
  } = usePublic();

  const [waToast, setWaToast] = useState(false);

  const waUrl = buildWhatsAppUrl(departmentWhatsApp, {
    brandName,
    services: selectedServices,
    plan: selectedPlan ? selectedPlan.toUpperCase() : null,
    requirements: selectedRequirements,
    source: 'Direct WhatsApp Sidebar',
  });

  const handleWhatsAppLog = () => {
    void submitInquiry({
      channel: 'WhatsApp',
      notes: `Direct WhatsApp launch | Plan: ${
        selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected'
      } | Services: ${selectedServices.join(', ') || 'General'}`,
    });
    setWaToast(true);
    setTimeout(() => setWaToast(false), 3800);
  };

  return (
    <>
      {waToast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold text-xs shadow-2xl flex items-center space-x-2 animate-fade-up">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>WhatsApp launched &amp; saved automatically in Admin CRM!</span>
        </div>
      )}

      {/* Desktop Right-Edge Separated Channel Sidebar */}
      <aside
        aria-label="WhatsApp and Email Quick Launchers"
        className="hidden md:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-center p-1.5 rounded-2xl bg-[#101624]/95 backdrop-blur-xl border border-white/12 shadow-2xl space-y-2"
      >
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppLog}
            title="Message directly on WhatsApp App"
            className="w-14 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex flex-col items-center space-y-1 transition-all hover:scale-[1.03]"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-[10px] font-black leading-none">WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={openWhatsAppInquiry}
            title="Send via WhatsApp"
            className="w-14 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex flex-col items-center space-y-1 transition-all hover:scale-[1.03] cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-[10px] font-black leading-none">WhatsApp</span>
          </button>
        )}

        <button
          type="button"
          onClick={openEmailInquiry}
          title="Instant Email Inquiry"
          className="w-14 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/12 text-white flex flex-col items-center space-y-1 transition-all hover:scale-[1.03] cursor-pointer"
        >
          <Mail className="w-4 h-4 text-sky-400" />
          <span className="text-[10px] font-bold leading-none">Email</span>
        </button>
      </aside>

      {/* Mobile Bottom Dual-Channel Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] bg-[#090D16]/95 backdrop-blur-xl border-t border-white/12 flex items-center gap-2">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppLog}
            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center space-x-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={openWhatsAppInquiry}
            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        )}

        <button
          type="button"
          onClick={openEmailInquiry}
          className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.08] border border-white/15 text-white font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <Mail className="w-4 h-4 text-sky-400" />
          <span>Instant Email</span>
        </button>
      </div>
    </>
  );
};
