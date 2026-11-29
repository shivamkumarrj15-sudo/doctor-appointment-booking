import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  LifeBuoy,
  ArrowLeft,
  Send,
  Mail,
  Check,
  Copy,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  EMINENCE_EMAILS,
  EMINENCE_PROBLEM_OPTIONS,
} from '../../config/eminenceData';
import type { EminenceEmailAddress } from '../../config/eminenceData';
import { buildEminenceEmailUrls } from '../../utils/eminenceEmail';

interface EminenceSupportPortalProps {
  onBackToMain: () => void;
}

export const EminenceSupportPortal: FC<EminenceSupportPortalProps> = ({
  onBackToMain,
}) => {
  const supportOptions = EMINENCE_PROBLEM_OPTIONS.filter(
    (opt) => opt.targetEmail === 'support' || opt.targetEmail === 'complaints' || opt.targetEmail === 'totem' || opt.id === 'general-info'
  );

  const [selectedProblemId, setSelectedProblemId] = useState<string>(supportOptions[0].id);
  const [name, setName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [customTarget, setCustomTarget] = useState<EminenceEmailAddress['id'] | null>(null);
  const [copied, setCopied] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  const selectedOption =
    EMINENCE_PROBLEM_OPTIONS.find((p) => p.id === selectedProblemId) || supportOptions[0];

  const activeTargetId: EminenceEmailAddress['id'] =
    customTarget || selectedOption.targetEmail;

  const generated = buildEminenceEmailUrls({
    name,
    clientEmail,
    selectedServices: [],
    selectedScope: null,
    problemLabel: selectedOption.label,
    targetEmailId: activeTargetId,
    notes,
    isSupportContext: true,
  });

  const handleOpenGmail = (e: FormEvent) => {
    e.preventDefault();
    window.open(generated.gmailUrl, '_blank', 'noopener,noreferrer');
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 5000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${generated.toEmail}\nSubject: ${generated.subject}\n\n${generated.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-black text-xs">
              E
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Eminence Support Desk</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                  24/7 Active
                </span>
              </div>
              <div className="text-[11px] text-zinc-500 font-mono">support@eminence.com</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToMain}
            className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-zinc-200 flex items-center space-x-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Eminence</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Info & Direct Mail Directory */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-zinc-300">
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>Client Support &amp; Escalations</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Instant Issue Resolution via Gmail
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Select what issue you are facing below, optionally enter your name and email, and click Send. Gmail will open pre-addressed to the right Eminence support or complaints desk.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Direct Eminence Support &amp; Leadership Emails
              </div>
              {EMINENCE_EMAILS.map((item) => {
                const isActive = activeTargetId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCustomTarget(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-zinc-900 border-white text-white'
                        : 'bg-zinc-950 border-white/10 text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-white">{item.email}</div>
                      <div className="text-[11px] text-zinc-500">{item.description}</div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ml-2 ${
                        isActive ? 'bg-white text-black' : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {isActive ? 'Selected' : 'Route'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleOpenGmail}
              className="rounded-3xl bg-zinc-950 border border-white/15 p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-white" />
                  <span className="text-sm font-bold text-white">1-Click Support Composer</span>
                </div>
                <span className="text-xs font-mono text-emerald-400">To: {generated.toEmail}</span>
              </div>

              {/* Quick Problem Type Chips */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-2">
                  Select Your Problem / Issue Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {supportOptions.map((opt) => {
                    const active = selectedProblemId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedProblemId(opt.id);
                          setCustomTarget(null);
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-white text-black border-white font-bold'
                            : 'bg-zinc-900/80 text-zinc-300 border-white/10 hover:border-white/30'
                        }`}
                      >
                        <span className="truncate pr-2">{opt.label}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Your Name <span className="text-zinc-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Creator / Brand Name"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Your Email <span className="text-zinc-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Brief Issue Details <span className="text-zinc-500 font-normal">(Optional — leave blank if you prefer)</span>
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: paste a link or note, or leave blank and click Send via Gmail immediately."
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/15 text-base sm:text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-white resize-none"
                />
              </div>

              {activeTargetId === 'complaints' && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Routed directly to Executive Escalations (`complaints@eminence.com`).</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-white text-black font-black text-sm hover:bg-zinc-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Open Gmail &amp; Send Support Ticket</span>
              </button>

              <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
                <a
                  href={generated.mailtoUrl}
                  className="hover:text-white underline flex items-center space-x-1"
                >
                  <Mail className="w-3 h-3" />
                  <span>Open Default Mail App</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="hover:text-white flex items-center space-x-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied!' : 'Copy Support Email'}</span>
                </button>
              </div>

              {sentNotice && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs text-center">
                  Gmail opened with your support ticket pre-filled! Hit <strong>Send</strong> inside Gmail.
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
