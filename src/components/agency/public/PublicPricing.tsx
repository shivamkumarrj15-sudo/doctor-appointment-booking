import { useState } from 'react';
import type { FC } from 'react';
import { 
  Check, 
  MessageSquare, 
  Mail, 
  Star, 
  Sparkles, 
  Sliders, 
  CheckCircle2
} from 'lucide-react';
import { AGENCY_PACKAGES } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicPricingProps {
  onOpenWhatsApp: (packageName: string) => void;
  onOpenEmail: (packageName: string) => void;
  onSelectPlan?: (packageName: string) => void;
  selectedPackageName?: string;
}

interface CustomModule {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: string;
  checked: boolean;
}

export const PublicPricing: FC<PublicPricingProps> = ({ 
  onOpenWhatsApp, 
  onOpenEmail,
  onSelectPlan,
  selectedPackageName
}) => {
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  const displayPackages = AGENCY_PACKAGES.slice(0, 3);
  const [internalSelectedPkgId, setInternalSelectedPkgId] = useState<string>(
    displayPackages.find(p => p.name === selectedPackageName)?.id || displayPackages[1]?.id || 'growth-pro-plan'
  );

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
      name: 'Google 3-Pack Maps & Local Review Dominance',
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
      name: '12x Viral Short-Form Reels & Scripting',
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

  const handleCardClick = (pkg: typeof displayPackages[0]) => {
    setInternalSelectedPkgId(pkg.id);
    if (onSelectPlan) {
      onSelectPlan(pkg.name);
    }
  };

  const handleConsultCustomWhatsApp = () => {
    const moduleNames = selectedModules.map((m) => m.name).join(', ');
    const pkgLabel = `Custom Plan: ${moduleNames} (Est: ₹${customMonthlyTotal}/mo)`;
    if (onSelectPlan) onSelectPlan(pkgLabel);
    onOpenWhatsApp(pkgLabel);
  };

  const handleConsultCustomEmail = () => {
    const moduleNames = selectedModules.map((m) => m.name).join(', ');
    const pkgLabel = `Custom Plan: ${moduleNames} (Est: ₹${customMonthlyTotal}/mo)`;
    if (onSelectPlan) onSelectPlan(pkgLabel);
    onOpenEmail(pkgLabel);
  };

  return (
    <section 
      id="packages" 
      className={`py-16 sm:py-20 relative overflow-hidden transition-colors ${
        isDark 
          ? 'bg-[#0A0B0E] text-white border-t border-zinc-800' 
          : 'bg-slate-50 text-slate-900 border-t border-slate-200'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/10 border border-amber-500/30 text-amber-500">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Honest & Transparent Retainers</span>
          </div>

          <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-zinc-950'}`}>
            Three Ways to Start.
          </h2>

          <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Clear deliverables. Zero binding lock-in contracts. Click any card to select your plan — it will auto-populate your WhatsApp consultation enquiry.
          </p>
        </div>

        {/* 3 Pricing Cards (Closely Packed, Animated Selection) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 items-stretch">
          {displayPackages.map((pkg) => {
            const isSelected = internalSelectedPkgId === pkg.id;
            const isPopular = pkg.id === 'growth-performance-pro';

            return (
              <div
                key={pkg.id}
                onClick={() => handleCardClick(pkg)}
                className={`relative rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer group ${
                  isSelected
                    ? isDark
                      ? 'bg-gradient-to-b from-amber-500/15 via-[#0F1420] to-[#0B0F17] border-2 border-amber-500 shadow-2xl shadow-amber-500/20 scale-[1.02] z-20'
                      : 'bg-white border-2 border-amber-500 shadow-2xl shadow-amber-500/20 scale-[1.02] z-20'
                    : isDark
                    ? 'bg-[#0B0F17] border border-zinc-800 hover:border-zinc-700 hover:-translate-y-1 hover:shadow-xl'
                    : 'bg-white border border-zinc-200 hover:border-zinc-300 hover:-translate-y-1 hover:shadow-lg'
                }`}
              >
                {/* Popular or Selected Ribbon */}
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black text-[10px] tracking-wider uppercase shadow-md flex items-center space-x-1">
                    <Star className="w-3 h-3 fill-black text-black" />
                    <span>Most Popular Choice</span>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Card Header & Radio Check */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-zinc-950'}`}>
                        {pkg.name}
                      </h3>
                      <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {pkg.tagline}
                      </p>
                    </div>

                    {/* Selection Radio Badge */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-amber-500 text-black shadow-md shadow-amber-500/40'
                        : isDark
                        ? 'border border-zinc-700 bg-zinc-900 text-transparent'
                        : 'border border-zinc-300 bg-zinc-100 text-transparent'
                    }`}>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  </div>

                  {/* Price Block */}
                  <div className={`p-3.5 rounded-2xl border transition-colors ${
                    isSelected
                      ? isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'
                      : isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-2xl sm:text-3xl font-black text-amber-500">
                        ₹{pkg.priceMonthly.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-xs font-semibold ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        / month
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5 flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      <span>{pkg.projectDuration} • Month-to-Month</span>
                    </div>
                  </div>

                  {/* Active Selection Indicator */}
                  {isSelected && (
                    <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-500 text-[10px] font-black flex items-center justify-center space-x-1.5 animate-fadeIn">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                      <span>Active Selection for Inquiry</span>
                    </div>
                  )}

                  {/* Features List */}
                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                      Scope Deliverables:
                    </span>
                    <ul className="space-y-2 text-xs">
                      {pkg.deliverables.slice(0, 5).map((f: string, i: number) => (
                        <li key={i} className="flex items-start space-x-2">
                          <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card CTA Actions */}
                <div className="pt-5 mt-5 border-t border-zinc-800/60 space-y-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardClick(pkg);
                      onOpenWhatsApp(pkg.name);
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 hover:bg-amber-600 text-black shadow-amber-500/25'
                        : isDark
                        ? 'bg-zinc-800 hover:bg-zinc-700 text-white'
                        : 'bg-zinc-900 hover:bg-black text-white'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Consult on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardClick(pkg);
                      onOpenEmail(pkg.name);
                    }}
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs border transition-colors flex items-center justify-center space-x-1.5 cursor-pointer ${
                      isDark
                        ? 'border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white'
                        : 'border-zinc-300 hover:border-zinc-400 text-zinc-700 hover:text-black'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Proposal</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Plan Modular Builder Drawer Trigger */}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowCustomBuilder(!showCustomBuilder)}
            className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${
              showCustomBuilder
                ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                : isDark
                ? 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {showCustomBuilder 
                ? 'Hide Custom Plan Builder' 
                : 'Need a customized mix of services? Click to build custom plan'}
            </span>
          </button>
        </div>

        {/* Custom Plan Builder Area */}
        {showCustomBuilder && (
          <div className={`mt-6 p-6 sm:p-8 rounded-3xl border animate-fadeIn transition-colors ${
            isDark ? 'bg-[#0B0F17] border-zinc-800' : 'bg-white border-zinc-200 shadow-xl'
          }`}>
            <div className="max-w-2xl mx-auto text-center mb-6">
              <h4 className="text-xl font-black">Build a Custom Retainer Plan</h4>
              <p className="text-xs text-zinc-400 mt-1">
                Toggle the specific modules you require. Your estimate will automatically update.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {customModules.map((m) => (
                <div
                  key={m.id}
                  onClick={() => toggleModule(m.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start space-x-3 ${
                    m.checked
                      ? 'border-amber-500 bg-amber-500/10 text-white'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                    m.checked ? 'bg-amber-500 text-black font-black text-xs' : 'border border-zinc-700'
                  }`}>
                    {m.checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold block">{m.name}</span>
                    <span className="text-[11px] text-amber-500 font-mono">
                      ₹{m.price.toLocaleString('en-IN')} {m.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs text-zinc-400 block">Estimated Retainer:</span>
                <span className="text-2xl font-black text-amber-500">
                  ₹{customMonthlyTotal.toLocaleString('en-IN')}/mo
                </span>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleConsultCustomWhatsApp}
                  className="flex-1 sm:flex-none py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Consult Custom on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleConsultCustomEmail}
                  className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl border border-zinc-700 hover:border-zinc-500 text-xs font-bold transition-colors cursor-pointer"
                >
                  Email Estimate
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
