import { useState } from 'react';
import type { FC } from 'react';
import { AlertTriangle, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import { buildWhatsAppUrl } from '../../utils/integrations';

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

  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const waUrl = buildWhatsAppUrl(departmentWhatsApp, {
    brandName,
    services: selectedServices,
    plan: selectedPlan ? selectedPlan.toUpperCase() : null,
    requirements: selectedRequirements,
    source: 'Direct WhatsApp Sidebar',
  });

  const handleWhatsAppLog = async () => {
    const res = await submitInquiry({
      channel: 'WEBSITE_WHATSAPP',
      privacyConsentAccepted: true,
      notes: `Direct WhatsApp launch | Plan: ${
        selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected'
      } | Services: ${selectedServices.join(', ') || 'General'}`,
    });

    if (res.ok && res.ticketNumber) {
      setToast({ ok: true, msg: `Ticket ${res.ticketNumber} saved & WhatsApp launched.` });
    } else {
      setToast({
        ok: false,
        msg: 'WhatsApp opened, but CRM sync failed (saved as Unsynced Draft).',
      });
    }
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <>
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 px-4 py-2.5 rounded-xl font-extrabold text-xs shadow-2xl flex items-center space-x-2 animate-fade-up ${
            toast.ok
              ? 'bg-emerald-500 text-zinc-950'
              : 'bg-amber-500 text-zinc-950'
          }`}
        >
          {toast.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      <aside
        aria-label="WhatsApp and Email Quick Launchers"
        className="hidden md:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-center p-1.5 rounded-2xl bg-[#101624]/95 backdrop-blur-xl border border-white/12 shadow-2xl space-y-2"
      >
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void handleWhatsAppLog()}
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

      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] bg-[#090D16]/95 backdrop-blur-xl border-t border-white/12 flex items-center gap-2">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void handleWhatsAppLog()}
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
