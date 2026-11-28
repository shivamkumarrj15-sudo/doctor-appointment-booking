import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { Mail, CheckCircle, X, ShieldAlert } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES, AGENCY_PACKAGES, AGENCY_CONFIG } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface EmailLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  defaultPackage?: string;
}

export const EmailLeadModal: FC<EmailLeadModalProps> = ({
  isOpen,
  onClose,
  defaultService,
  defaultPackage,
}) => {
  const { createEmailLead } = useAgencyData();
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(defaultService || AGENCY_SERVICES[0].name);
  const [pkg, setPkg] = useState(defaultPackage || AGENCY_PACKAGES[1].name);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);
  const [submittedMailto, setSubmittedMailto] = useState<string | null>(null);

  useEffect(() => {
    if (defaultService) setService(defaultService);
    if (defaultPackage) setPkg(defaultPackage);
  }, [defaultService, defaultPackage, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !phone.trim()) {
      setError('Both email and phone number are required for sending formal proposals.');
      return;
    }
    setError('');

    const res = createEmailLead({
      name: name.trim() || 'Client',
      email: email.trim(),
      phone: phone.trim(),
      service,
      pkg,
      message: message.trim(),
    });

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const subject = encodeURIComponent(`[PROPOSAL REQUEST] ${service} - Ref: ${res.enquiryId}`);
    const body = encodeURIComponent(
      `Hello Apex Growth Digital Team,\n\n` +
      `I would like to request a detailed digital marketing proposal:\n\n` +
      `👤 Client: ${name.trim() || 'Client'}\n` +
      `🆔 Smart Reference Code: ${res.enquiryId}\n` +
      `📅 Timestamp: ${nowFormatted}\n` +
      `📱 Contact Phone: ${phone.trim()}\n` +
      `✉️ Email: ${email.trim()}\n` +
      `🎯 Service: ${service}\n` +
      `📦 Package Plan: ${pkg || 'Custom Plan'}\n` +
      `📝 Requirements / Brief:\n${message.trim() || 'Please share detailed scope, pricing proposal, and onboarding timeline.'}\n\n` +
      `Please connect with me at your earliest convenience.`
    );

    const generatedMailto = `mailto:${AGENCY_CONFIG.salesEmail}?subject=${subject}&body=${body}`;
    setSubmittedMailto(generatedMailto);
    setSubmittedEnquiryId(res.enquiryId);

    // Auto-trigger mail forward
    setTimeout(() => {
      window.location.href = generatedMailto;
    }, 400);
  };

  const handleResetAndClose = () => {
    setSubmittedEnquiryId(null);
    setSubmittedMailto(null);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className={`relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl border transition-colors ${
          isDark
            ? 'bg-[#0B0F17] text-white border-zinc-800'
            : 'bg-white text-zinc-900 border-zinc-200'
        }`}
      >
        {/* Header */}
        <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-lg font-black ${isDark ? 'text-white' : 'text-zinc-950'}`}>
                Request Formal Scope Proposal
              </h3>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Delivered directly to your email inbox within 2 hours
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {submittedEnquiryId ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h4 className={`text-xl font-black ${isDark ? 'text-white' : 'text-zinc-950'}`}>
                Proposal Request Ingested!
              </h4>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
                Reference ID: <span className="font-mono font-bold text-amber-500">{submittedEnquiryId}</span>
              </p>
              <p className="text-xs text-zinc-500">
                Your email client is opening with pre-formatted details. If it didn't open automatically, click below:
              </p>
              {submittedMailto && (
                <a
                  href={submittedMailto}
                  className="inline-block px-5 py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs shadow-md hover:bg-amber-600 transition-colors"
                >
                  Click Here to Dispatch Email
                </a>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className={`px-5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    isDark ? 'border-zinc-800 text-zinc-400 hover:text-white' : 'border-zinc-300 text-zinc-600 hover:text-black'
                  }`}
                >
                  Return to Website
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Your Name / Business Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikram Shekhawat (Shekhawat Stone)"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Email Address <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Mobile / WhatsApp <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                        : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Selected Service
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    {AGENCY_SERVICES.map((s) => (
                      <option key={s.id} value={s.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Selected Package
                  </label>
                  <select
                    value={pkg}
                    onChange={(e) => setPkg(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs transition-colors focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    {AGENCY_PACKAGES.map((p) => (
                      <option key={p.id} value={p.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Project Goals or Key Challenges
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your current challenges, target audience, or timeline..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-black text-sm shadow-md transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                Request Proposal (Auto Forward Email)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
