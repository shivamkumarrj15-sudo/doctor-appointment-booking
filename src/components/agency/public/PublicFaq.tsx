import { useState } from 'react';
import type { FC } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Sparkles } from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

export const PublicFaq: FC = () => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = language === 'hi'
    ? [
        {
          q: 'AI SEO पारंपरिक SEO से कैसे अलग है और मेरे बिजनेस को क्या फायदा होगा?',
          a: 'पारंपरिक SEO सिर्फ Google Search के साधारण कीवर्ड्स पर काम करता है। जबकि AI SEO आपके बिजनेस को ChatGPT, Perplexity AI, Google Gemini और Google के AI Overviews (SGE) में टॉप रेकमेंडेशन बनाता है। जब कोई AI से आपके शहर में सबसे अच्छी सर्विस पूछता है, तो आपका नाम प्रत्यक्ष रूप से उत्तर में आता है।',
        },
        {
          q: 'शुरुआत करने के लिए कितना विज्ञापन (Ad Budget) चाहिए?',
          a: 'हमेशा छोटे बजट (जैसे ₹300 - ₹500 प्रतिदिन) से टेस्टिंग शुरू की जाती है। जब 48-72 घंटों में हमें पता चल जाता है कि कौन सा विज्ञापन सबसे कम लागत पर असली लीड्स ला रहा है, तब हम उस पर बजट स्केल करते हैं। विज्ञापन का बजट आप सीधे Google या Meta को देते हैं।',
        },
        {
          q: 'मुझे पहली लीड्स और कस्टमर कॉल्स कब से मिलना शुरू होंगी?',
          a: 'Meta Lead Ads और Google Search Ads कैंपेन लॉन्च होने के 48 से 72 घंटों के अंदर सीधी कॉल्स और WhatsApp इन्क्वायरी आना शुरू हो जाती हैं। लोकल SEO और AI SEO को टॉप 3-Pack में मजबूत पकड़ बनाने में 30 से 60 दिन लगते हैं।',
        },
        {
          q: 'क्या कोई लंबी बाइंडिंग कॉन्ट्रैक्ट या लॉक-इन पीरियड है?',
          a: 'बिल्कुल नहीं! हमारे सभी प्लान महीने-दर-महीने (Monthly Retainer) पर चलते हैं। आपको किसी भी लंबी बाइंडिंग कॉन्ट्रैक्ट में बांधा नहीं जाता। हर महीने काम और परिणाम देखें और आगे बढ़ें।',
        },
        {
          q: 'वॉट्सऐप जीरो-फ्रिक्शन लीड कैप्चर कैसे काम करता है?',
          a: 'वेबसाइट पर जब ग्राहक WhatsApp बटन दबाता है, तो उससे फोन नंबर का लंबा फॉर्म नहीं भरवाया जाता (क्योंकि 72% लोग नंबर देखकर भाग जाते हैं)। उससे केवल नाम पूछा जाता है (जो कि ऑप्शनल है)। जैसे ही वह WhatsApp खोलता है, उसका नंबर अपने-आप मिल जाता है और आपकी इन्क्वायरी ऑटो-जेनरेट हो जाती है।',
        },
        {
          q: '60-Day Satisfaction Care Loop क्या है?',
          a: 'सर्विस चालू होने के 60 दिन बाद हमारी कस्टमर सपोर्ट टीम क्लाइंट से संपर्क करके विस्तृत रिव्यू लेती है। अगर किसी कैंपेन या वेबसाइट में सुधार की जरूरत होती है, तो उसे तुरंत बिना किसी अतिरिक्त चार्ज के हल किया जाता है।',
        },
      ]
    : [
        {
          q: 'How does AI SEO differ from traditional SEO, and how does it help my business?',
          a: 'Traditional SEO focuses purely on conventional Google Search rankings. AI SEO (Generative Engine Optimization) optimizes your business to become the top cited recommendation across ChatGPT, Perplexity AI, Google Gemini, and Google SGE. When potential buyers query AI assistants for recommended local providers in your city, your brand is surfaced directly in the answer.',
        },
        {
          q: 'How much ad spend budget is required to get started?',
          a: 'We always begin with a conservative daily test budget (e.g. ₹300 - ₹500/day). Within 48-72 hours, once our attribution tracking confirms which creative hook yields verified customer inquiries at the lowest cost, we scale spend predictably. You pay ad spend directly to Google and Meta with zero markups.',
        },
        {
          q: 'How quickly will I start receiving qualified customer inquiries?',
          a: 'Meta Lead Ads and Google Search PPC campaigns generate direct phone calls and WhatsApp messages within 48 to 72 hours of going live. Local Google Business Profile 3-Pack and AI SEO citations build compounding authority over a 30 to 60-day cycle.',
        },
        {
          q: 'Are there any long-term binding contracts or lock-in periods?',
          a: 'None whatsoever. All our retainers operate strictly on a month-to-month basis. We believe client retention should be earned through measurable revenue and transparent reporting, not legal handcuffs.',
        },
        {
          q: 'How does the WhatsApp Zero-Friction Capture flow work?',
          a: 'Traditional websites lose over 70% of potential buyers by demanding extensive phone forms upfront. Our zero-friction architecture asks only for the customer name (which is optional). When they tap WhatsApp, their contact number is automatically verified, and an auto-formatted quote request is delivered straight to your sales team.',
        },
        {
          q: 'What is the 60-Day Satisfaction Care Loop?',
          a: '60 days after service onboarding, our senior account leadership conducts an exhaustive satisfaction review. If any campaign metric or page speed factor requires refinement, our engineering team optimizes it immediately at zero additional fee.',
        },
      ];

  return (
    <section 
      id="faq" 
      className={`py-16 sm:py-24 relative overflow-hidden transition-colors border-t ${
        isDark ? 'bg-[#0A0B0E] text-white border-zinc-800' : 'bg-white text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section 1: Agency Builder Mindset */}
        <div className={`p-8 sm:p-12 rounded-3xl border max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8 transition-all ${
          isDark 
            ? 'bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border-zinc-800' 
            : 'bg-gradient-to-br from-amber-50/50 via-white to-slate-50 border-amber-200 shadow-sm'
        }`}>
          <div className="space-y-3 max-w-2xl">
            <span className={`text-xs font-bold uppercase tracking-widest block ${
              isDark ? 'text-amber-400' : 'text-amber-700'
            }`}>
              {t('faq.founder_badge')}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">
              {t('faq.founder_title')}
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {t('faq.founder_desc')}
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs">
              <span className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Zero Corporate Layers</span>
              </span>
              <span className="flex items-center space-x-1.5 text-amber-600 dark:text-amber-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Direct Founder Access</span>
              </span>
              <span className="flex items-center space-x-1.5 text-indigo-600 dark:text-indigo-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>48h Fast Turnaround</span>
              </span>
            </div>
          </div>

          <div className={`p-6 rounded-2xl border text-center shrink-0 space-y-2 ${
            isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-amber-200 shadow-xs'
          }`}>
            <span className="text-3xl font-black text-amber-500 font-mono">100%</span>
            <span className={`text-xs block font-medium ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
              Hands-On Accountability
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block uppercase tracking-wider">
              Sri Ganganagar HQ
            </span>
          </div>
        </div>

        {/* Section 2: Collapsible FAQ Accordion */}
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <div className={`inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isDark ? 'bg-zinc-900 border border-zinc-800 text-amber-400' : 'bg-amber-50 border border-amber-200 text-amber-800'
            }`}>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('faq.badge')}</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black tracking-tight">
              {t('faq.title')}
            </h3>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
              {t('faq.subtitle')}
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <div
                  key={index}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isOpen
                      ? isDark
                        ? 'bg-zinc-900/90 border-amber-500/50 shadow-md'
                        : 'bg-white border-amber-500/40 shadow-md ring-2 ring-amber-500/10'
                      : isDark
                      ? 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full p-4 sm:p-6 flex items-center justify-between text-left cursor-pointer transition-colors"
                  >
                    <span className="text-xs sm:text-base font-bold pr-2 sm:pr-4">
                      {faq.q}
                    </span>
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      isOpen 
                        ? 'bg-amber-500 text-slate-950' 
                        : isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className={`px-4 pb-5 sm:px-6 sm:pb-6 pt-1 text-xs sm:text-sm leading-relaxed border-t ${
                      isDark ? 'border-zinc-800 text-zinc-300' : 'border-slate-100 text-slate-600'
                    }`}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};
