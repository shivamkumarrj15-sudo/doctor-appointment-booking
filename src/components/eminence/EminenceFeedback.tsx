import type { FC } from 'react';
import {
  Star,
  ThumbsUp,
  Plus,
  FileSpreadsheet,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEminence } from '../../context/EminenceContext';
import { exportFeedbackToExcel } from '../../utils/feedbackExcel';
import { Reveal } from './Reveal';

export const EminenceFeedback: FC = () => {
  const {
    feedbacks,
    feedbackMetrics,
    openFeedbackModal,
    lastAddedFeedbackId,
  } = useEminence();

  const marqueeItems = [...feedbacks, ...feedbacks];

  return (
    <section
      id="reviews"
      className="py-20 sm:py-28 bg-[#050507] border-t border-white/5 overflow-hidden relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header & Live Dynamic Rating Aggregator */}
        <Reveal animation="fade-up">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div className="space-y-3">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Verified Creator &amp; Brand Reviews</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                Rated{' '}
                <span className="inline-block px-3 py-0.5 bg-white text-black rounded-lg">
                  {feedbackMetrics.averageRating} ★
                </span>{' '}
                by Partners
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
                Real-time verified ratings and detailed client messages. Every new review updates our score immediately and saves directly to our Excel ledger.
              </p>
            </div>

            {/* Live Rating Summary Card + Action Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div
                key={feedbackMetrics.totalReviews}
                className="px-5 py-3.5 rounded-2xl bg-zinc-950 border border-white/15 flex items-center space-x-4 animate-select-pop"
              >
                <div>
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= Math.round(feedbackMetrics.numericAverage)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1 flex items-center space-x-2">
                    <Users className="w-3.5 h-3.5 text-white" />
                    <span>
                      <strong className="text-white">{feedbackMetrics.totalReviews}</strong>{' '}
                      Verified Clients •{' '}
                      <strong className="text-emerald-400">
                        {feedbackMetrics.recommendPercentage}% Recommend
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openFeedbackModal('manual')}
                  className="flex-1 sm:flex-initial px-5 py-3.5 rounded-full bg-white text-black font-black text-xs hover:bg-zinc-200 transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)] flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Feedback</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportFeedbackToExcel(feedbacks)}
                  title="Download Live Feedbacks as Microsoft Excel Workbook"
                  className="px-4 py-3.5 rounded-full bg-zinc-900 border border-white/15 hover:border-white/40 text-white font-semibold text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span className="hidden sm:inline">Excel (.xls)</span>
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Animated Continuous Ticker of Client Messages */}
        <Reveal animation="zoom-in" delayMs={120}>
          <div className="relative overflow-hidden py-2 mb-10">
            <div className="absolute left-0 inset-y-0 w-16 sm:w-28 bg-gradient-to-r from-[#050507] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 inset-y-0 w-16 sm:w-28 bg-gradient-to-l from-[#050507] to-transparent z-10 pointer-events-none" />

            <div className="animate-marquee-slow items-stretch gap-4">
              {marqueeItems.map((fb, idx) => {
                const isLatest = fb.id === lastAddedFeedbackId;
                return (
                  <div
                    key={`${fb.id}-${idx}`}
                    className={`w-[310px] sm:w-[360px] mx-2 p-6 rounded-3xl border flex flex-col justify-between shrink-0 transition-all ${
                      isLatest
                        ? 'bg-zinc-900 border-emerald-400/70 shadow-[0_0_30px_rgba(16,185,129,0.18)]'
                        : 'bg-zinc-950/90 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= fb.rating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                        {isLatest || fb.isNew ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black animate-pulse">
                            NEW LIVE REVIEW
                          </span>
                        ) : (
                          fb.recommend && (
                            <span className="px-2 py-0.5 rounded-full bg-white/5 text-zinc-300 text-[10px] font-semibold flex items-center space-x-1">
                              <ThumbsUp className="w-2.5 h-2.5 text-emerald-400" />
                              <span>Recommends</span>
                            </span>
                          )
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed line-clamp-4">
                        &ldquo;{fb.message}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-white">{fb.name}</div>
                        <div className="text-[11px] text-zinc-500">{fb.brandOrRole}</div>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 px-2 py-0.5 rounded bg-white/5 border border-white/10">
                        {fb.serviceTag}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Detailed Recent Feedback Cards Grid (Shows latest full messages clearly) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {feedbacks.slice(0, 3).map((fb, idx) => (
            <Reveal key={fb.id} animation="fade-up" delayMs={idx * 100}>
              <div
                className={`h-full p-6 rounded-3xl border transition-all flex flex-col justify-between ${
                  fb.id === lastAddedFeedbackId
                    ? 'bg-zinc-900 border-white shadow-[0_0_30px_rgba(255,255,255,0.12)] animate-select-pop'
                    : 'bg-zinc-950 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{fb.name}</span>
                    <span className="text-xs font-mono text-amber-400 font-bold">
                      {fb.rating}.0 ★
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{fb.message}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>{fb.brandOrRole}</span>
                  <span>{new Date(fb.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
