import type { FC } from 'react';
import { Search, PenTool, Rocket, BarChart3, CheckCircle2 } from 'lucide-react';

export const PublicProcess: FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Deep Market & Competitor Audit',
      description: 'We analyze your local market in Sri Ganganagar or nationally, your top 3 competitors, keyword bid landscape, and identify the highest-margin services.',
      icon: Search,
      highlight: 'Day 1 - 2',
    },
    {
      step: '02',
      title: 'High-Converting Funnel & Creatives',
      description: 'We construct dedicated responsive landing pages, persuasive ad copy, and high-CTR video/graphics that address customer pain points directly.',
      icon: PenTool,
      highlight: 'Day 3 - 5',
    },
    {
      step: '03',
      title: 'Multi-Channel Traffic Activation',
      description: 'We launch precision-targeted Meta Ads, Google Search keywords, and Google Business Profile geotargeting with negative keyword exclusions.',
      icon: Rocket,
      highlight: 'Day 5 - 7',
    },
    {
      step: '04',
      title: 'Automated CRM Ingestion & Daily ROAS Scale',
      description: 'Leads arrive instantly on your WhatsApp and CRM. Our ads specialists optimize daily bids, prune underperforming ads, and maximize revenue.',
      icon: BarChart3,
      highlight: 'Ongoing 24/7',
    },
  ];

  return (
    <section id="process" className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-100/60 px-3 py-1 rounded-full">
            Engineering Lead Generation
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How We Deliver Predictable Customer Flow
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            A structured, 4-phase deployment system built from managing 180+ successful campaigns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all space-y-4 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-slate-300">{item.step}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                    {item.highlight}
                  </span>
                </div>

                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.description}</p>
                </div>

                <div className="pt-2 flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Quality Assurance Check</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
