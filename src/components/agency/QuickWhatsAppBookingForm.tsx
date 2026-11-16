import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  MessageCircle,
  User,
  Building,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { WEB_PLANS } from './PlanSelector';
import type { WebPlan } from './PlanSelector';
import { buildAgencyWhatsAppUrl } from '../../utils/agencyWhatsApp';

interface QuickWhatsAppBookingFormProps {
  selectedPlan: 'starter' | 'growth' | 'ecommerce';
  onPlanChange: (planId: 'starter' | 'growth' | 'ecommerce') => void;
}

export const QuickWhatsAppBookingForm: FC<QuickWhatsAppBookingFormProps> = ({
  selectedPlan,
  onPlanChange,
}) => {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const currentPlan: WebPlan =
    WEB_PLANS.find((p) => p.id === selectedPlan) || WEB_PLANS[1];

  // Build the automated message
  const buildAutomatedDraft = (name: string, biz: string, plan: WebPlan) => {
    let msg = `*Website Booking Request | Shivam Web Agency*\n\n`;
    msg += `नमस्ते शिवम! मैं एक वेबसाइट बनवाना चाहता/चाहती हूँ।\n\n`;
    msg += `👤 *ग्राहक का नाम:* ${name.trim()}\n`;
    if (biz.trim()) {
      msg += `🏢 *बिजनेस/दुकान का नाम:* ${biz.trim()}\n`;
    }
    msg += `📦 *चयनित प्लान:* ${plan.name}\n`;
    msg += `💰 *कुल शुल्क:* ₹${plan.price.toLocaleString('en-IN')}\n`;
    msg += `⚡ *डिलीवरी समय:* ${plan.deliveryTime}\n\n`;
    msg += `🛠️ *प्लान के मुख्य फीचर्स:*\n`;
    plan.features.forEach((f) => {
      msg += `  • ${f}\n`;
    });
    msg += `\n📍 *एजेंसी लोकेशन:* केदार चौक, पुरानी आबादी, श्रीगंगानगर (राज.)\n`;
    msg += `कृपया प्रोजेक्ट शुरू करने के लिए उपलब्ध स्लॉट और प्रक्रिया साझा करें। धन्यवाद!`;

    return msg;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      setErrorMessage('कृपया अपना नाम दर्ज करें (Please enter your name).');
      return;
    }

    setErrorMessage('');
    const fullDraft = buildAutomatedDraft(fullName, businessName, currentPlan);
    const whatsappUrl = buildAgencyWhatsAppUrl(fullDraft);

    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
  };

  const handleCopyMessage = () => {
    if (!fullName.trim()) {
      setErrorMessage('कृपया पहले अपना नाम लिखें ताकि मैसेज बन सके।');
      return;
    }
    const fullDraft = buildAutomatedDraft(fullName, businessName, currentPlan);
    navigator.clipboard.writeText(fullDraft);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  return (
    <section id="quick-booking-form" className="py-12 sm:py-16 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border-2 border-blue-600/30 p-6 sm:p-10 shadow-xl space-y-6">
          {/* Step 2 Header */}
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Step 2: Bas Apna Naam Likhein</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              WhatsApp Booking Request Form
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Aapka selected plan niche jud chuka hai. Bas apna naam likhein aur green button dabate hi saari details WhatsApp par send ho jayengi!
            </p>
          </div>

          {/* Selected Plan Summary Banner */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Aapka Chuna Hua Plan:
              </div>
              <div className="text-lg font-black text-slate-900">
                {currentPlan.name}
              </div>
              <div className="text-xs text-slate-600">
                डिलीवरी: <strong>{currentPlan.deliveryTime}</strong> • Free SSL & Domain Support
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-blue-200/60">
              <div className="text-right">
                <span className="text-2xl font-black text-slate-900">
                  ₹{currentPlan.price.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Quick Plan Switcher */}
              <select
                aria-label="Change Selected Website Plan"
                value={selectedPlan}
                onChange={(e) =>
                  onPlanChange(
                    e.target.value as 'starter' | 'growth' | 'ecommerce'
                  )
                }
                className="text-xs font-bold bg-white border border-blue-300 rounded-xl px-3 py-2 text-blue-700 focus:outline-hidden cursor-pointer"
              >
                <option value="starter">Starter (₹4,999)</option>
                <option value="growth">Growth Pro (₹9,999)</option>
                <option value="ecommerce">E-Commerce (₹18,999)</option>
              </select>
            </div>
          </div>

          {/* Form: ONLY NAME is required */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {/* 1. Name Field (MANDATORY) */}
            <div className="space-y-1.5">
              <label htmlFor="userFullName" className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-4 h-4 text-blue-600" />
                <span>Aapka Pura Naam (Your Full Name) *</span>
              </label>
              <input
                id="userFullName"
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm sm:text-base focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
              />
              {errorMessage && (
                <span className="text-xs font-bold text-rose-600 block">
                  {errorMessage}
                </span>
              )}
            </div>

            {/* 2. Business / Shop Name (OPTIONAL) */}
            <div className="space-y-1.5">
              <label htmlFor="userBusinessName" className="text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-slate-500" />
                <span>Dukan ya Business Ka Naam (Optional)</span>
              </label>
              <input
                id="userBusinessName"
                type="text"
                placeholder="e.g. Sharma Clinic / Ganganagar Traders"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            {/* Big Green WhatsApp Action Button */}
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-600/30 transition-all cursor-pointer mt-4"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>WhatsApp Par Booking Bhejein (+91 8005844014)</span>
            </button>

            {/* Micro Guarantees */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 text-center">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Advance Hassle</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Direct WhatsApp Chat with Shivam</span>
              </span>
              <span>•</span>
              <span>Instant Response</span>
            </div>

            {/* Fallback Copy Option */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={handleCopyMessage}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer underline underline-offset-2"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedSuccess
                    ? '✓ Message Copied to Clipboard!'
                    : 'WhatsApp nahi khula? Click to copy message draft'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
