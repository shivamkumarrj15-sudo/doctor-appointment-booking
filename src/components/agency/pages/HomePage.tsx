import { useState } from 'react';
import type { FC } from 'react';
import {
  MessageCircle,
  ArrowRight,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Eye,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../../utils/agencyWhatsApp';
import type { PageId } from '../AgencyNavbar';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenAuditModal: () => void;
}

export const HomePage: FC<HomePageProps> = ({
  onNavigate,
  onOpenAuditModal,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const heroWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I saw your website and want to get a high-converting website built for my business. Please share details.'
  );

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16 lg:pb-28 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200/60">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-400/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs sm:text-sm font-semibold shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Sri Ganganagar's Dedicated Web Agency</span>
              <span className="text-blue-300">•</span>
              <span className="text-slate-600 font-medium">
                Kedar Chowk, Purani Abadi
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.15]">
              Websites That Turn Visitors Into{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent">
                Paying WhatsApp Inquiries
              </span>
            </h1>

            {/* Subhead */}
            <p className="text-base sm:text-xl text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto">
              We design ultra-fast, mobile-first websites tailored for Sri Ganganagar businesses, clinics, retail shops, and firms that convert passive traffic into direct WhatsApp customers.
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <a
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-4 rounded-xl font-bold text-base shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 active:scale-98 transition-all cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>Get Instant WhatsApp Quote</span>
              </a>

              <button
                onClick={() => onNavigate('pricing')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-7 py-4 rounded-xl font-bold text-base shadow-md active:scale-98 transition-all cursor-pointer"
              >
                <span>View Packages & Pricing</span>
                <ArrowRight className="w-4 h-4 text-blue-400" />
              </button>
            </div>

            {/* Guarantee Notice */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span className="font-medium text-slate-700">3-5 Days Delivery</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-slate-700">100% Mobile Optimized</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span className="font-medium text-slate-700">Zero Hidden Charges</span>
              </div>
            </div>
          </div>

          {/* Interactive Live Preview Card */}
          <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-5 shadow-2xl shadow-slate-200/60 ring-1 ring-slate-100">
              {/* Browser Window Mock Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 px-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-mono text-slate-400 hidden sm:inline">
                    https://shivamwebagency.com/live-preview
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span>Google PageSpeed: 99/100</span>
                </div>
              </div>

              {/* Showcase inside browser */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 sm:p-10 text-white relative overflow-hidden">
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                      High-Conversion Architecture
                    </span>
                    <h3 className="text-xl sm:text-3xl font-extrabold text-white">
                      Built For Speed, WhatsApp Leads & Local Dominance
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Every website we craft includes automated WhatsApp draft routing, frictionless call buttons, local Google Maps integration, and responsive layouts designed specifically for smartphone users.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-medium text-slate-200">
                        ⚡ React & Tailwind
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-medium text-slate-200">
                        📱 WhatsApp Webhook Ready
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-medium text-slate-200">
                        📍 Sri Ganganagar SEO
                      </span>
                    </div>
                  </div>

                  {/* Preview Metrics Card */}
                  <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-white/10 space-y-4 text-center">
                    <div className="text-3xl sm:text-4xl font-black text-amber-400">
                      +340%
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Average Inquiries Growth
                    </div>
                    <div className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
                      Compared to basic static template websites
                    </div>
                    <button
                      onClick={() => onNavigate('portfolio')}
                      className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Explore Case Studies</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Real Stats Counter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {agencyConfig.stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs text-center space-y-1 hover:border-blue-300 transition-colors"
            >
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. The Psychological Problem / Solution Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-12 text-white relative overflow-hidden shadow-xl">
          <div className="max-w-3xl space-y-4 mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
              <span>⚠️ The Brutal Reality</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Why 90% of Local Business Websites Fail to Bring Any Inquiries
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Most local businesses hire cheap freelance developers who deliver slow, generic templates. Visitors land on the site, find no quick way to chat on WhatsApp, wait 5 seconds for slow images to load, and leave to call your competitor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* The Old Way */}
            <div className="bg-white/5 border border-rose-500/20 rounded-2xl p-6 space-y-4">
              <div className="font-bold text-rose-400 flex items-center gap-2 text-base">
                <span>❌ Old & Outdated Websites</span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>Slow 4-6 second loading speed makes 60% of visitors bounce.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>Complex contact forms that nobody on a mobile phone wants to fill.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>No direct WhatsApp connection — lost lead opportunity forever.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>Not listed properly on Google Maps Sri Ganganagar.</span>
                </li>
              </ul>
            </div>

            {/* The Shivam Web Agency Way */}
            <div className="bg-gradient-to-br from-blue-900/60 to-slate-900 border border-blue-500/40 rounded-2xl p-6 space-y-4 shadow-lg shadow-blue-950/50">
              <div className="font-bold text-emerald-400 flex items-center gap-2 text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>The Shivam Web Agency Conversion Engine</span>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Sub-second load times on 4G/5G mobile networks.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>1-Tap Direct WhatsApp Leads:</strong> Name & requirements automatically formatted.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Psychology-driven visual layout that commands high prices & authority.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Integrated Google Maps directions & local SEO indexing.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-slate-300 text-center sm:text-left">
              Want us to check how your current website is performing?
            </span>
            <button
              onClick={onOpenAuditModal}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs sm:text-sm transition-all cursor-pointer"
            >
              Get Free 10-Minute Audit
            </button>
          </div>
        </div>
      </section>

      {/* 4. Core Services Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Web Development Solutions
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Tailored Websites For Every Business Goal
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Select the exact web solution you need. Every package comes standard with direct WhatsApp integration.
            </p>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-bold text-sm cursor-pointer"
          >
            <span>View All Detailed Services</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {agencyConfig.services.slice(0, 3).map((svc) => (
            <div
              key={svc.id}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 hover:border-blue-400 hover:shadow-xl transition-all duration-200 flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg group-hover:scale-105 transition-transform">
                    <Zap className="w-6 h-6" />
                  </div>
                  {svc.popular && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      Most In Demand
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 mb-1">
                    {svc.title}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 mb-2">
                    {svc.tagline}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {svc.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  {svc.features.slice(0, 3).map((feat, fIdx) => (
                    <div
                      key={fIdx}
                      className="text-xs text-slate-700 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Starting At
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    ₹{svc.priceStartingAt.toLocaleString('en-IN')}
                  </span>
                </div>
                <a
                  href={buildAgencyWhatsAppUrl(svc.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Enquire</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Featured Portfolio Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Real Proof
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Recent Work That Generated Real Business
          </h2>
          <p className="text-sm text-slate-600">
            Take a look at how we helped regional clients upgrade from zero leads to consistent WhatsApp customer inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {agencyConfig.portfolio.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
            >
              <div
                className={`h-40 bg-gradient-to-r ${item.gradient} p-6 flex flex-col justify-end text-white relative`}
              >
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
                  {item.clientType}
                </div>
                <h4 className="font-extrabold text-xl text-white">
                  {item.title}
                </h4>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-800">
                    Result Delivered:
                  </span>
                  <span className="font-extrabold text-emerald-700">
                    {item.impactMetric}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>

                  <a
                    href={buildAgencyWhatsAppUrl(
                      `Hello Shivam! I saw the case study for "${item.title}". I want a similar website for my business.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Order Similar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-2">
          <button
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
          >
            <span>Explore Complete Portfolio (4+ Projects)</span>
            <ArrowRight className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      </section>

      {/* 6. Pricing Snapshot */}
      <section className="bg-slate-50 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Clear & Transparent Pricing
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Invest In A Website That Pays For Itself
            </h2>
            <p className="text-sm text-slate-600">
              No hidden fees. Free domain & hosting setup guidance included. 100% money-back satisfaction guarantee.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {agencyConfig.pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                  plan.popular
                    ? 'bg-white border-2 border-blue-600 shadow-xl relative scale-102 z-10'
                    : 'bg-white border border-slate-200 shadow-xs'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow-sm">
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="font-extrabold text-xl text-slate-900">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {plan.description}
                    </p>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-slate-900">
                        ₹{plan.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        ₹{plan.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-xs text-emerald-600 font-semibold block mt-1">
                      Delivery in {plan.deliveryTime}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    {plan.features.slice(0, 5).map((feat, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-700 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100">
                  <a
                    href={buildAgencyWhatsAppUrl(plan.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer ${
                      plan.popular
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Choose {plan.name}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-2">
            <button
              onClick={() => onNavigate('pricing')}
              className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 underline underline-offset-4 cursor-pointer"
            >
              Need a custom estimate? Try our Interactive Website Cost Calculator →
            </button>
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions (Accordion) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Got Questions?
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Everything You Need To Know
          </h2>
          <p className="text-sm text-slate-600">
            Transparent answers to all your website building questions.
          </p>
        </div>

        <div className="space-y-3">
          {agencyConfig.faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="border border-slate-200 rounded-2xl bg-white overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-blue-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Local Sri Ganganagar Map & CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                <span>Visit Us in Sri Ganganagar</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Ready to Build a Website That Actually Sells?
              </h2>
              <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                Connect with Shivam directly on WhatsApp. We can discuss your business goals, prepare a layout blueprint, and have your website live in just 3-5 days.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-98 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Chat on WhatsApp (+91 8005844014)</span>
                </a>
                <button
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3.5 rounded-xl font-bold text-sm transition-all cursor-pointer"
                >
                  <span>Office Address & Map</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Contact & Address Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 space-y-3">
              <div className="text-xs uppercase font-bold text-amber-300 tracking-wider">
                Office Headquarters
              </div>
              <div className="text-lg font-bold text-white">
                {agencyConfig.name}
              </div>
              <p className="text-xs text-blue-100">
                {agencyConfig.contact.location.fullAddress}
              </p>
              <div className="pt-2 border-t border-white/10 text-xs text-blue-200 space-y-1">
                <div>🕒 {agencyConfig.contact.workingHours}</div>
                <div>📞 Phone: {agencyConfig.contact.phoneFormatted}</div>
                <div>💬 WhatsApp: 8005844014</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
