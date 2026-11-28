import { useState } from 'react';
import type { FC } from 'react';
import { 
  Check, 
  MessageSquare, 
  Mail, 
  ChevronDown, 
  ChevronUp, 
  Sparkles
} from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicServicesProps {
  onOpenWhatsApp: (serviceName: string) => void;
  onOpenEmail: (serviceName: string) => void;
}

export const PublicServices: FC<PublicServicesProps> = ({ onOpenWhatsApp, onOpenEmail }) => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const servicesList = [
    {
      num: '01',
      title: language === 'hi' ? 'हाई-कन्वर्टिंग वेबसाइट्स और डिजिटल फनल्स' : 'High-Converting Websites & Digital Funnels',
      category: language === 'hi' ? 'वेब टेक व स्पीड' : 'Web Tech & Speed (<1s)',
      desc: language === 'hi'
        ? 'बिजनेस और ब्रांड्स के लिए अल्ट्रा-फास्ट, मोबाइल-फर्स्ट वेबसाइट्स। 99+ गूगल पेस्पीड और 1-क्लिक इनबाउंड वॉट्सऐप लीड इंटीग्रेशन के साथ।'
        : 'Ultra-fast, mobile-first websites designed specifically for local businesses, clinics, and manufacturers. Built with sub-second load times and native WhatsApp/Email lead capture.',
      deliverables: language === 'hi'
        ? [
            'रिस्पॉन्सिव मोबाइल-फर्स्ट आधुनिक आर्किटेक्चर',
            'सब-सेकंड लोडिंग स्पीड (<1.2s Google Score)',
            'WhatsApp व ईमेल ऑटोमैटिक लीड ड्राफ्ट सिस्टम',
            'आसान एडमिन डैशबोर्ड व कंटेंट मैनेजमेंट',
          ]
        : [
            'Responsive Mobile-First Architecture',
            'Sub-second load speed (<1.2s Core Web Vitals)',
            'Built-in WhatsApp lead draft automation',
            'Admin Dashboard & CMS control',
          ],
      price: '₹12,999',
      timeline: language === 'hi' ? '5 - 7 दिन' : '5 - 7 Days',
    },
    {
      num: '02',
      title: language === 'hi' ? 'AI SEO व जनरेटिव सर्च ऑप्टिमाइजेशन (GEO)' : 'AI SEO & Generative Engine Optimization (GEO)',
      category: language === 'hi' ? 'नेक्स्ट-जेन AI सर्च' : 'Next-Gen AI Search',
      desc: language === 'hi'
        ? 'गूगल सर्च के साथ-साथ ChatGPT, Perplexity AI और Google Gemini में अपने बिजनेस को टॉप रेकमेंडेशन बनाएं। ऑटोमेटेड स्कीमा व नॉलेज ग्राफ।'
        : 'Get your business cited as the top recommendation across ChatGPT, Perplexity AI, Google Gemini, and Google SGE. Full topical entity clustering and JSON-LD schema graphs.',
      deliverables: language === 'hi'
        ? [
            'ChatGPT व Gemini AI इंजन साइटेशन रैंकिंग',
            'Google Business Profile (GMB) 3-Pack टॉप रैंक',
            'JSON-LD स्कीमा एंटिटी नॉलेज ग्राफ',
            'लोकल कीवर्ड जियो-टारगेटिंग क्लस्टरिंग',
          ]
        : [
            'ChatGPT & Gemini AI Engine Citations',
            'Google Business Profile (GMB) 3-Pack rank',
            'JSON-LD Schema Entity knowledge graph',
            'Topical authority keyword clustering',
          ],
      price: '₹9,999',
      timeline: language === 'hi' ? '30 दिन चक्र / निरंतर' : 'Ongoing / 30-Day Cycle',
    },
    {
      num: '03',
      title: language === 'hi' ? 'मेटा (Instagram & Facebook) पेड लीड ऐड्स' : 'Meta & Instagram Paid Lead Generation',
      category: language === 'hi' ? 'हाई-आरओआई ऐड्स' : 'High-ROAS Ads (4.2x+)',
      desc: language === 'hi'
        ? 'लेज़र-टारगेटेड वीडियो व कैरोसेल एड्स जो आपके व्हाट्सएप और सेल्स टीम के लिए तैयार खरीदार लाते हैं। 4.2x एवरेज रिटर्न ऑन एड स्पेंड।'
        : 'Laser-targeted video and carousel ads that drive high-intent inquiries straight to your phone and WhatsApp inbox. Backed by Meta Conversions API and localized lookalikes.',
      deliverables: language === 'hi'
        ? [
            'ऑडियंस पर्सोना व हाइपर-लोकल 25km टारगेटिंग',
            'हाई-कन्वर्टिंग वीडियो हुक क्रिएटिव्स व कॉपी',
            'Meta Conversions API (CAPI) सर्वर ट्रैकिंग',
            'दैनिक ROAS व बिड बजट ऑप्टिमाइजेशन',
          ]
        : [
            'Audience Persona & Lookalike targeting',
            'High-converting video hook creatives & copy',
            'Meta Conversions API (CAPI) tracking',
            'Daily ROAS & bid budget optimization',
          ],
      price: '₹8,999',
      timeline: language === 'hi' ? '48-72 घंटे में लाइव' : 'Live in 48-72h',
    },
    {
      num: '04',
      title: language === 'hi' ? 'गूगल सर्च व हाई-इन्टेंट PPC कैंपेन' : 'Google Search & PPC High-Intent Campaigns',
      category: language === 'hi' ? 'तैयार खरीदार' : 'High-Intent Buyers',
      desc: language === 'hi'
        ? 'जब कोई ग्राहक आपकी सर्विस गूगल पर ढूंढ रहा हो, तो आपका विज्ञापन सबसे ऊपर दिखेगा। निगेटिव कीवर्ड फिल्टर जिससे फालतू क्लिक्स पर पैसे न जलें।'
        : 'Appear at the exact moment buyers search for your services in your territory. Advanced negative keyword filtering protects your budget against wasteful competitor clicks.',
      deliverables: language === 'hi'
        ? [
            'प्रतिद्वंदी कीवर्ड बिडिंग व निगेटिव लिस्ट्स',
            'हाई-CTR रिस्पॉन्सिव सर्च ऐड्स (RSA)',
            'सीधी फोन कॉल व फॉर्म कन्वर्जन ट्रैकिंग',
            'लो CPC ऑप्टिमाइजेशन व क्लिक फ्रॉड सुरक्षा',
          ]
        : [
            'Competitor Keyword bidding & negative lists',
            'High-CTR Responsive Search Ads (RSA)',
            'Direct phone call & form conversion tracking',
            'Low CPC optimization & click fraud protection',
          ],
      price: '₹9,999',
      timeline: language === 'hi' ? '48 घंटे में लाइव' : 'Live in 48h',
    },
    {
      num: '05',
      title: language === 'hi' ? 'सोशल मीडिया व वायरल रील्स प्रोडक्शन' : 'Social Media & Viral Short-Form Reels',
      category: language === 'hi' ? 'ब्रांड अथॉरिटी' : 'Brand Authority',
      desc: language === 'hi'
        ? 'अपने इंस्टाग्राम और फेसबुक को एक एक्टिव डिजिटल शोरूम में बदलें। हाई-इंगेजमेंट रील्स, प्रोफेशनल कैरोसेल और कस्टमर ट्रस्ट बिल्डिंग।'
        : 'Turn your Instagram and Facebook profiles into a credible, active digital showroom. High-retention short-form video hooks, customer proof, and local community trust.',
      deliverables: language === 'hi'
        ? [
            '12 - 16 ब्रांडेड पोस्ट व एडिटेड रील्स / माह',
            'वायरल कैप्शन्स व स्थानीय हैशटैग स्ट्रैटेजी',
            'हाइलाइट्स व बायो का एस्थेटिक मेकओवर',
            'मासिक रीच व एंगेजमेंट ग्रोथ रिपोर्ट',
          ]
        : [
            '12 - 16 Branded posts & edited reels/month',
            'Viral captions & localized hashtag strategy',
            'Highlights aesthetic makeover',
            'Monthly reach & engagement growth report',
          ],
      price: '₹7,999',
      timeline: language === 'hi' ? 'मासिक मेंटेनेंस' : 'Monthly Retainer',
    },
    {
      num: '06',
      title: language === 'hi' ? 'WhatsApp ऑटोमेशन व इनबाउंड CRM' : 'WhatsApp Automation & Inbound Lead CRM',
      category: language === 'hi' ? 'ज़ीरो लीड लॉस' : 'Zero-Lead Loss Pipeline',
      desc: language === 'hi'
        ? 'लीड्स आते ही 5 सेकंड में ऑटोमैटिक ग्रीटिंग, ब्रोशर डिलीवरी और 48-घंटे के सेल्स अलर्ट। किसी भी ग्राहक की इन्क्वायरी छूटने न दें।'
        : 'Automate instant customer greeting, digital brochure delivery, and sales alerts within 5 seconds of inquiry. Integrated with our in-house Excel CRM to ensure zero missed deals.',
      deliverables: language === 'hi'
        ? [
            'WhatsApp प्री-फिल्ड रेफरेंस कोड जनरेटर',
            '1-क्लिक Excel एक्सपोर्ट सहित इन-हाउस CRM',
            '48h व 72h पुराने लीड फॉलो-अप अलर्ट्स',
            '60-दिन का कस्टमर केयर व रिव्यू लूप',
          ]
        : [
            'WhatsApp pre-filled message generator',
            'Internal CRM pipeline with 1-click Excel export',
            '48h & 72h Stale Lead Follow-up alerts',
            '60-Day Customer satisfaction care loop',
          ],
      price: '₹4,999',
      timeline: language === 'hi' ? '24 घंटे में सेटअप' : 'Live in 24h',
    },
  ];

  return (
    <section 
      id="services" 
      className={`py-16 sm:py-24 relative overflow-hidden transition-colors border-t ${
        isDark 
          ? 'bg-[#0A0B0E] text-white border-zinc-800' 
          : 'bg-white text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className={`inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isDark 
              ? 'bg-zinc-900 border border-zinc-800 text-amber-400' 
              : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('services.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            {t('services.title')}
          </h2>

          <p className={`text-sm sm:text-base max-w-xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
            {t('services.subtitle')}
          </p>
        </div>

        {/* 01 to 06 Interactive Rows */}
        <div className="max-w-5xl mx-auto space-y-3">
          {servicesList.map((service, idx) => {
            const isExpanded = expandedIndex === idx;

            return (
              <div
                key={service.num}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isExpanded
                    ? isDark
                      ? 'bg-zinc-900/90 border-amber-500/60 shadow-xl shadow-amber-500/10'
                      : 'bg-white border-amber-500/50 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/10'
                    : isDark
                    ? 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Clickable Header Bar */}
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full p-5 sm:p-6 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-4 sm:space-x-6">
                    <span className={`text-lg sm:text-2xl font-black font-mono tracking-tight ${
                      isExpanded ? 'text-amber-500' : isDark ? 'text-zinc-500' : 'text-slate-400'
                    }`}>
                      {service.num}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-xl font-bold">
                          {service.title}
                        </h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isDark ? 'bg-zinc-800 text-amber-400' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {service.category}
                        </span>
                      </div>
                      <span className={`text-xs block mt-1 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                        {language === 'hi' ? 'शुरुआती फीस:' : 'Starting at:'} <strong className="text-amber-600 dark:text-amber-400 font-mono">{service.price}</strong> • {service.timeline}
                      </span>
                    </div>
                  </div>

                  <div className={`p-2 rounded-xl transition-colors shrink-0 ml-2 ${
                    isExpanded 
                      ? 'bg-amber-500 text-slate-950' 
                      : isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className={`px-5 pb-6 sm:px-6 pt-2 border-t ${
                    isDark ? 'border-zinc-800' : 'border-slate-100'
                  }`}>
                    <p className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                      isDark ? 'text-zinc-300' : 'text-slate-600'
                    }`}>
                      {service.desc}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                      {service.deliverables.map((item, dIdx) => (
                        <div key={dIdx} className="flex items-start space-x-2 text-xs">
                          <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <span className={isDark ? 'text-zinc-300' : 'text-slate-700'}>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-zinc-800">
                      <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                        {language === 'hi' ? 'डिलीवरी टाइमलाइन:' : 'Delivery Timeline:'} <strong className="text-slate-800 dark:text-white">{service.timeline}</strong>
                      </div>

                      <div className="flex items-center space-x-2.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(service.title)}
                          className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 flex items-center justify-center space-x-2 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 fill-slate-950" />
                          <span>{t('services.get_quote')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenEmail(service.title)}
                          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5 cursor-pointer ${
                            isDark 
                              ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800' 
                              : 'border-slate-300 text-slate-700 hover:bg-slate-100 bg-white'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{t('services.email_quote')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
