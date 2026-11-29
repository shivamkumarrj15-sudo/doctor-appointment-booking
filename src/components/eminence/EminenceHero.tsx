import type { FC } from 'react';
import { ArrowRight, Mail, Sparkles, CheckCircle2, Play } from 'lucide-react';
import { EMINENCE_BRAND } from '../../config/eminenceData';
import { useEminence } from '../../context/EminenceContext';

interface EminenceHeroProps {
  onScrollTo: (id: string) => void;
}

export const EminenceHero: FC<EminenceHeroProps> = ({ onScrollTo }) => {
  const { openQuickModal, selectedServices } = useEminence();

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
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center space-x-2 cursor-pointer group"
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
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-zinc-900/90 text-white border border-white/15 hover:border-white/35 hover:bg-zinc-800/80 font-semibold text-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Explore Capabilities</span>
          </button>
        </div>

        {/* Hero Visual Showcase Card (SychnoX Studio Aesthetic) */}
        <div className="pt-8 sm:pt-12 animate-fade-up">
          <div className="relative max-w-4xl mx-auto rounded-3xl border border-white/12 bg-gradient-to-b from-zinc-900/70 to-zinc-950/95 p-5 sm:p-8 shadow-2xl overflow-hidden group">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div className="absolute -right-24 -top-24 w-64 h-64 rounded-full bg-white/[0.04] blur-3xl group-hover:bg-white/[0.08] transition-colors duration-700" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-left">
              {/* Left Creator Authority Card */}
              <div className="md:col-span-2 space-y-4">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Full-Spectrum Creator &amp; Brand Production</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  Sponsorships, Conversion Thumbnails, Retention Editing &amp; Creative Systems under one roof.
                </h2>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Sponsorships', 'Thumbnail Design', 'Video Editing', 'Digital Creative'].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-xs text-zinc-300 flex items-center space-x-1.5"
                    >
                      <CheckCircle2 className="w-3 h-3 text-white" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Kinetic Metric Pill */}
              <div className="p-5 rounded-2xl bg-black/70 border border-white/10 space-y-3 animate-float">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-widest text-zinc-500 font-bold">
                    Agency Output
                  </span>
                  <div className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center">
                    <Play className="w-3 h-3 fill-black ml-0.5" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-black text-white">1M+</div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Monthly creator &amp; sponsor impressions engineered
                  </p>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>80+ Ventures</span>
                  <span className="text-emerald-400 font-semibold">Active Desk</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
