import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { MessageSquare, ArrowRight, ShieldCheck, X, Sparkles } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES, AGENCY_PACKAGES, AGENCY_CONFIG } from '../../../config/agencyData';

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
  const [name, setName] = useState('');
  const [selectedService, setSelectedService] = useState(defaultService || AGENCY_SERVICES[0].name);
  const [selectedPackage, setSelectedPackage] = useState(defaultPackage || AGENCY_PACKAGES[1].name);
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  // Sync prop changes
  useEffect(() => {
    if (defaultService) setSelectedService(defaultService);
    if (defaultPackage) setSelectedPackage(defaultPackage);
  }, [defaultService, defaultPackage, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (skipName: boolean = false) => {
    const finalName = skipName ? 'Unknown' : (name.trim() || 'Unknown');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">WhatsApp पर डायरेक्ट बात करें</h3>
              <p className="text-xs text-emerald-100">तुरंत इन्क्वायरी • फोन नंबर पूछने की जरूरत नहीं</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            title="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {submittedEnquiryId ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Sparkles className="w-7 h-7 animate-bounce" />
              </div>
              <h4 className="text-xl font-bold text-stone-900">WhatsApp खुल रहा है...</h4>
              <p className="text-xs sm:text-sm text-stone-600">
                आपकी इन्क्वायरी <span className="font-mono font-bold text-emerald-700">{submittedEnquiryId}</span> दर्ज हो चुकी है।
              </p>
              <div className="text-xs text-stone-400">हेल्पलाइन: {AGENCY_CONFIG.phoneFormatted}</div>
            </div>
          ) : (
            <>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-start space-x-3 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Zero-Friction Ingestion:</strong> आपका नंबर WhatsApp पर अपने आप आ जाएगा। नाम डालना भी पूरी तरह ऑप्शनल है।
                </p>
              </div>

              {/* Name Input (Optional) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs sm:text-sm font-semibold text-stone-800">
                    आपका नाम (ऑप्शनल / ऐच्छिक)
                  </label>
                  <span className="text-[11px] text-stone-400">खाली छोड़ सकते हैं</span>
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="उदा. राहुल शर्मा (या खाली छोड़ दें)"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>

              {/* Live Smart Name ID & Auto-Date Preview */}
              <div className="bg-slate-900 text-white rounded-2xl p-3.5 border border-slate-800 text-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider">
                    स्मार्ट यूजर रेफरेंस कोड (Auto-Generated)
                  </span>
                  <span className="font-mono font-bold text-sm text-white">
                    {name.trim() 
                      ? `${name.trim().split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'GUEST'}-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`
                      : `GUEST-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">ऑटोमैटिक डेट</span>
                  <span className="font-semibold text-slate-200 text-xs">
                    {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Service Selection */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-stone-800 mb-1.5">
                  रुचि की सेवा (Selected Service)
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm bg-white"
                >
                  {AGENCY_SERVICES.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} (शुरुआती ₹{s.startingPrice.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Package Selection */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-stone-800 mb-1.5">
                  पसंदीदा पैकेज (Selected Package)
                </label>
                <select
                  value={selectedPackage}
                  onChange={(e) => setSelectedPackage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm bg-white"
                >
                  {AGENCY_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.name}>
                      {pkg.name} — {pkg.priceMonthly > 0 ? `₹${pkg.priceMonthly.toLocaleString('en-IN')}/माह` : 'कस्टम प्लान'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <span>WhatsApp चैट शुरू करें</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="w-full sm:w-auto py-3 px-4 rounded-2xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs sm:text-sm font-semibold transition-colors"
                >
                  नाम स्किप करें & सीधे चैट करें
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
