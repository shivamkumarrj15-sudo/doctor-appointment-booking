import { useState } from 'react';
import type { FC } from 'react';
import {
  MessageCircle,
  Sparkles,
  TrendingUp,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import type { PortfolioItem } from '../../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../../utils/agencyWhatsApp';
import type { PageId } from '../AgencyNavbar';

interface PortfolioPageProps {
  onNavigate: (page: PageId) => void;
}

export const PortfolioPage: FC<PortfolioPageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Projects' },
    { id: 'healthcare', label: 'Healthcare & Clinics' },
    { id: 'ecommerce', label: 'E-Commerce' },
    { id: 'business', label: 'B2B & Local Business' },
    { id: 'landing', label: 'Landing Pages' },
  ];

  const filteredPortfolio =
    selectedCategory === 'all'
      ? agencyConfig.portfolio
      : agencyConfig.portfolio.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* 1. Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Proven Track Record</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Client Showcase &{' '}
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent">
            Measurable Proof
          </span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          We don't build placeholder mockups. We engineer live websites that bring real customers through your doors and onto your WhatsApp chat.
        </p>

        {/* Category Filter Pills */}
        <div className="pt-4 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Portfolio Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredPortfolio.map((item: PortfolioItem) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-200 flex flex-col justify-between group"
            >
              {/* Header Visual Box */}
              <div>
                <div
                  className={`h-48 bg-gradient-to-br ${item.gradient} p-6 sm:p-8 flex flex-col justify-between text-white relative`}
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/20">
                      {item.clientType}
                    </span>
                    <span className="text-[11px] font-mono text-white/80 bg-black/20 px-2.5 py-0.5 rounded-full">
                      Verified Client
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-8 space-y-4">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Impact Metric Banner */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-emerald-800 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>Impact Measured:</span>
                    </span>
                    <span className="font-black text-emerald-700">
                      {item.impactMetric}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="p-6 sm:p-8 pt-0 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
                <span className="text-xs text-slate-400 font-medium">
                  Designed & Launched by Shivam Web Agency
                </span>

                <a
                  href={buildAgencyWhatsAppUrl(
                    `Hello Shivam! I saw the case study for "${item.title}". I want a website with similar conversion features for my business.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Build One Like This</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Sri Ganganagar Regional Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-cyan-300 border border-blue-500/30 text-xs font-bold">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sri Ganganagar Local Business Spotlight</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Why Sri Ganganagar Businesses Are Upgrading To WhatsApp-First Websites
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              In Rajasthan, customers prefer direct communication. They don't want to fill 10 form fields or wait 3 days for an email reply. When a patient or client in Sri Ganganagar clicks on your website, a 1-tap WhatsApp connection closes the deal in minutes.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <a
                href={buildAgencyWhatsAppUrl(
                  'Hello Shivam Web Agency! I want to discuss how a WhatsApp-first website can help my local Sri Ganganagar business.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Talk to Shivam on WhatsApp (+91 8005844014)</span>
              </a>

              <button
                onClick={() => onNavigate('pricing')}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <span>Calculate Your Website Cost</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
