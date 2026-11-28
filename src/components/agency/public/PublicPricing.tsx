import { useState } from 'react';
import type { FC } from 'react';
import { 
  Check, 
  MessageSquare, 
  Mail, 
  Star, 
  Sparkles, 
  Sliders, 
  ShieldCheck
} from 'lucide-react';
import { AGENCY_PACKAGES } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicPricingProps {
  onOpenWhatsApp: (packageName: string) => void;
  onOpenEmail: (packageName: string) => void;
}

interface CustomModule {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: string;
  checked: boolean;
}

export const PublicPricing: FC<PublicPricingProps> = ({ onOpenWhatsApp, onOpenEmail }) => {
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  // Selected package state (user clicking directly on card selects it)
  const displayPackages = AGENCY_PACKAGES.slice(0, 3);
  const [selectedPkgId, setSelectedPkgId] = useState<string>(displayPackages[1]?.id || 'growth-performance-pro');

  // Custom Plan Modular Builder state
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [customModules, setCustomModules] = useState<CustomModule[]>([
    {
      id: 'mod-ai-seo',
      name: 'AI SEO & Perplexity / ChatGPT Citation Ranking',
      category: 'Organic Search',
      price: 7999,
      duration: '/ month',
      checked: true,
    },
    {
      id: 'mod-meta-ads',
      name: 'Meta (Instagram & Facebook) Verified Lead Gen Ads',
      category: 'Paid Performance',
      price: 9999,
      duration: '/ month',
      checked: true,
    },
    {
      id: 'mod-gmb',
      name: 'Google 3-Pack Maps & Local Review Growth',
      category: 'Local Search',
      price: 5999,
      duration: '/ month',
      checked: false,
    },
    {
      id: 'mod-web',
      name: 'High-Converting Next.js/React Agency Website',
      category: 'Web Tech',
      price: 14999,
      duration: 'one-time',
      checked: false,
    },
    {
      id: 'mod-reels',
      name: '12x Viral Short-Form Reels & Video Scripting',
      category: 'Content',
      price: 8999,
      duration: '/ month',
      checked: false,
    },
    {
      id: 'mod-crm',
      name: 'WhatsApp CRM & Automated Lead Notification Desk',
      category: 'Automation',
      price: 4999,
      duration: '/ month',
      checked: true,
    },
  ]);

  const toggleModule = (id: string) => {
    setCustomModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, checked: !m.checked } : m))
    );
  };

  const selectedModules = customModules.filter((m) => m.checked);
  const customMonthlyTotal = selectedModules
    .filter((m) => m.duration.includes('month'))
    .reduce((sum, m) => sum + m.price, 0);
  const customOneTimeTotal = selectedModules
    .filter((m) => m.duration.includes('one-time'))
    .reduce((sum, m) => sum + m.price, 0);

  const handleOrderCustomWhatsApp = () => {
    const moduleNames = selectedModules.map((m) => m.name).join(', ');
    const pkgLabel = `Custom Plan: ${moduleNames} (Est: ₹${customMonthlyTotal}/mo)`;
    onOpenWhatsApp(pkgLabel);
  };

  const handleOrderCustomEmail = () => {
    const moduleNames = selectedModules.map((m) => m.name).join(', ');
    const pkgLabel = `Custom Plan: ${moduleNames} (Est: ₹${customMonthlyTotal}/mo)`;
    onOpenEmail(pkgLabel);
  };

  return (
    <section 
      id="packages" 
      className={`py-16 sm:py-24 relative overflow-hidden transition-colors ${
        isDark 
          ? 'bg-[#0A0B0E] text-white border-t border-zinc-800' 
          : 'bg-slate-50 text-slate-900 border-t border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className={`inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isDark 
              ? 'bg-zinc-900 border border-zinc-800 text-orange-400' 
              : 'bg-orange-50 border border-orange-200 text-orange-700'
          }`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('pricing.badge')}</span>
          </div>

          <h2 className={`text-3xl sm:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {t('pricing.title')}
          </h2>

          <p className={`text-sm sm:text-base max-w-xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
            {t('pricing.subtitle')}
          </p>

          <p className="text-xs text-orange-600 dark:text-orange-400 font-semibold">
            {language === 'hi' 
              ? '💡 किसी भी कार्ड पर क्लिक करके अपना पसंदीदा प्लान चुनें:' 
              : '💡 Click any card below to select your desired plan:'}
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {displayPackages.map((pkg) => {
            const isSelected = selectedPkgId === pkg.id;

            return (
              <div
                key={pkg.id}
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative cursor-pointer ${
                  isSelected
                    ? isDark
                      ? 'bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-orange-500 shadow-2xl shadow-orange-500/20 scale-[1.03] ring-2 ring-orange-500/30'
                      : 'bg-white border-2 border-orange-500 shadow-xl shadow-orange-500/15 scale-[1.03] ring-4 ring-orange-500/10'
                    : isDark
                    ? 'bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700'
                    : 'bg-white border border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                {/* Most Popular Badge */}
                {pkg.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black uppercase tracking-widest flex items-center space-x-1 shadow-md">
                    <Star className="w-3 h-3 fill-white" />
                    <span>MOST POPULAR CHOICE</span>
                  </div>
                )}

                <div className="space-y-6">
                  
                  {/* Selection Indicator Radio */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected 
                          ? 'border-orange-500 bg-orange-500 text-white' 
                          : isDark ? 'border-zinc-700' : 'border-slate-300'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={`text-xs font-bold ${
                        isSelected ? 'text-orange-500 font-extrabold' : isDark ? 'text-zinc-400' : 'text-slate-500'
                      }`}>
                        {isSelected 
                          ? (language === 'hi' ? 'चयनित प्लान (Selected)' : 'Selected Plan') 
                          : (language === 'hi' ? 'चुनने के लिए क्लिक करें' : 'Click to Select')}
                      </span>
                    </div>

                    {isSelected && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300 font-bold">
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {pkg.name}
                    </h3>
                    <p className={`text-xs mt-1 min-h-[34px] leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {pkg.tagline}
                    </p>
                  </div>

                  {/* Price Display */}
                  <div className={`pt-2 pb-4 border-y ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
                    <div className="flex items-baseline space-x-1.5">
                      <span className={`text-4xl font-black font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        ₹{pkg.priceMonthly.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-xs font-medium ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                        {t('pricing.per_month')}
                      </span>
                    </div>
                    <span className={`text-[11px] mt-1 block ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                      {pkg.projectDuration} • कभी भी बंद कर सकते हैं
                    </span>
                  </div>

                  {/* Ad Spend Recommendation */}
                  <div className={`text-xs p-3 rounded-xl border ${
                    isDark 
                      ? 'text-orange-300/90 bg-zinc-950 border-zinc-800' 
                      : 'text-orange-800 bg-orange-50/70 border-orange-200'
                  }`}>
                    <strong>विज्ञापन बजट सुझाव:</strong> {pkg.adBudgetNote}
                  </div>

                  {/* Deliverables Checklist */}
                  <div className="space-y-2.5 pt-1">
                    <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                      isDark ? 'text-zinc-400' : 'text-slate-500'
                    }`}>
                      प्लान में शामिल विशेषताएं:
                    </span>
                    {pkg.deliverables.map((item, i) => (
                      <div key={i} className={`flex items-start space-x-2.5 text-xs ${
                        isDark ? 'text-zinc-300' : 'text-slate-700'
                      }`}>
                        <Check className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWhatsApp(pkg.name);
                    }}
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md ${
                      isSelected
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-orange-500/25'
                        : isDark
                        ? 'bg-zinc-800 hover:bg-zinc-700 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 fill-white" />
                    <span>{t('pricing.get_on_whatsapp')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEmail(pkg.name);
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                      isDark 
                        ? 'border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white' 
                        : 'border-slate-200 hover:border-slate-400 text-slate-600 hover:text-slate-900 bg-white'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t('pricing.get_proposal')}</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* 2. Custom Plan Option (कस्टम पैकेज बनाएं) */}
        <div className="max-w-4xl mx-auto mt-14">
          <div className="text-center mb-6">
            <button
              onClick={() => setShowCustomBuilder(!showCustomBuilder)}
              className={`inline-flex items-center space-x-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm border transition-all cursor-pointer shadow-sm ${
                showCustomBuilder
                  ? 'bg-orange-500 text-white border-orange-500 shadow-orange-500/20'
                  : isDark
                  ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-white border-slate-300 text-slate-800 hover:border-orange-500 hover:text-orange-600'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>
                {showCustomBuilder 
                  ? (language === 'hi' ? 'कस्टम बिल्डर छुपाएं' : 'Hide Custom Plan Builder') 
                  : (language === 'hi' ? '✨ क्या आपका काम इन तीनों में नहीं बैठता? यहाँ कस्टम पैकेज बनाएं' : '✨ Need a tailored mix? Click to build custom plan')}
              </span>
            </button>
          </div>

          {showCustomBuilder && (
            <div className={`p-6 sm:p-8 rounded-3xl border shadow-xl animate-fadeIn ${
              isDark 
                ? 'bg-zinc-900/90 border-zinc-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}>
              
              <div className="border-b pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xl font-black">
                    {language === 'hi' ? 'कस्टम मार्केटिंग पैकेज बिल्डर' : 'Custom Modular Plan Builder'}
                  </h4>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {language === 'hi' 
                      ? 'अपनी आवश्यकतानुसार सिर्फ वही मॉडयूल्स चुनें जिनकी आपके व्यवसाय को ज़रूरत है:' 
                      : 'Check exactly the modules your brand needs right now:'}
                  </p>
                </div>

                {/* Live Calculated Estimate */}
                <div className={`p-3 rounded-xl border text-right ${
                  isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-orange-50 border-orange-200'
                }`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-orange-600">
                    अनुमानित मासिक निवेश (Est. Monthly):
                  </span>
                  <span className="text-2xl font-black font-mono text-orange-500">
                    ₹{customMonthlyTotal.toLocaleString('en-IN')}
                  </span>
                  {customOneTimeTotal > 0 && (
                    <span className="text-[11px] text-slate-500 block">
                      + ₹{customOneTimeTotal.toLocaleString('en-IN')} एकमुश्त (one-time)
                    </span>
                  )}
                </div>
              </div>

              {/* Module Checkbox Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                {customModules.map((mod) => (
                  <div
                    key={mod.id}
                    onClick={() => toggleModule(mod.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start space-x-3 ${
                      mod.checked
                        ? isDark
                          ? 'border-orange-500 bg-orange-500/10 text-white'
                          : 'border-orange-500 bg-orange-50/60 text-slate-900'
                        : isDark
                        ? 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                      mod.checked 
                        ? 'border-orange-500 bg-orange-500 text-white' 
                        : isDark ? 'border-zinc-700 bg-zinc-900' : 'border-slate-300 bg-white'
                    }`}>
                      {mod.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold leading-snug">{mod.name}</span>
                        <span className="font-mono text-xs font-bold text-orange-500 ml-2 shrink-0">
                          ₹{mod.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <span className={`text-[10px] mt-1 inline-block ${
                        isDark ? 'text-zinc-500' : 'text-slate-400'
                      }`}>
                        {mod.category} • {mod.duration}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Custom Order Action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-zinc-800">
                <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    चयनित मॉडयूल्स: <strong>{selectedModules.length} आइटम</strong>। बिना लॉक-इन अनुबंध।
                  </span>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    onClick={handleOrderCustomWhatsApp}
                    className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 fill-white" />
                    <span>कस्टम प्लान WhatsApp पर भेजें</span>
                  </button>

                  <button
                    onClick={handleOrderCustomEmail}
                    className="flex-1 sm:flex-initial px-4 py-3 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    ईमेल प्रपोजल
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>

      </div>
    </section>
  );
};
