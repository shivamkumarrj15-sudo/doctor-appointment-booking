import type { FC } from 'react';
import { Award, Layers, Zap, Quote } from 'lucide-react';
import { EMINENCE_BRAND } from '../../config/eminenceData';
import { Reveal } from './Reveal';

export const EminenceAbout: FC = () => {
  const pillars = [
    {
      icon: <Award className="w-5 h-5" />,
      title: 'Proven Track Record',
      desc: 'Built for high-tier creators and modern ventures demanding measurable CTR, sponsorship ROI, and audience retention.',
    },
    {
      icon: <Layers className="w-5 h-5" />,
      title: 'Tailored Production',
      desc: 'Zero templates. Every thumbnail, edit, and sponsorship integration is engineered around your distinct voice.',
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'End-to-End Execution',
      desc: 'From creative asset pipelines to commercial brand matchmaking, our team handles the heavy lifting seamlessly.',
    },
  ];

  return (
    <section id="about" className="py-20 sm:py-28 bg-[#050507] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full bg-white/[0.04] blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 space-y-16">
        {/* About Statement Block with Animated Studio Production Photo Banner */}
        <Reveal animation="fade-up">
          <div className="rounded-3xl bg-zinc-950 border border-white/10 overflow-hidden shadow-2xl">
            {/* Cinematic Full HD Studio Production Image Header */}
            <div className="relative h-64 sm:h-96 overflow-hidden group">
              <img
                src="./images/studio-production.jpg"
                alt="Eminence post-production suite and creative director workstation"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center animate-ken-burns opacity-95 group-hover:opacity-100 transition-opacity duration-700"
              />
              {/* Subtle cinematic gradient preserving Full HD studio clarity */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#050507]/40 via-transparent to-transparent pointer-events-none" />

              {/* Animated Top Rim Glaze */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

              <div className="absolute bottom-6 inset-x-6 flex flex-col items-center text-center z-10">
                <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-widest text-zinc-300 mb-3 shadow-lg">
                  <span>About Eminence</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">
                  Operating at the Forefront of Digital Production
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-10 text-center space-y-8">
              <p className="max-w-3xl mx-auto text-sm sm:text-base text-zinc-300 leading-relaxed">
                {EMINENCE_BRAND.aboutParagraph}
              </p>

              {/* 3-Pillar Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {pillars.map((pillar, idx) => (
                  <Reveal key={pillar.title} animation="fade-up" delayMs={idx * 120}>
                    <div className="h-full p-6 rounded-2xl bg-black/70 border border-white/10 hover:border-white/30 hover:-translate-y-1 transition-all duration-300 space-y-3 group">
                      <div className="w-9 h-9 rounded-xl bg-white/10 group-hover:bg-white group-hover:text-black text-white flex items-center justify-center transition-colors">
                        {pillar.icon}
                      </div>
                      <h3 className="text-base font-bold text-white">{pillar.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{pillar.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Editorial Quote Block */}
        <Reveal animation="zoom-in" delayMs={100}>
          <div className="max-w-3xl mx-auto text-center space-y-4 px-2">
            <Quote className="w-8 h-8 text-zinc-700 mx-auto" />
            <blockquote className="text-lg sm:text-2xl font-medium text-zinc-200 leading-relaxed">
              &ldquo;Working with Eminence redefined our channel trajectory. Their sponsorship pipeline, retention editing, and thumbnail systems turned views into commanding brand authority.&rdquo;
            </blockquote>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              — Partner Creator Network • Eminence Roster
            </p>
          </div>
        </Reveal>

        {/* Big Stats Cards (80+ & 1M+) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EMINENCE_BRAND.stats.map((stat, idx) => (
            <Reveal
              key={stat.label}
              animation={idx === 0 ? 'fade-left' : 'fade-right'}
              delayMs={idx * 120}
            >
              <div className="relative rounded-3xl p-8 sm:p-10 bg-zinc-950 border border-white/10 hover:border-white/30 hover:-translate-y-1 transition-all duration-300 overflow-hidden group">
                <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/[0.04] blur-2xl group-hover:bg-white/[0.1] transition-colors" />
                <div className="text-5xl sm:text-7xl font-black tracking-tighter text-white mb-3 group-hover:scale-105 origin-left transition-transform duration-300">
                  {stat.value}
                </div>
                <p className="text-sm sm:text-base font-medium text-zinc-400">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
