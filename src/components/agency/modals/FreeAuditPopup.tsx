import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { X, Sparkles, ArrowRight, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

export const FreeAuditPopup: FC = () => {
  const { createEmailLead, createWhatsAppLead } = useAgencyData();
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const [isOpen, setIsOpen] = useState(false);
  const [websiteOrBrand, setWebsiteOrBrand] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [contactType, setContactType] = useState<'email' | 'whatsapp'>('email');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState('');

  useEffect(() => {
    // Check if dismissed in the current browser tab session
    const alreadyDismissed = sessionStorage.getItem('agency_audit_popup_dismissed_session');
    if (alreadyDismissed) {
      return;
    }

    // Auto-trigger reliably after 8 seconds of stay on the website
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem('agency_audit_popup_dismissed_session', 'true');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) return;

    let enquiryId = '';
    const cleanBrand = websiteOrBrand.trim() || 'Website Audit Prospect';

    if (contactType === 'email') {
      const res = createEmailLead({
        name: cleanBrand,
        email: contactValue.trim(),
        phone: 'Pending WhatsApp Share',
        service: 'Free 2026 AI SEO & Website Audit',
        pkg: 'Free Comprehensive Audit Report',
        message: `Claimed 8-Second Audit Popup for ${cleanBrand}. Contact: ${contactValue.trim()}`,
      });
      enquiryId = res.enquiryId;
    } else {
      const res = createWhatsAppLead(
        cleanBrand,
        'Free 2026 AI SEO & Website Audit',
        'Free Comprehensive Audit Report'
      );
      enquiryId = res.enquiryId;
      window.open(res.whatsappUrl, '_blank');
    }

    setSubmittedId(enquiryId);
    setIsSubmitted(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-8 border-2 shadow-2xl transition-all ${
        isDark
          ? 'bg-[#0B0F17] text-white border-amber-500/50 shadow-amber-500/20'
          : 'bg-white text-slate-900 border-amber-500/40 shadow-2xl shadow-amber-500/15'
      }`}>
        
        {/* Ambient Top Glow (Warm Amber & Burnt Orange) */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent rounded-full blur-[80px] pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer ${
            isDark
              ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
          }`}
          title={language === 'hi' ? 'बंद करें' : 'Close'}
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-black">{t('popup.submitted_title')}</h3>
            <p className={`text-xs sm:text-sm max-w-sm mx-auto ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {t('popup.submitted_desc')}
            </p>
            <div className="inline-block px-4 py-2 bg-slate-100 dark:bg-zinc-950 border border-emerald-500/40 rounded-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400 text-base">
              {submittedId}
            </div>
            <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
              {t('popup.submitted_eta')} <span className="font-semibold text-orange-600 dark:text-orange-400">{contactValue}</span>
            </p>
            <button
              onClick={handleClose}
              className={`mt-4 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {t('popup.continue_btn')}
            </button>
          </div>
        ) : (
          <div className="space-y-6 relative z-10">
            {/* Top Badge (Lenoretech Style: Warm Amber Tag) */}
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-black uppercase tracking-widest shadow-md">
              <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
              <span>{t('popup.tag')}</span>
            </div>

            {/* Headline */}
            <div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
                {language === 'hi' ? (
                  <>
                    जाने से पहले अपनी{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
                      फ्री वेबसाइट व AI SEO ऑडिट
                    </span>{' '}
                    क्लेम करें
                  </>
                ) : (
                  <>
                    Before you go — claim your{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
                      free 2026 website & AI SEO audit
                    </span>
                  </>
                )}
              </h3>
              <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                {t('popup.desc')}
              </p>
            </div>

            {/* Audit Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <input
                  type="text"
                  value={websiteOrBrand}
                  onChange={(e) => setWebsiteOrBrand(e.target.value)}
                  placeholder={t('popup.placeholder')}
                  className={`w-full px-4 py-3 rounded-2xl text-xs sm:text-sm border transition-colors focus:outline-none ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                  }`}
                />
              </div>

              {/* Delivery Tabs (Email vs WhatsApp) */}
              <div className={`flex rounded-2xl p-1 border text-xs ${
                isDark ? 'bg-zinc-950 border-zinc-700' : 'bg-slate-100 border-slate-300'
              }`}>
                <button
                  type="button"
                  onClick={() => setContactType('email')}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    contactType === 'email'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                      : isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t('popup.tab_email')}
                </button>
                <button
                  type="button"
                  onClick={() => setContactType('whatsapp')}
                  className={`flex-1 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    contactType === 'whatsapp'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t('popup.tab_whatsapp')}
                </button>
              </div>

              <div>
                <input
                  type={contactType === 'email' ? 'email' : 'tel'}
                  required
                  value={contactValue}
                  onChange={(e) => setContactValue(e.target.value)}
                  placeholder={contactType === 'email' ? t('popup.input_email') : t('popup.input_phone')}
                  className={`w-full px-4 py-3 rounded-2xl text-xs sm:text-sm border transition-colors focus:outline-none ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 hover:shadow-amber-500/35 transition-all flex items-center justify-center space-x-2 cursor-pointer hover:-translate-y-0.5"
              >
                <span>{t('popup.btn')}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>

            {/* Checkpoints */}
            <div className={`pt-2 border-t space-y-1.5 text-[11px] ${
              isDark ? 'border-zinc-800 text-zinc-400' : 'border-slate-200 text-slate-500'
            }`}>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  {language === 'hi' 
                    ? 'सीनियर स्ट्रैटेजिस्ट द्वारा व्यक्तिगत समीक्षा (Manual Review)' 
                    : 'Senior strategist (8+ yrs experience) manual review'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>
                  {language === 'hi'
                    ? '48 घंटे में विस्तृत एक्शन रोडमैप रिपोर्ट'
                    : 'Detailed action roadmap delivered in 48 hours'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>
                  {language === 'hi'
                    ? 'कोई क्रेडिट कार्ड नहीं। 100% नि:शुल्क, बिना किसी बाध्यता के।'
                    : 'No credit card required. Zero spam, unsubscribe anytime.'}
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
