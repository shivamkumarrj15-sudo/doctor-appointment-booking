import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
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
    isBackendConfigured,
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
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isComplaint, setIsComplaint] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(true);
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

  const visitorDisplay = name.trim() || 'Unknown Visitor';
  const planLabel = selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected';
  const servicesLabel =
    selectedServices.length > 0 ? selectedServices.join(', ') : 'General Inquiry';

  if (inquiryModalMode === 'whatsapp') {
    const waUrl = buildWhatsAppUrl(departmentWhatsApp, {
      brandName,
      name: visitorDisplay,
      services: selectedServices,
      plan: selectedPlan ? selectedPlan.toUpperCase() : null,
      requirements: selectedRequirements,
      notes: notes.trim(),
      source: 'Predator WhatsApp Direct',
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
        notes: notes.trim() || `WhatsApp inquiry | Plan: ${planLabel} | Services: ${servicesLabel}`,
        privacyConsentAccepted: privacyConsent,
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
          source: 'Predator WhatsApp Direct',
        });
        window.open(linkWithTicket || waUrl, '_blank', 'noopener,noreferrer');
      }

      if (res.ok && res.ticketNumber) {
        setStatusMessage(
          `Saved to central CRM as Ticket ${res.ticketNumber} and launched WhatsApp.`
        );
      } else {
        setErrorMessage(
          `Not Synced to CRM (${res.error || 'Backend unreachable'}). Stored locally as Unsynced Draft for retry.`
        );
      }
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
                  No email needed · Logs CRM ticket &amp; opens WhatsApp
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
              placeholder="WhatsApp / Phone Number (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Quick note for WhatsApp..."
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{submitting ? 'Saving Ticket...' : 'Open WhatsApp & Save Ticket'}</span>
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

  const subject = `[${brandName}] ${isComplaint ? 'Support / Issue' : 'Inquiry'} — ${visitorDisplay}`;
  const body = [
    `Hello ${brandName} Team,`,
    '',
    `Name: ${visitorDisplay}`,
    email.trim() ? `Reply Email: ${email.trim()}` : '',
    phone.trim() ? `Phone: ${phone.trim()}` : '',
    `Selected Plan: ${planLabel}`,
    `Selected Services: ${servicesLabel}`,
    selectedRequirements.length ? `Requirements: ${selectedRequirements.join(', ')}` : '',
    notes.trim() ? `Message: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const gmailUrl = buildGmailComposeUrl(departmentEmail, subject, body);
  const mailtoUrl = buildMailtoUrl(departmentEmail, subject, body);

  const handleDirectMailLaunch = async (target: 'gmail' | 'mailto') => {
    const launchUrl = target === 'gmail' ? gmailUrl : mailtoUrl;
    if (target === 'gmail') {
      window.open(launchUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = launchUrl;
    }

    if (submitting) return;
    setSubmitting(true);
    setErrorMessage('');

    const res = await submitInquiry({
      name: name.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      channel: 'WEBSITE_EMAIL',
      isComplaint,
      notes:
        notes.trim() ||
        `Direct ${target === 'gmail' ? 'Gmail Compose' : 'Phone Mail'} | Plan: ${planLabel} | Services: ${servicesLabel}`,
      privacyConsentAccepted: true,
      honeypot,
    });

    setSubmitting(false);
    if (res.ok && res.ticketNumber) {
      setStatusMessage(
        `Auto-detected & saved to CRM as Ticket ${res.ticketNumber}. ${
          target === 'gmail' ? 'Gmail Compose' : 'Mail App'
        } opened.`
      );
    } else {
      setErrorMessage(
        `Mail opened, but CRM sync failed (${res.error || 'Backend unreachable'}). Stored locally for retry.`
      );
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatusMessage('');
    setErrorMessage('');

    const res = await submitInquiry({
      name: name.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      channel: 'WEBSITE_EMAIL',
      isComplaint,
      notes: notes.trim() || `Plan: ${planLabel} | Services: ${servicesLabel}`,
      privacyConsentAccepted: privacyConsent,
      honeypot,
    });

    setSubmitting(false);

    if (!res.ok || !res.ticketNumber) {
      setErrorMessage(
        `Save Failed (Not Synced to Central CRM): ${res.error || 'Database unreachable.'}`
      );
      return;
    }

    let ackNote = '';
    if (res.acknowledgementStatus === 'SENT' || res.acknowledgementStatus === 'ACCEPTED') {
      ackNote = ' Confirmation email sent to your inbox.';
    } else if (res.acknowledgementStatus === 'FAILED') {
      ackNote = ` Email confirmation failed (${res.acknowledgementError || 'retry queued'}).`;
    } else if (res.acknowledgementStatus === 'NOT_CONFIGURED') {
      ackNote = ' Outbound email provider is not connected yet; ticket is queued in CRM.';
    }

    setStatusMessage(`Saved Successfully — Ticket ${res.ticketNumber}.${ackNote}`);
    setNotes('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instant Email Inquiry"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-[#101624] border border-white/15 p-6 shadow-2xl space-y-4 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center space-x-2">
              <Mail className="w-4 h-4 text-sky-400" />
              <span>Central Inquiry &amp; Support Ticket</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Every verified submission creates a tracked support ticket in central CRM.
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

        <form onSubmit={handleEmailSubmit} className="space-y-4">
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
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Requirements &amp; Services
            </span>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {CORE_SERVICES.map((svc) => {
                const active = selectedServices.includes(svc.title);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.title)}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your Email"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
          </div>

          <textarea
            rows={3}
            required
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe your pricing question, website scope, complaint, or automation requirement..."
            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white resize-none"
          />

          <div className="space-y-2 text-xs text-zinc-300">
            <label className="inline-flex items-center space-x-2 cursor-pointer block">
              <input
                type="checkbox"
                checked={isComplaint}
                onChange={(e) => setIsComplaint(e.target.checked)}
                className="accent-amber-400"
              />
              <span>Mark as Customer Support / Complaint issue</span>
            </label>
            <label className="inline-flex items-center space-x-2 cursor-pointer block text-[11px] text-zinc-400">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                required
                className="accent-emerald-500"
              />
              <span>I agree to Predator storing my inquiry in CRM to respond to my request.</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-4 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-black font-black text-xs inline-flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Creating Ticket...' : 'Submit CRM Ticket'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDirectMailLaunch('gmail')}
              className="py-3 px-4 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 font-bold text-xs inline-flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Open Gmail Compose</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <button
              type="button"
              onClick={() => void handleDirectMailLaunch('mailto')}
              className="underline hover:text-white cursor-pointer"
            >
              Open Phone Mail App
            </button>
            <span className="inline-flex items-center space-x-1">
              <ShieldCheck
                className={`w-3 h-3 ${isBackendConfigured ? 'text-emerald-400' : 'text-amber-400'}`}
              />
              <span>
                {isBackendConfigured ? 'Central Supabase CRM Connected' : 'Backend Not Connected'}
              </span>
            </span>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-300 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
