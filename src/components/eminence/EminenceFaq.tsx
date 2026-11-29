import { useState } from 'react';
import type { FC } from 'react';
import { ChevronDown } from 'lucide-react';
import { EMINENCE_FAQS } from '../../config/eminenceData';
import { Reveal } from './Reveal';

export const EminenceFaq: FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-24 bg-[#050507] border-t border-white/5">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Reveal animation="fade-up">
          <div className="text-center mb-12 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-500">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Got Questions?
              <br />
              We&apos;ve Got{' '}
              <span className="inline-block px-3 py-0.5 bg-white text-black rounded-lg">
                Answers!
              </span>
            </h2>
          </div>
        </Reveal>

        <div className="space-y-3">
          {EMINENCE_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Reveal key={faq.q} animation="fade-up" delayMs={idx * 70}>
                <div
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isOpen
                      ? 'bg-zinc-900/80 border-white/25'
                      : 'bg-zinc-950 border-white/10 hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-white pr-4">{faq.q}</span>
                    <span
                      className={`w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 bg-white text-black' : 'text-zinc-400'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-3 animate-fade-up">
                      {faq.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
