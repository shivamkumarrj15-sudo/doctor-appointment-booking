import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { CORE_SERVICES, REQUIREMENT_CHIPS } from '../../config/siteData';
import { usePublic } from '../../context/PublicContext';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../../utils/integrations';

export const InquiryDrawerModal: FC = () => {
  const {
    brandName,
    departmentEmail,
    departmentWhatsApp,
    inquiryModalMode,
    closeInquiry,
    selectedServices,
    toggleService,
    selectedRequirements,
    toggleRequirement,
    selectedPlan,
    submitInquiry,
  } = usePublic();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [generalInquiry, setGeneralInquiry] = useState(true);
  const [isComplaint, setIsComplaint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!inquiryModalMode) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeInquiry();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inquiryModalMode, closeInquiry]);

  if (!inquiryModalMode) return null;

  const visitorDisplay = name.trim() || 'Website Visitor';
  const planLabel = selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected';

  if (inquiryModalMode === 'whatsapp') {
    const servicesLabel =
      selectedServices.length > 0 ? selectedServices.join(', ') : 'General Inquiry';
    const waUrl = buildWhatsAppUrl(departmentWhatsApp, {
      brandName,
      name: visitorDisplay,
      services: selectedServices,
      plan: selectedPlan ? selectedPlan.toUpperCase() : null,
      requirements: selectedRequirements,
      notes: notes.trim(),
      source: 'GrowthPulse WhatsApp Direct',
    });

    const handleWaSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitting(true);
      setStatusMessage('');
      setErrorMessage('');

      const res = await submitInquiry({
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
        channel: 'WEBSITE_WHATSAPP',
        isComplaint,
        notes:
          notes.trim() || `WhatsApp inquiry | Plan: ${planLabel} | Services: ${servicesLabel}`,
        privacyConsentAccepted: true,
        honeypot,
      });

      setSubmitting(false);
      if (waUrl) {
        const linkWithTicket = buildWhatsAppUrl(departmentWhatsApp, {
          brandName,
          name: visitorDisplay,
          services: selectedServices,
          plan: selectedPlan ? selectedPlan.toUpperCase() : null,
          requirements: selectedRequirements,
          notes: notes.trim(),
          ticketNumber: res.ticketNumber,
          source: 'GrowthPulse WhatsApp Direct',
        });
        window.open(linkWithTicket || waUrl, '_blank', 'noopener,noreferrer');
      }

      setStatusMessage('Opening WhatsApp — our team will reply to you shortly!');
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="WhatsApp Direct Chat"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#101624] border border-emerald-500/35 p-6 shadow-2xl space-y-4 animate-fade-up">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-white">WhatsApp Direct</h2>
                <p className="text-[11px] text-emerald-400">
                  No email needed · Opens WhatsApp instantly
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={closeInquiry}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleWaSubmit} className="space-y-3">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="WhatsApp Number (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Quick note (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{submitting ? 'Opening WhatsApp...' : 'Send on WhatsApp'}</span>
            </button>

            {statusMessage && (
              <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-2.5">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5 flex items-start space-x-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  // Only required choice is picking at least one service/topic (default: General Inquiry)
  const isGeneralActive = generalInquiry && selectedServices.length === 0;
  const activeTopics = [
    ...(isGeneralActive ? ['General Inquiry'] : []),
    ...selectedServices,
    ...(isComplaint ? ['Support / Complaint'] : []),
  ];
  const topicsLabel = activeTopics.join(', ');

  const subject = `[${brandName}] ${topicsLabel || 'Inquiry'} — ${visitorDisplay}`;
  const body = [
    `Hello ${brandName} Team,`,
    '',
    `Topic / Service: ${topicsLabel || 'General Inquiry'}`,
    selectedPlan ? `Selected Plan: ${planLabel}` : '',
    selectedRequirements.length ? `Selected Options: ${selectedRequirements.join(', ')}` : '',
    name.trim() ? `Name: ${name.trim()}` : '',
    phone.trim() ? `Phone: ${phone.trim()}` : '',
    notes.trim() ? `Note: ${notes.trim()}` : 'Please share demo website preview, pricing & next steps.',
  ]
    .filter(Boolean)
    .join('\n');

  const gmailUrl = buildGmailComposeUrl(departmentEmail, subject, body);
  const mailtoUrl = buildMailtoUrl(departmentEmail, subject, body);

  const launchEmailFlow = async (mode: 'gmail' | 'mailto') => {
    if (submitting) return;
    setStatusMessage('');
    setErrorMessage('');

    if (activeTopics.length === 0) {
      setErrorMessage(
        'Please choose at least one service or General Inquiry above before continuing — writing details is optional.'
      );
      return;
    }

    if (mode === 'mailto') {
      window.location.href = mailtoUrl;
    } else {
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    }

    setSubmitting(true);
    await submitInquiry({
      name: name.trim() || undefined,
      phone: phone.trim() || undefined,
      channel: 'WEBSITE_EMAIL',
      isComplaint,
      notes:
        notes.trim() ||
        `${topicsLabel}${selectedPlan ? ` | Plan: ${planLabel}` : ''}${
          selectedRequirements.length ? ` | Tags: ${selectedRequirements.join(', ')}` : ''
        }`,
      privacyConsentAccepted: true,
      honeypot,
    });
    setSubmitting(false);

    setStatusMessage(
      mode === 'mailto'
        ? 'Your Mail app is opening with your message ready to send!'
        : 'Gmail is opening with your message ready — just hit Send!'
    );
    setNotes('');
  };

  const handleSendEmail = async (e: FormEvent) => {
    e.preventDefault();
    const isMobile =
      typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    await launchEmailFlow(isMobile ? 'mailto' : 'gmail');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Send Email Inquiry"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-[#101624] border border-white/15 p-6 shadow-2xl space-y-4 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center space-x-2">
              <Mail className="w-4 h-4 text-sky-400" />
              <span>Quick Email Contact</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Pick what you want to inquire about (default: General Inquiry) — writing details is optional.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={closeInquiry}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSendEmail} className="space-y-4">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
              What do you need? (Select an option — everything else is optional)
            </span>
            <div className="flex flex-wrap gap-1.5 mb-2">
              <button
                type="button"
                onClick={() => setGeneralInquiry((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 cursor-pointer ${
                  isGeneralActive
                    ? 'bg-sky-400 text-zinc-950 font-bold'
                    : 'bg-zinc-900 text-zinc-300 border border-white/10'
                }`}
              >
                {isGeneralActive && <Check className="w-3 h-3" />}
                <span>General Inquiry</span>
              </button>

              {CORE_SERVICES.map((svc) => {
                const active = selectedServices.includes(svc.title);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      toggleService(svc.title);
                      setGeneralInquiry(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 cursor-pointer ${
                      active
                        ? 'bg-emerald-500 text-zinc-950 font-bold'
                        : 'bg-zinc-900 text-zinc-300 border border-white/10'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    <span>{svc.title}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsComplaint((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 cursor-pointer ${
                  isComplaint
                    ? 'bg-amber-400 text-zinc-950 font-bold'
                    : 'bg-zinc-900 text-zinc-300 border border-white/10'
                }`}
              >
                {isComplaint && <Check className="w-3 h-3" />}
                <span>Support / Complaint</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REQUIREMENT_CHIPS.slice(0, 5).map((chip) => {
                const active = selectedRequirements.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleRequirement(chip)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                      active
                        ? 'bg-sky-500 text-zinc-950 font-bold'
                        : 'bg-white/5 text-zinc-400 hover:text-white'
                    }`}
                  >
                    + {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone / WhatsApp (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any note (optional — click Send Email without typing)"
            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white resize-none"
          />

          <div className="space-y-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-black font-black text-xs sm:text-sm inline-flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Opening Email...' : 'Send Email'}</span>
            </button>

            <button
              type="button"
              onClick={() => void launchEmailFlow('mailto')}
              className="w-full text-center text-[11px] text-zinc-400 hover:text-white underline cursor-pointer"
            >
              Gmail not opening? Click here to use Phone / Default Mail App
            </button>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-300 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
