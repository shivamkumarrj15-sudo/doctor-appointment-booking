import type { FC } from 'react';
import { ArrowRight, Mail, Sparkles, CheckCircle2, Star } from 'lucide-react';
import { EMINENCE_BRAND } from '../../config/eminenceData';
import { useEminence } from '../../context/EminenceContext';

interface EminenceHeroProps {
  onScrollTo: (id: string) => void;
}

export const EminenceHero: FC<EminenceHeroProps> = ({ onScrollTo }) => {
  const { openQuickModal, selectedServices, feedbackMetrics } = useEminence();

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-16 overflow-hidden bg-[#050507]"
    >
      {/* Architectural Grid & Radial Spotlight Backdrop */}
      <div className="absolute inset-0 bg-architectural-grid opacity-70 pointer-events-none" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full bg-white/[0.08] blur-[120px] animate-spotlight pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-[#050507] to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
        {/* Eyebrow Pill */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-md text-xs font-medium text-zinc-300 animate-fade-up">
          <Sparkles className="w-3.5 h-3.5 text-white" />
          <span>{EMINENCE_BRAND.tagline}</span>
        </div>

        {/* High-Contrast Editorial Headline (SychnoX Inspired) */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.08] animate-fade-up">
          <span>The House of </span>
          <span className="inline-block px-3 sm:px-4 py-0.5 mx-1 bg-white text-black rounded-xl -rotate-1 shadow-[0_0_30px_rgba(255,255,255,0.25)]">
            New Generation
          </span>
          <br className="hidden sm:block" />
          <span> of Influence.</span>
        </h1>

        {/* Mission Subheading */}
        <p className="max-w-2xl mx-auto text-sm sm:text-lg text-zinc-400 leading-relaxed font-normal animate-fade-up">
          We architect bespoke digital solutions for high-tier creators, brands, and modern media ventures — transforming concepts into commanding creative authority.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 animate-fade-up">
          <button
            type="button"
            onClick={() => openQuickModal('inquiry')}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center space-x-2 cursor-pointer group"
          >
            <Mail className="w-4 h-4" />
            <span>
              {selectedServices.length > 0
                ? `Start With ${selectedServices.length} Selected`
                : "Let's Talk via Gmail"}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => onScrollTo('services')}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-zinc-900/90 text-white border border-white/15 hover:border-white/35 hover:bg-zinc-800/80 active:scale-95 font-semibold text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Explore Capabilities</span>
          </button>
        </div>

        {/* Hero Animated Studio Photo & Command Stage (SychnoX Inspired) */}
        <div className="pt-6 sm:pt-10 animate-fade-up">
          <div className="relative max-w-4xl mx-auto rounded-3xl border border-white/15 bg-zinc-950 overflow-hidden shadow-2xl group">
            <div className="relative h-64 sm:h-96 overflow-hidden">
              <img
                src="./images/hero-agency.jpg"
                alt="Eminence creative strategists collaborating in studio"
                className="w-full h-full object-cover object-center animate-ken-burns opacity-85 group-hover:opacity-95 transition-opacity duration-700"
              />
              {/* Seamless vignette gradient blending photo into obsidian UI */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050507]/60 via-transparent to-[#050507]/60" />

              {/* Top Glowing Edge */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

              {/* Overlaid Floating Kinetic Rating Pill */}
              <button
                type="button"
                onClick={() => onScrollTo('reviews')}
                className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 px-4 py-2.5 rounded-2xl bg-zinc-950/85 backdrop-blur-xl border border-white/20 flex items-center space-x-3 shadow-2xl animate-float cursor-pointer hover:border-white/40 transition-colors"
              >
                <div className="flex items-center space-x-1 text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="text-sm font-black text-white">
                    {feedbackMetrics.averageRating}
                  </span>
                </div>
                <span className="h-4 w-px bg-white/15" />
                <div className="text-left">
                  <div className="text-[11px] font-bold text-white leading-tight">
                    Trusted by {feedbackMetrics.totalReviews}+ Partners
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    {feedbackMetrics.recommendPercentage}% Recommend Eminence
                  </div>
                </div>
              </button>

              {/* Overlaid Tag Chips */}
              <div className="hidden sm:flex absolute bottom-6 right-6 flex-wrap gap-1.5 justify-end">
                {['Sponsorships', 'Thumbnails', 'Video Editing', 'Creative'].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-zinc-200 flex items-center space-x-1.5"
                  >
                    <CheckCircle2 className="w-3 h-3 text-white" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
