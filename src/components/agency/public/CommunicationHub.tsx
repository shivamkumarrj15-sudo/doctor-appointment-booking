import type { FC } from 'react';
import { 
  MessageSquare, 
  Mail, 
  LifeBuoy, 
  Sparkles, 
  ArrowUpRight,
  Zap,
  Phone
} from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface CommunicationHubProps {
  onOpenWhatsAppOrder: (service?: string, pkg?: string) => void;
  onOpenEmailOrder: (service?: string, pkg?: string) => void;
  onNavigateToSupportPortal: () => void;
}

export const CommunicationHub: FC<CommunicationHubProps> = ({
  onOpenWhatsAppOrder,
  onOpenEmailOrder,
  onNavigateToSupportPortal,
}) => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const handleSupportWhatsApp = () => {
    const today = new Date().toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const msg = language === 'hi'
      ? `🎧 नमस्ते कस्टमर केयर डेस्क!\n\nमैं एक एक्टिव क्लाइंट हूँ और मुझे अपने मार्केटिंग कैंपेन के सम्बंध में अर्जेंट सहायता चाहिए:\n\n📅 तारीख: ${today}\n⚠️ विषय: कैंपेन ऑप्टिमाइजेशन / क्रिएटिव / तकनीकी समस्या\n\nकृपया मुझे मेरे असाइंड अकाउंट मैनेजर से कनेक्ट करें।`
      : `🎧 Hello Customer Care Desk!\n\nI am an active client and require urgent assistance regarding my ongoing campaigns:\n\n📅 Date: ${today}\n⚠️ Subject: Campaign Optimization / Creative / Technical Support\n\nPlease connect me with my assigned Account Lead.`;
    const url = `https://wa.me/${AGENCY_CONFIG.supportWhatsappIntl}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <section 
      id="communication-hub" 
      className={`py-16 sm:py-24 relative overflow-hidden transition-colors border-t ${
        isDark 
          ? 'bg-[#0B0F17] text-white border-zinc-800' 
          : 'bg-slate-50 text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide ${
            isDark 
              ? 'bg-zinc-900 border border-zinc-800 text-amber-400' 
              : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('hub.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            <span>{t('hub.title_p1')} </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
              {t('hub.title_p2')}
            </span>{' '}
            <span>{t('hub.title_p3')}</span>
          </h2>

          <p className={`text-sm sm:text-base max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
            {t('hub.subtitle')}
          </p>
        </div>

        {/* 4 Cards Layout (2 Top Order + 2 Bottom Support) */}
        <div className="space-y-8 max-w-5xl mx-auto">
          
          {/* SECTION A: ORDER & NEW SERVICE INBOUND */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>{t('hub.section_a')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Option 1: WhatsApp Service Order */}
              <div
                onClick={() => onOpenWhatsAppOrder()}
                className={`p-6 sm:p-7 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-6 ${
                  isDark 
                    ? 'bg-zinc-900/80 border-zinc-800 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10' 
                    : 'bg-white border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                      <MessageSquare className="w-5 h-5 fill-emerald-500/30" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                      {language === 'hi' ? '⚡ 0-फ्रिक्शन' : '⚡ ZERO-FRICTION'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black group-hover:text-amber-500 transition-colors">
                      {language === 'hi' ? '1. WhatsApp पर सीधा ऑर्डर' : '1. Order via Direct WhatsApp'}
                    </h3>
                    <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      {language === 'hi'
                        ? 'कोई फोन नंबर फॉर्म भरने की जरूरत नहीं। नाम वैकल्पिक (Unknown)। सीधे चैट में सर्विस और रेफरेंस कोड के साथ ऑर्डर करें।'
                        : 'No phone number barrier. Name is optional. Instantly opens WhatsApp with your pre-filled inquiry, pricing tier, and smart ID.'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>{language === 'hi' ? 'WhatsApp चैट शुरू करें →' : 'Launch WhatsApp Chat →'}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              {/* Option 2: Email Proposal Form */}
              <div
                onClick={() => onOpenEmailOrder()}
                className={`p-6 sm:p-7 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-6 ${
                  isDark 
                    ? 'bg-zinc-900/80 border-zinc-800 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10' 
                    : 'bg-white border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                      <Mail className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                      {language === 'hi' ? 'औपचारिक प्रस्ताव' : 'FORMAL PROPOSAL'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black group-hover:text-amber-500 transition-colors">
                      {language === 'hi' ? '2. ईमेल प्रपोजल व कोटेशन' : '2. Email Proposal & Quotation'}
                    </h3>
                    <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      {language === 'hi'
                        ? 'फोन नंबर और ईमेल दर्ज करें। हमारी टीम 2 घंटे में आपके इनबॉक्स पर औपचारिक पीडीएफ प्रपोजल व कोटेशन भेजेगी।'
                        : 'Submit your contact details to receive a customized PDF proposal and strategic scope delivered to your email in 2 hours.'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                  <span>{language === 'hi' ? 'प्रपोजल फॉर्म भरें →' : 'Request Proposal →'}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

            </div>
          </div>

          {/* SECTION B: EXISTING CLIENT SUPPORT & TICKETING */}
          <div className="space-y-3 pt-4">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <LifeBuoy className="w-4 h-4 text-indigo-500" />
              <span>{t('hub.section_b')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Option 3: Support WhatsApp */}
              <div
                onClick={handleSupportWhatsApp}
                className={`p-6 sm:p-7 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-6 ${
                  isDark 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-indigo-500' 
                    : 'bg-white border-slate-200 hover:border-indigo-500 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                      <Phone className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 text-[10px] font-bold">
                      {language === 'hi' ? 'अकाउंट मैनेजर' : 'DEDICATED MANAGER'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black group-hover:text-indigo-500 transition-colors">
                      {language === 'hi' ? '3. कस्टमर सपोर्ट WhatsApp' : '3. Dedicated Support WhatsApp'}
                    </h3>
                    <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      {language === 'hi'
                        ? 'सक्रिय क्लाइंट्स के लिए डायरेक्ट सपोर्ट हेल्पलाइन: +91 94140 55014। एड अप्रूवल, बजट एडजस्टमेंट या क्रिएटिव अपडेट।'
                        : 'Direct care hotline for active retainers (+91 94140 55014) for rapid budget changes, ad reviews, and urgent fixes.'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <span>{language === 'hi' ? 'सपोर्ट WhatsApp खोलें →' : 'Connect with Support →'}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

              {/* Option 4: Dedicated Ticket Desk */}
              <div
                onClick={onNavigateToSupportPortal}
                className={`p-6 sm:p-7 rounded-3xl border transition-all cursor-pointer group flex flex-col justify-between space-y-6 ${
                  isDark 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-indigo-500' 
                    : 'bg-white border-slate-200 hover:border-indigo-500 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                      <LifeBuoy className="w-5 h-5" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 text-[10px] font-bold">
                      {language === 'hi' ? 'SLA टिकटिंग' : 'SLA DESK'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black group-hover:text-indigo-500 transition-colors">
                      {language === 'hi' ? '4. कस्टमर केयर टिकट डेस्क' : '4. Official Ticket Helpdesk'}
                    </h3>
                    <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                      {language === 'hi'
                        ? 'वेबसाइट डाउन, पेमेंट रसीद या 20 विशिष्ट श्रेणियों में शिकायत दर्ज करें। ऑटो-ईमेल फॉरवर्ड सहित गारंटीड समाधान।'
                        : 'Submit formal support tickets across 20 categories with SLA tracking and auto-notifications to our engineering desk.'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <span>{language === 'hi' ? 'टिकट पोर्टल पर जाएं →' : 'Open Ticket Portal →'}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
