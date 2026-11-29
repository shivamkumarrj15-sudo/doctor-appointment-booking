import type { FC } from 'react';
import { ArrowUpRight, Layers, Play, TrendingUp, CheckCircle2, Sparkles } from 'lucide-react';
import { useEminence } from '../../context/EminenceContext';
import { Reveal } from './Reveal';

/**
 * Interactive Proof-of-Craft Showcase demonstrating Eminence's actual production systems:
 * Thumbnail A/B CTR engineering, Retention Post-Production timeline architecture, and Sponsorship Deal Pipelines.
 */
export const EminenceShowcase: FC = () => {
  const { setSelectedServices, openQuickModal } = useEminence();

  const handleInquireWork = (serviceTitle: string) => {
    setSelectedServices([serviceTitle]);
    openQuickModal('inquiry');
  };

  return (
    <section id="work" className="py-20 sm:py-24 bg-[#050507] border-t border-white/10 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <Reveal animation="fade-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-widest text-zinc-200">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Production Showcase</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                Engineered for{' '}
                <span className="inline-block px-3 py-0.5 bg-white text-black rounded-lg">
                  Performance
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed">
              Every asset we ship is structured around measurable viewer psychology — A/B thumbnail packaging, retention-paced timelines, and sponsor-ready integrations.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Thumbnail Design A/B CTR Engine */}
          <Reveal animation="fade-up" delayMs={80}>
            <div className="h-full rounded-3xl bg-[#0B0B10] border border-white/15 hover:border-white/35 p-6 sm:p-7 flex flex-col justify-between transition-all group space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    01 · CTR Packaging
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200">
                    24–48h Turnaround
                  </span>
                </div>

                {/* Visual A/B Packaging Preview */}
                <div className="rounded-2xl bg-black/80 border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-zinc-300">
                    <span className="font-semibold">A/B Thumbnail Test Suite</span>
                    <span className="inline-flex items-center space-x-1 text-emerald-400 font-mono font-bold">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>CTR Uplift</span>
                    </span>
                  </div>

                  {/* Variant A Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Standard Frame (Baseline)</span>
                      <span className="font-mono">4.4%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full w-[44%] rounded-full bg-zinc-500" />
                    </div>
                  </div>

                  {/* Variant B Winning Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-white font-semibold">
                      <span>Eminence Hero Hook (Variant B)</span>
                      <span className="font-mono text-emerald-400">9.1%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-emerald-400 to-white" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">High-Contrast Visual Hooks</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Multi-concept compositing, emotional focal framing, and mobile-legible contrast designed to win browse &amp; suggested feeds.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInquireWork('Thumbnail Design')}
                className="w-full py-3 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <span>Request Thumbnail Package</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>

          {/* Card 2: Video Editing Retention Timeline */}
          <Reveal animation="fade-up" delayMs={160}>
            <div className="h-full rounded-3xl bg-[#0B0B10] border border-white/15 hover:border-white/35 p-6 sm:p-7 flex flex-col justify-between transition-all group space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    02 · Retention Editing
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200">
                    4K Broadcast Suite
                  </span>
                </div>

                {/* Multi-Track Editing Timeline UI */}
                <div className="rounded-2xl bg-black/80 border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-zinc-300 mb-1">
                    <span className="inline-flex items-center space-x-1.5 font-semibold">
                      <Play className="w-3.5 h-3.5 text-white fill-white" />
                      <span>Timeline Architecture</span>
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">00:30 Hook Lock</span>
                  </div>

                  {/* Track rows */}
                  <div className="space-y-1.5 text-[10px] font-mono">
                    <div className="flex items-center gap-2">
                      <span className="w-10 text-zinc-400 shrink-0">V2 FX</span>
                      <div className="flex-1 flex gap-1">
                        <span className="h-4 w-1/3 rounded bg-white/85 text-black font-bold flex items-center justify-center">Hook</span>
                        <span className="h-4 w-1/4 rounded bg-white/25 text-white flex items-center justify-center">3D Cut</span>
                        <span className="h-4 flex-1 rounded bg-white/15 text-zinc-200 flex items-center justify-center">Motion</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-10 text-zinc-400 shrink-0">V1 Cut</span>
                      <div className="flex-1 flex gap-1">
                        <span className="h-4 w-2/5 rounded bg-zinc-700 text-zinc-200 flex items-center justify-center">A-Roll</span>
                        <span className="h-4 flex-1 rounded bg-zinc-800 text-zinc-300 flex items-center justify-center">Story Pacing</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-10 text-zinc-400 shrink-0">AUDIO</span>
                      <div className="flex-1 h-4 rounded bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 flex items-center justify-center">
                        Bespoke SFX + Mastered Stem (-14 LUFS)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Cinema-Grade Pacing &amp; SFX</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Precision sound design, dynamic captions, and visual pattern-interrupts engineered to eliminate early viewer drop-off.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInquireWork('Video Editing')}
                className="w-full py-3 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <span>Request Editing Retainer</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>

          {/* Card 3: Commercial Sponsorship Pipeline */}
          <Reveal animation="fade-up" delayMs={240}>
            <div className="h-full rounded-3xl bg-[#0B0B10] border border-white/15 hover:border-white/35 p-6 sm:p-7 flex flex-col justify-between transition-all group space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    03 · Brand Deals
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200">
                    End-to-End Execution
                  </span>
                </div>

                {/* Deal Pipeline Stage Preview */}
                <div className="rounded-2xl bg-black/80 border border-white/10 p-4 space-y-2">
                  {[
                    'Verified Brand Fit & Audience Match',
                    'CPM Valuation & Commercial Negotiation',
                    'Native Integration Script Approval',
                    'Deliverable Tracking & Conversion Audit',
                  ].map((stage, i) => (
                    <div
                      key={stage}
                      className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-white/10 text-xs text-zinc-200"
                    >
                      <span className="flex items-center space-x-2 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{stage}</span>
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400 shrink-0">0{i + 1}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Creator-Brand Matchmaking</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Zero awkward ad reads. We source aligned sponsors, negotiate fair commercial rates, and protect creator authenticity.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInquireWork('Sponsorships')}
                className="w-full py-3 rounded-full bg-white/10 hover:bg-white hover:text-black text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <span>Explore Sponsorship Deals</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Bottom quick alignment banner */}
        <Reveal animation="fade-up" delayMs={120}>
          <div className="rounded-2xl bg-[#0B0B10] border border-white/15 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3 text-sm text-zinc-200">
              <Layers className="w-4 h-4 text-white shrink-0" />
              <span>Need custom channel examples or rate cards for your niche?</span>
            </div>
            <button
              type="button"
              onClick={() => openQuickModal('inquiry')}
              className="px-5 py-2.5 rounded-full bg-white text-black font-bold text-xs hover:bg-zinc-200 transition-colors cursor-pointer shrink-0 flex items-center space-x-1.5"
            >
              <span>Request Portfolio via Gmail</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
