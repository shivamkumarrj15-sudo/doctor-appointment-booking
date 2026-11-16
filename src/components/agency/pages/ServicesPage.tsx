import type { FC } from 'react';
import {
  MessageCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Briefcase,
  ShoppingBag,
  Target,
  CalendarCheck,
  Zap,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import type { ServiceItem } from '../../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../../utils/agencyWhatsApp';
import type { PageId } from '../AgencyNavbar';

interface ServicesPageProps {
  onNavigate: (page: PageId) => void;
  onOpenAuditModal: () => void;
}

export const ServicesPage: FC<ServicesPageProps> = ({
  onNavigate,
  onOpenAuditModal,
}) => {
  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase':
        return <Briefcase className="w-6 h-6" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-6 h-6" />;
      case 'Target':
        return <Target className="w-6 h-6" />;
      case 'CalendarCheck':
        return <CalendarCheck className="w-6 h-6" />;
      case 'Zap':
      default:
        return <Zap className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* 1. Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Full-Spectrum Web Engineering</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Website Solutions Built For{' '}
          <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Maximum Revenue
          </span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Every business has unique customer journeys. We architect specialized websites engineered to capture leads, rank locally on Google, and automate WhatsApp inquiries.
        </p>
      </section>

      {/* 2. Detailed Service Stacks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-8">
          {agencyConfig.services.map((svc: ServiceItem, index: number) => {
            const isReversed = index % 2 === 1;
            return (
              <div
                key={svc.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs hover:shadow-lg transition-all duration-200"
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                    isReversed ? 'lg:flex-row-reverse' : ''
                  }`}
                >
                  {/* Left Column: Info & Details (7 cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        {getServiceIcon(svc.icon)}
                      </div>
                      {svc.popular && (
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          🔥 Highest ROI Choice
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                        {svc.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-blue-600 mt-0.5">
                        {svc.tagline}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {svc.description}
                    </p>

                    <div className="pt-2">
                      <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                        Key Features & Capabilities Included:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {svc.features.map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="text-xs text-slate-700 flex items-start gap-2"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Pricing & Action Box (5 cols) */}
                  <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200/90 space-y-5 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-semibold border-b border-slate-200/80 pb-2.5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-blue-600" />
                          <span>Delivery Timeline:</span>
                        </span>
                        <span className="font-bold text-slate-900">
                          {svc.deliveryTime}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          Investment Starting At
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className="text-3xl font-black text-slate-900">
                            ₹{svc.priceStartingAt.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs text-slate-500">
                            (All-Inclusive Package)
                          </span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 bg-white p-3 rounded-xl border border-slate-200/70 space-y-1">
                        <div className="font-semibold text-slate-700 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Guaranteed In This Service:</span>
                        </div>
                        <div>• Domain & Cloud hosting setup assistance</div>
                        <div>• WhatsApp lead capture pre-configured</div>
                        <div>• 15-30 days free support after launch</div>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <a
                        href={buildAgencyWhatsAppUrl(svc.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 active:scale-98 transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>Book On WhatsApp (+91 8005844014)</span>
                      </a>

                      <button
                        onClick={() => onNavigate('pricing')}
                        className="w-full py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 font-semibold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Compare With Other Packages</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Our 4-Step Agency Delivery Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Zero Confusion • Fast Delivery
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How We Build Your Website In 4 Simple Steps
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              No endless technical meetings. You talk directly with Shivam on WhatsApp, approve designs, and we launch your site.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'WhatsApp Discovery',
                desc: 'Share your business name, services, and photos on WhatsApp. We confirm requirements in 15 minutes.',
              },
              {
                step: '02',
                title: 'Design Blueprint',
                desc: 'Our UI/UX Designer builds a mobile-first layout blueprint & color scheme for your direct review.',
              },
              {
                step: '03',
                title: 'Code & WhatsApp Hook',
                desc: 'Our engineers build fast React/Tailwind code and connect direct WhatsApp booking & inquiry drafts.',
              },
              {
                step: '04',
                title: 'QA Testing & Launch',
                desc: 'We verify phone speed, SSL certificate, Google Map link, and launch your website live in 3-5 days.',
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3"
              >
                <div className="text-3xl font-black text-cyan-400">
                  {p.step}
                </div>
                <h3 className="font-bold text-base text-white">
                  {p.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center pt-4">
            <button
              onClick={onOpenAuditModal}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-900" />
              <span>Already Have A Site? Get A Free 10-Minute Audit</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
