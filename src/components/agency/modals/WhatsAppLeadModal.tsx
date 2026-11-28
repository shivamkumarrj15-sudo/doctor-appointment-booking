import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { MessageSquare, ArrowRight, ShieldCheck, X, Sparkles } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES, AGENCY_PACKAGES } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface WhatsAppLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  defaultPackage?: string;
}

export const WhatsAppLeadModal: FC<WhatsAppLeadModalProps> = ({
  isOpen,
  onClose,
  defaultService,
  defaultPackage,
}) => {
  const { createWhatsAppLead } = useAgencyData();
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [selectedService, setSelectedService] = useState(defaultService || AGENCY_SERVICES[0].name);
  const [selectedPackage, setSelectedPackage] = useState(defaultPackage || AGENCY_PACKAGES[1].name);
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  // Auto-sync props when user clicks specific service or plan on the website
  useEffect(() => {
    if (defaultService) setSelectedService(defaultService);
    if (defaultPackage) setSelectedPackage(defaultPackage);
  }, [defaultService, defaultPackage, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (skipName: boolean = false) => {
    const finalName = skipName ? 'Unknown' : (name.trim() || 'Client');
    const { enquiryId, whatsappUrl } = createWhatsAppLead(finalName, selectedService, selectedPackage);
    setSubmittedEnquiryId(enquiryId);

    // Open WhatsApp in new tab
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
      setTimeout(() => {
        onClose();
        setSubmittedEnquiryId(null);
        setName('');
      }, 1200);
    }, 400);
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
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 px-6 py-5 text-black flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-black/15 flex items-center justify-center backdrop-blur-md">
              <MessageSquare className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-lg font-black">Direct WhatsApp Consultation</h3>
              <p className="text-xs font-semibold opacity-90">Auto-captured scope • Instant strategist connection</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-black/80 hover:text-black hover:bg-black/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {submittedEnquiryId ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
                <Sparkles className="w-7 h-7 animate-bounce" />
              </div>
              <h4 className="text-xl font-black">Connecting to WhatsApp...</h4>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
                Inquiry reference <span className="font-mono font-bold text-amber-500">{submittedEnquiryId}</span> has been created.
              </p>
              <div className="text-xs text-zinc-400">Opening WhatsApp chat with your selected scope.</div>
            </div>
          ) : (
            <>
              <div
                className={`border rounded-2xl p-3.5 flex items-start space-x-3 text-xs ${
                  isDark
                    ? 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p>
                  <strong>Zero-Friction Ingestion:</strong> Your selected plan and service are automatically loaded. Name is completely optional.
                </p>
              </div>

              {/* Name Input (Optional) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`text-xs sm:text-sm font-semibold ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Your Name (Optional)
                  </label>
                  <span className="text-[11px] text-zinc-400">Can leave blank</span>
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma or Brand Name"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                      : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
              </div>

              {/* Live Smart Name ID & Auto-Date Preview */}
              <div
                className={`rounded-2xl p-3.5 border text-xs flex items-center justify-between ${
                  isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <div>
                  <span className="text-[10px] text-amber-500 font-bold block uppercase tracking-wider">
                    Smart Reference Code (Auto-Generated)
                  </span>
                  <span className="font-mono font-bold text-sm">
                    {name.trim()
                      ? `${name.trim().split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'GUEST'}-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`
                      : `CLIENT-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 block">Automatic Date</span>
                  <span className="font-semibold text-xs">
                    {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Service Selection (Auto-filled) */}
              <div>
                <label className={`block text-xs sm:text-sm font-semibold mb-1.5 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Selected Service (Auto-captured)
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                    isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                  }`}
                >
                  {AGENCY_SERVICES.map((s) => (
                    <option key={s.id} value={s.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                      {s.name} (from ₹{s.startingPrice.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Package Selection (Auto-filled) */}
              <div>
                <label className={`block text-xs sm:text-sm font-semibold mb-1.5 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Selected Package / Retainer (Auto-captured)
                </label>
                <select
                  value={selectedPackage}
                  onChange={(e) => setSelectedPackage(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                    isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                  }`}
                >
                  {AGENCY_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                      {pkg.name} — {pkg.priceMonthly > 0 ? `₹${pkg.priceMonthly.toLocaleString('en-IN')}/mo` : 'Custom Scope'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-black text-sm shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>Connect on WhatsApp</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className={`w-full sm:w-auto py-3 px-4 rounded-2xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? 'border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900'
                      : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  Skip Name & Connect
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
