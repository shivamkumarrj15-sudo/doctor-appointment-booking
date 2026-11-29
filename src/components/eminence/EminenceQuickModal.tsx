import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { X, Send, Mail, Check, Copy, Sparkles } from 'lucide-react';
import { useEminence } from '../../context/EminenceContext';
import {
  EMINENCE_EMAILS,
  EMINENCE_PROBLEM_OPTIONS,
  EMINENCE_SERVICES,
  EMINENCE_SCOPES,
} from '../../config/eminenceData';
import type { EminenceEmailAddress } from '../../config/eminenceData';
import { buildEminenceEmailUrls } from '../../utils/eminenceEmail';

export const EminenceQuickModal: FC = () => {
  const {
    isQuickModalOpen,
    closeQuickModal,
    modalMode,
    selectedServices,
    toggleService,
    selectedScope,
    setSelectedScope,
    selectedProblemId,
    setSelectedProblemId,
  } = useEminence();

  const [name, setName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [customRecipient, setCustomRecipient] = useState<EminenceEmailAddress['id'] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isQuickModalOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isQuickModalOpen, closeQuickModal]);

  if (!isQuickModalOpen) return null;

  const selectedProblem =
    EMINENCE_PROBLEM_OPTIONS.find((p) => p.id === selectedProblemId) ||
    EMINENCE_PROBLEM_OPTIONS[0];

  const targetEmailId: EminenceEmailAddress['id'] =
    customRecipient ||
    (modalMode === 'support' && selectedProblem.targetEmail === 'contact'
      ? 'support'
      : selectedProblem.targetEmail);

  const generated = buildEminenceEmailUrls({
    name,
    clientEmail,
    selectedServices,
    selectedScope,
    problemLabel: selectedProblem.label,
    targetEmailId,
    notes,
    isSupportContext: modalMode === 'support',
    isPricingContext: modalMode === 'pricing',
  });

  const handleOpenGmail = (e: FormEvent) => {
    e.preventDefault();
    window.open(generated.gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${generated.toEmail}\nSubject: ${generated.subject}\n\n${generated.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gmail Inquiry Composer"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-zinc-950 border border-white/15 p-6 sm:p-7 shadow-2xl space-y-5 animate-fade-up">
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Instant Gmail Composer</span>
            </div>
            <h3 className="text-xl font-black text-white">
              {modalMode === 'pricing'
                ? 'Pricing & Custom Quotation via Gmail'
                : modalMode === 'support'
                ? 'Customer Support & Escalation'
                : 'Send Smart Inquiry via Gmail'}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {modalMode === 'pricing'
                ? 'Select your target scope and services — auto-generates a commercial quote discussion email.'
                : 'Zero typing hassle — select options & hit Send inside Gmail.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuickModal}
            className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleOpenGmail} className="space-y-4">
          {/* Quick Recipient Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Department Email
            </label>
            <div className="flex flex-wrap gap-1.5">
              {EMINENCE_EMAILS.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => setCustomRecipient(addr.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                    targetEmailId === addr.id
                      ? 'bg-white text-black font-bold'
                      : 'bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white'
                  }`}
                >
                  {addr.email}
                </button>
              ))}
            </div>
          </div>

          {/* Target Pricing Scope / Tier */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Target Scope / Tier (Optional)
              </label>
              {selectedScope && (
                <button
                  type="button"
                  onClick={() => setSelectedScope(null)}
                  className="text-[10px] text-zinc-400 hover:text-white underline cursor-pointer"
                >
                  Clear Tier
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {EMINENCE_SCOPES.map((scope) => {
                const isSelected = selectedScope?.name === scope.name;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() =>
                      setSelectedScope(
                        isSelected ? null : { name: scope.name, priceTag: scope.priceTag }
                      )
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black border-white shadow-md'
                        : 'bg-zinc-900/90 text-zinc-300 border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="text-[11px] font-bold truncate leading-tight">{scope.name}</div>
                    <div
                      className={`text-[10px] font-mono mt-0.5 ${
                        isSelected ? 'text-zinc-800 font-bold' : 'text-zinc-400'
                      }`}
                    >
                      {scope.priceTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Services Chips */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Services (Optional — auto-synced)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {EMINENCE_SERVICES.map((svc) => {
                const active = selectedServices.includes(svc.title);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.title)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center space-x-1 transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-black'
                        : 'bg-zinc-900 text-zinc-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    <span>{svc.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Name <span className="text-zinc-500 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Email <span className="text-zinc-500 font-normal">(Optional)</span>
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Inquiry / Problem Category
            </label>
            <select
              value={selectedProblemId}
              onChange={(e) => {
                setSelectedProblemId(e.target.value);
                setCustomRecipient(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white focus:outline-none focus:border-white"
            >
              {EMINENCE_PROBLEM_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-zinc-950">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Message <span className="text-zinc-500 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Leave empty for an auto-written professional email..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-white text-black font-black text-sm hover:bg-zinc-200 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-[0_0_25px_rgba(255,255,255,0.2)]"
          >
            <Send className="w-4 h-4" />
            <span>
              {modalMode === 'pricing'
                ? 'Open Gmail for Pricing Discussion'
                : 'Open Gmail & Send'}
            </span>
          </button>

          <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
            <a
              href={generated.mailtoUrl}
              className="hover:text-white underline flex items-center space-x-1"
            >
              <Mail className="w-3 h-3" />
              <span>Default Mail App</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="hover:text-white flex items-center space-x-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy Draft'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
