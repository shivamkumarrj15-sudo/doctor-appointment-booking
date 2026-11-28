import { useState } from 'react';
import type { FC } from 'react';
import { 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  BarChart2
} from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicHeroProps {
  onOpenWhatsAppModal: (service?: string, pkg?: string) => void;
  onOpenEmailModal: (service?: string, pkg?: string) => void;
}

interface IndustryRequirement {
  id: string;
  label: string;
  emoji: string;
  service: string;
  package: string;
  headline: string;
  recommendation: string;
  expectedResult: string;
}

export const PublicHero: FC<PublicHeroProps> = ({
  onOpenWhatsAppModal,
  onOpenEmailModal,
}) => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const industries: IndustryRequirement[] = [
    {
      id: 'clinic',
      label: 'Doctors & Clinics',
      emoji: '🏥',
      service: 'Local SEO & Google Business Profile',
      package: 'Local Growth Starter',
      headline: 'Scale Patient Consultations & Local GMB 3-Pack Rankings',
      recommendation: 'Google Maps 3-Pack dominance, AI search citations, and instant WhatsApp booking.',
      expectedResult: '8-15 qualified patient enquiries daily',
    },
    {
      id: 'retail',
      label: 'Retail Showrooms & Stores',
      emoji: '🏬',
      service: 'Meta Ads (Facebook & Instagram Lead Gen)',
      package: 'Performance Lead Pro',
      headline: 'Drive Footfalls & In-Store Purchases with Local Hyper-Ads',
      recommendation: 'Geotargeted Meta reels & catalog carousels within 25km radius.',
      expectedResult: '2.4x surge in weekend retail footfall',
    },
    {
      id: 'realestate',
      label: 'Real Estate Developers',
      emoji: '🏢',
      service: 'Google Ads & Search Campaigns (PPC)',
      package: 'Full-Stack Authority',
      headline: 'Capture High-Intent Property Buyers & Pre-Book Site Visits',
      recommendation: 'High-CPC Google PPC search ads capturing commercial & residential buyers.',
      expectedResult: '20-30 verified investor site visits monthly',
    },
    {
      id: 'manufacturing',
      label: 'Manufacturers & Agro B2B',
      emoji: '🏭',
      service: 'High-Converting Website Development',
      package: 'Performance Lead Pro',
      headline: 'Connect with Pan-India Distributors & Wholesale Wholesalers',
      recommendation: 'Digital product catalog, B2B SEO, and pan-India dealer inquiry funnels.',
      expectedResult: 'Direct bulk distributor requests across India',
    },
  ];

  const [selectedIndustry, setSelectedIndustry] = useState<IndustryRequirement>(industries[0]);

  return (
    <section className={`relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 transition-colors ${
      isDark ? 'bg-[#0A0B0E] text-white' : 'bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900'
    }`}>
      {/* Background Subtle Radial Glows */}
      <div className={`absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full blur-[160px] pointer-events-none ${
        isDark ? 'bg-orange-600/10' : 'bg-orange-500/8'
      }`} />
      <div className={`absolute top-1/3 left-10 w-[400px] h-[400px] rounded-full blur-[160px] pointer-events-none ${
        isDark ? 'bg-amber-600/10' : 'bg-amber-500/8'
      }`} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Headline & Value Proposition (Lenoretech Style) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Pill Badge (Lenoretech Style) */}
            <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              isDark 
                ? 'bg-zinc-900 border border-zinc-800 text-orange-400' 
                : 'bg-orange-50 border border-orange-200 text-orange-800 shadow-xs'
            }`}>
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              <span>{t('hero.badge')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl lg:text-6xl font-black tracking-tight leading-[1.15]">
              <span>{t('hero.title_part1')} </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600">
                {t('hero.title_highlight')}
              </span>
            </h1>

            {/* Sub-Headline with highlight (Lenoretech style: "We do qualified leads") */}
            <div className="flex items-center space-x-2 text-lg sm:text-xl font-bold">
              <span className={isDark ? 'text-zinc-300' : 'text-slate-700'}>{t('hero.we_do')}</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-orange-500 text-white font-extrabold shadow-sm">
                {t('hero.qualified_leads')}
              </span>
            </div>

            {/* Subtitle Description */}
            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
              isDark ? 'text-zinc-400' : 'text-slate-600'
            }`}>
              {t('hero.subtitle')}
            </p>

            {/* Dual CTAs (Claim Free Audit & Book Call) */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenWhatsAppModal(selectedIndustry.service, selectedIndustry.package)}
                className="px-6 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm sm:text-base shadow-xl shadow-orange-500/25 flex items-center justify-center space-x-2.5 transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <span>{t('hero.cta_audit')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenEmailModal(selectedIndustry.service, selectedIndustry.package)}
                className={`px-5 py-4 rounded-2xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                  isDark 
                    ? 'border-zinc-800 hover:border-zinc-600 text-zinc-300 hover:text-white bg-zinc-900/80' 
                    : 'border-slate-300 hover:border-slate-500 text-slate-800 hover:bg-slate-100 bg-white shadow-xs'
                }`}
              >
                <Mail className="w-4 h-4 text-orange-500" />
                <span>{t('hero.cta_call')}</span>
              </button>
            </div>

            {/* Trust Proof Points */}
            <div className={`pt-4 border-t flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2.5 sm:gap-6 text-xs ${
              isDark ? 'border-zinc-800/80 text-zinc-400' : 'border-slate-200 text-slate-500'
            }`}>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Zero Binding Lock-In (Month-to-Month)</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Transparent Weekly Reporting & Live Leads</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>100% Verified Indian GST Billing</span>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Metric & Industry Recommendation Card */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Floating Metric Card (Lenoretech Style: Organic Traffic +189%) */}
            <div className={`p-4 sm:p-6 rounded-3xl border shadow-xl relative overflow-hidden transition-all ${
              isDark 
                ? 'bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-950 border-zinc-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}>
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-zinc-800">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-500 flex items-center justify-center font-bold">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-600 block">
                      {t('hero.traffic_growth')}
                    </span>
                    <span className="text-sm font-black">Verified Client Metrics</span>
                  </div>
                </div>

                <div className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold">
                  ● LIVE DATA
                </div>
              </div>

              {/* 3 Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 py-4 border-b border-slate-200 dark:border-zinc-800 text-center">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-950">
                  <div className="text-lg font-black text-orange-500">6,400+</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">Leads</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-950">
                  <div className="text-lg font-black text-emerald-600">4.8x</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">ROAS</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-950">
                  <div className="text-lg font-black text-indigo-600">₹900L+</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">Revenue</div>
                </div>
              </div>

              {/* Industry Selector Tabs */}
              <div className="pt-4 space-y-2.5">
                <label className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
                  {language === 'hi' ? 'अपना व्यवसाय चुनें (तुरंत समाधान देखें):' : 'Select your industry to view roadmap:'}
                </label>

                <div className="grid grid-cols-2 gap-1.5">
                  {industries.map((ind) => (
                    <button
                      key={ind.id}
                      onClick={() => setSelectedIndustry(ind)}
                      className={`p-2 rounded-xl text-xs font-bold text-left transition-all flex items-center space-x-1.5 cursor-pointer ${
                        selectedIndustry.id === ind.id
                          ? 'bg-orange-500 text-white shadow-sm'
                          : isDark
                          ? 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{ind.emoji}</span>
                      <span className="truncate">{ind.label}</span>
                    </button>
                  ))}
                </div>

                {/* Selected Industry Card */}
                <div className={`p-4 rounded-2xl border text-xs space-y-2 mt-2 ${
                  isDark ? 'bg-zinc-950/80 border-zinc-800' : 'bg-orange-50/50 border-orange-200'
                }`}>
                  <h4 className="font-bold text-orange-600 dark:text-orange-400">
                    {selectedIndustry.headline}
                  </h4>
                  <p className={isDark ? 'text-zinc-300' : 'text-slate-600'}>
                    {selectedIndustry.recommendation}
                  </p>
                  <div className="pt-1 flex items-center justify-between font-semibold text-[11px]">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ✓ {selectedIndustry.expectedResult}
                    </span>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
