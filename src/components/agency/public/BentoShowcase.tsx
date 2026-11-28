import type { FC } from 'react';
import { 
  Zap, 
  Bot, 
  Layers, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface BentoShowcaseProps {
  onOpenWhatsApp: () => void;
}

export const BentoShowcase: FC<BentoShowcaseProps> = ({ onOpenWhatsApp }) => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const caseStudies = [
    {
      client: 'Marwar Agro Food Industries',
      location: 'Sri Ganganagar, Rajasthan',
      industry: language === 'hi' ? 'B2B एग्रो एवं खाद्य निर्माण' : 'B2B & Agro Manufacturing',
      metric: '3.8x B2B Inquiries',
      result: language === 'hi'
        ? 'पैन-इंडिया होलसेल डीलर्स और डिस्ट्रीब्यूटर्स से हर महीने 65+ वेरिफाइड ऑर्डर्स व फोन कॉल्स।'
        : '65+ verified wholesale distributor orders and buyer inquiries monthly from across India.',
      tag: 'Google Ads + AI SEO',
    },
    {
      client: 'Dr. Meenakshi Pareek Clinic',
      location: 'Sukhadia Circle, Sri Ganganagar',
      industry: language === 'hi' ? 'हेल्थकेयर व आईवीएफ सेंटर' : 'Healthcare & IVF Center',
      metric: '45+ Monthly OPDs',
      result: language === 'hi'
        ? 'लोकल GMB 3-Pack में #1 रैंक और डायरेक्ट WhatsApp अपॉइंटमेंट बुकिंग फनल।'
        : '#1 rank in local Google Maps 3-Pack with instant 1-tap WhatsApp consultation bookings.',
      tag: 'Local GMB + Meta Ads',
    },
    {
      client: 'Shekhawat Stone Exports',
      location: 'Kota - Jaipur Highway',
      industry: language === 'hi' ? 'कोटा स्टोन व ग्रेनाइट निर्यात' : 'Kota Stone & Granite Exports',
      metric: '₹42 Lakhs Pipeline',
      result: language === 'hi'
        ? 'हाई-टिकट रियल एस्टेट बिल्डर्स और कॉन्ट्रैक्टर्स के सीधे B2B एक्सपोर्ट ऑर्डर्स।'
        : 'Direct commercial contractor inquiries for large-scale architectural projects.',
      tag: 'High-Converting Website + PPC',
    },
  ];

  return (
    <section className={`py-16 sm:py-24 transition-colors border-t ${
      isDark ? 'bg-[#0A0B0E] text-white border-zinc-800' : 'bg-slate-50 text-slate-900 border-slate-200'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section 1: Bento Grid ("One team. The whole job.") */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className={`inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest ${
                isDark ? 'text-amber-400' : 'text-amber-700'
              }`}>
                <Layers className="w-3.5 h-3.5" />
                <span>{t('bento.badge')}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
                {t('bento.title')}
              </h2>
            </div>
            <p className={`text-xs sm:text-sm max-w-md ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
              {t('bento.subtitle')}
            </p>
          </div>

          {/* Bento Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Bento Card 1: ROAS Gauge */}
            <div className={`md:col-span-2 p-6 sm:p-8 rounded-3xl border transition-all flex flex-col justify-between space-y-6 ${
              isDark 
                ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 block">
                    {language === 'hi' ? 'सत्यापित रिटर्न इंजन' : 'Proven ROAS Engine'}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black mt-1">
                    {language === 'hi' ? '4.8x औसत विज्ञापन रिटर्न' : '4.8x Blended ROAS Benchmark'}
                  </h3>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-zinc-950">
                  <div className="text-2xl font-black text-amber-500 font-mono">6,400+</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {language === 'hi' ? 'सत्यापित लीड्स' : 'Leads Delivered'}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-zinc-950">
                  <div className="text-2xl font-black text-emerald-600 font-mono">92%</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {language === 'hi' ? 'क्लाइंट रिटेंशन' : 'Client Retention'}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-zinc-950">
                  <div className="text-2xl font-black text-indigo-600 font-mono">&lt; 1.2s</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {language === 'hi' ? 'वेबसाइट स्पीड' : 'Page Speed'}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-zinc-950">
                  <div className="text-2xl font-black text-rose-500 font-mono">0</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {language === 'hi' ? 'बाइंडिंग अनुबंध' : 'Lock-In Contracts'}
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Card 2: AI Search Citations */}
            <div className={`p-6 sm:p-8 rounded-3xl border transition-all flex flex-col justify-between space-y-4 ${
              isDark 
                ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
            }`}>
              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 w-fit">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                  AI Citations
                </span>
                <h3 className="text-lg font-black mt-1">
                  ChatGPT & Perplexity Top Ranks
                </h3>
                <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                  {language === 'hi'
                    ? 'जब कोई AI से आपके शहर में बेहतरीन सर्विस पूछता है, आपका बिजनेस नंबर #1 उत्तर में आता है।'
                    : 'Your business directly surfaces when potential buyers query AI assistants for recommended local providers.'}
                </p>
              </div>
            </div>

            {/* Bento Card 3: Lightning Web Architecture */}
            <div className={`p-6 sm:p-8 rounded-3xl border transition-all flex flex-col justify-between space-y-4 ${
              isDark 
                ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
            }`}>
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 w-fit">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 block">
                  Speed Tech
                </span>
                <h3 className="text-lg font-black mt-1">
                  React 19 & Next.js Architecture
                </h3>
                <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                  {language === 'hi'
                    ? '0.8s लोड टाइम, मोबाइल-फर्स्ट यूजर इंटरफ़ेस और 1-क्लिक WhatsApp ऑर्डर फनल।'
                    : 'Sub-second mobile-first page load with integrated high-converting contact actions.'}
                </p>
              </div>
            </div>

            {/* Bento Card 4: 60-Day Care Guarantee */}
            <div className={`md:col-span-2 p-6 sm:p-8 rounded-3xl border transition-all flex flex-col sm:flex-row items-center justify-between gap-6 ${
              isDark 
                ? 'bg-gradient-to-r from-zinc-900 to-zinc-950 border-zinc-800' 
                : 'bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 border-amber-200 shadow-sm'
            }`}>
              <div className="space-y-2 max-w-lg">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? '60-दिवसीय संतुष्टि गारंटी' : '60-Day Satisfaction Protocol'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black">
                  {language === 'hi' ? 'शून्य रिस्क। पूर्ण जवाबदेही।' : 'Zero Risk. Complete Accountability.'}
                </h3>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                  {language === 'hi'
                    ? 'हर 60 दिन में हमारी सीनियर टीम आपके कैंपेन का पूरा ऑडिट करती है। यदि लीड्स तय लक्ष्य से कम हों, तो अतिरिक्त बजट के बिना कैंपेन को फिर से ऑप्टिमाइज़ किया जाता है।'
                    : 'Every 60 days, our senior leadership conducts an exhaustive campaign audit. If ROI dips below agreed thresholds, we optimize at our own expense.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 flex items-center space-x-2 shrink-0 cursor-pointer"
              >
                <span>{language === 'hi' ? 'कंसल्टेशन शुरू करें' : 'Start Consultation'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

          </div>
        </div>

        {/* Section 2: Real Local Case Studies */}
        <div className="space-y-8 pt-4">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className={`text-xs font-bold uppercase tracking-widest ${
              isDark ? 'text-amber-400' : 'text-amber-700'
            }`}>
              {t('bento.cases_badge')}
            </span>
            <h3 className="text-2xl sm:text-4xl font-black tracking-tight">
              {t('bento.cases_title')}
            </h3>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
              {t('bento.cases_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {caseStudies.map((cs, idx) => (
              <div
                key={idx}
                className={`p-6 sm:p-7 rounded-3xl border transition-all flex flex-col justify-between space-y-5 ${
                  isDark 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-bold">
                      {cs.tag}
                    </span>
                    <span className={`text-[10px] ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                      {cs.location}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-black">{cs.client}</h4>
                    <span className={`text-xs ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {cs.industry}
                    </span>
                  </div>

                  <div className={`p-3.5 rounded-2xl border ${
                    isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 block">
                      {language === 'hi' ? 'प्राप्त परिणाम' : 'Delivered Growth'}
                    </span>
                    <div className="text-2xl font-black font-mono text-emerald-600 mt-0.5">
                      {cs.metric}
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
                    {cs.result}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <span className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{language === 'hi' ? 'सक्रिय क्लाइंट पार्टनर' : 'Active Client Partner'}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
