import { useState, useMemo } from 'react';
import type { FC } from 'react';
import {
  MessageCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Calculator,
  ArrowRight,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import type { PricingPlan } from '../../../config/agencyConfig';
import {
  buildAgencyWhatsAppUrl,
  generateCalculatorQuote,
} from '../../../utils/agencyWhatsApp';
import type { PageId } from '../AgencyNavbar';

interface PricingPageProps {
  onNavigate: (page: PageId) => void;
  onOpenAuditModal: () => void;
}

export const PricingPage: FC<PricingPageProps> = ({
  onNavigate,
  onOpenAuditModal,
}) => {
  // Calculator state
  const [pageCount, setPageCount] = useState<number>(5);
  const [hasPaymentGateway, setHasPaymentGateway] = useState<boolean>(false);
  const [hasEcommerce, setHasEcommerce] = useState<boolean>(false);
  const [hasSeoOptimization, setHasSeoOptimization] = useState<boolean>(true);
  const [hasHindiEnglishBilingual, setHasHindiEnglishBilingual] =
    useState<boolean>(false);

  // Dynamic price calculation
  const calculatedEstimate = useMemo(() => {
    let base = 3999; // base for 1 page
    if (pageCount > 1) {
      base += (pageCount - 1) * 800; // Rs 800 per additional page
    }
    if (hasPaymentGateway) base += 2500;
    if (hasEcommerce) base += 4500;
    if (hasSeoOptimization) base += 1000;
    if (hasHindiEnglishBilingual) base += 1500;

    return base;
  }, [
    pageCount,
    hasPaymentGateway,
    hasEcommerce,
    hasSeoOptimization,
    hasHindiEnglishBilingual,
  ]);

  const handleCalculatorWhatsAppClick = () => {
    const selectedFeatures: string[] = [];
    selectedFeatures.push(`${pageCount} Custom Mobile-Friendly Pages`);
    selectedFeatures.push('1-Tap WhatsApp Lead Drafting (Included)');
    selectedFeatures.push('Free SSL & Cloud Hosting Setup (Included)');
    if (hasSeoOptimization) selectedFeatures.push('Google Business & Local SEO');
    if (hasPaymentGateway)
      selectedFeatures.push('Razorpay/UPI Payment Gateway');
    if (hasEcommerce) selectedFeatures.push('Product Catalog & Cart System');
    if (hasHindiEnglishBilingual)
      selectedFeatures.push('Bilingual Support (Hindi + English)');

    const message = generateCalculatorQuote({
      pageCount,
      features: selectedFeatures,
      totalPrice: calculatedEstimate,
    });

    const url = buildAgencyWhatsAppUrl(message);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* 1. Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
          <span>Transparent Local Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Invest In A Website That{' '}
          <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Pays For Itself
          </span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          No vague quotes or hidden surprises. Choose an all-inclusive package or customize your exact needs using our interactive calculator below.
        </p>
      </section>

      {/* 2. Three Transparent Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {agencyConfig.pricingPlans.map((plan: PricingPlan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 ${
                plan.popular
                  ? 'bg-white border-2 border-blue-600 shadow-xl relative scale-102 z-10'
                  : 'bg-white border border-slate-200 shadow-xs'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-black uppercase tracking-wider px-4 py-1 rounded-full shadow-md">
                  {plan.badge}
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <h3 className="font-black text-2xl text-slate-900">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                <div className="pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-slate-900">
                      ₹{plan.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      ₹{plan.originalPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-xs">
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Delivery in {plan.deliveryTime}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500 font-medium">One-Time Fee</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                    What's Included:
                  </span>
                  {plan.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-slate-700 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <a
                  href={buildAgencyWhatsAppUrl(plan.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer ${
                    plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-98'
                      : 'bg-slate-900 hover:bg-slate-800 text-white active:scale-98'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Order on WhatsApp ({plan.name})</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Website Cost Calculator */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl space-y-8">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
              <Calculator className="w-3.5 h-3.5 text-cyan-300" />
              <span>Interactive ROI & Price Calculator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Estimate Your Custom Website In 30 Seconds
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Customize pages, payments, and features to calculate your exact investment. Export straight to Shivam on WhatsApp.
            </p>
          </div>

          <div className="space-y-6 bg-white/5 p-6 rounded-2xl border border-white/10">
            {/* Slider: Number of Pages */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <label htmlFor="pricingPageCountInput" className="font-bold text-slate-200">
                  Number of Required Website Pages:
                </label>
                <span className="text-lg font-black text-cyan-400 bg-white/10 px-3 py-1 rounded-lg">
                  {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
                </span>
              </div>
              <input
                id="pricingPageCountInput"
                type="range"
                min="1"
                max="15"
                step="1"
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>1 Page (Landing page)</span>
                <span>5 Pages (Standard Business)</span>
                <span>15 Pages (Large Enterprise)</span>
              </div>
            </div>

            {/* Checkbox Features */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                Additional Modules & Features:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors border border-white/10">
                  <input
                    type="checkbox"
                    checked={hasPaymentGateway}
                    onChange={(e) => setHasPaymentGateway(e.target.checked)}
                    className="w-4 h-4 rounded-sm text-cyan-500 focus:ring-0 accent-cyan-400"
                  />
                  <div className="text-xs">
                    <span className="font-semibold block text-white">
                      Online Payment Gateway (+₹2,500)
                    </span>
                    <span className="text-slate-400">
                      Razorpay, PhonePe & UPI checkout
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors border border-white/10">
                  <input
                    type="checkbox"
                    checked={hasEcommerce}
                    onChange={(e) => setHasEcommerce(e.target.checked)}
                    className="w-4 h-4 rounded-sm text-cyan-500 focus:ring-0 accent-cyan-400"
                  />
                  <div className="text-xs">
                    <span className="font-semibold block text-white">
                      Product Catalog & Cart (+₹4,500)
                    </span>
                    <span className="text-slate-400">
                      Sell physical products with stock tracking
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors border border-white/10">
                  <input
                    type="checkbox"
                    checked={hasSeoOptimization}
                    onChange={(e) => setHasSeoOptimization(e.target.checked)}
                    className="w-4 h-4 rounded-sm text-cyan-500 focus:ring-0 accent-cyan-400"
                  />
                  <div className="text-xs">
                    <span className="font-semibold block text-white">
                      Local Google SEO Setup (+₹1,000)
                    </span>
                    <span className="text-slate-400">
                      Rank for Sri Ganganagar search terms
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors border border-white/10">
                  <input
                    type="checkbox"
                    checked={hasHindiEnglishBilingual}
                    onChange={(e) =>
                      setHasHindiEnglishBilingual(e.target.checked)
                    }
                    className="w-4 h-4 rounded-sm text-cyan-500 focus:ring-0 accent-cyan-400"
                  />
                  <div className="text-xs">
                    <span className="font-semibold block text-white">
                      Bilingual (Hindi + English) (+₹1,500)
                    </span>
                    <span className="text-slate-400">
                      1-Tap language switcher for local audience
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Calculator Output */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-950 border border-blue-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs uppercase font-bold text-cyan-300 tracking-wider block">
                Estimated Project Total:
              </span>
              <div className="text-4xl font-black text-white mt-0.5">
                ₹{calculatedEstimate.toLocaleString('en-IN')}
              </div>
              <span className="text-xs text-slate-300 mt-1 block">
                Includes Free SSL, WhatsApp lead hook & 30-day support
              </span>
            </div>

            <button
              onClick={handleCalculatorWhatsAppClick}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Send This Estimate On WhatsApp</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. Trust & Peace of Mind Guarantee & Audit Trigger */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
          <div className="font-bold text-emerald-900 flex items-center justify-center gap-2 text-base">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>100% Satisfaction & Zero Risk Guarantee</span>
          </div>
          <p className="text-xs sm:text-sm text-emerald-800 max-w-xl mx-auto leading-relaxed">
            We build your layout preview first. You only make the final payment when you are completely satisfied with the look, speed, and mobile responsiveness of your website.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
          <h3 className="font-bold text-base text-slate-900">
            Have an existing website that needs upgrading?
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Get a completely free 10-minute speed and conversion audit to see what's holding your business back.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenAuditModal}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs cursor-pointer shadow-xs"
            >
              Request Free Website Audit
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer flex items-center gap-1"
            >
              <span>Contact Us Directly</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
