import type { FC } from 'react';
import { TRUSTED_BRANDS } from '../../config/eminenceData';

export const EminenceBrands: FC = () => {
  const repeated = [...TRUSTED_BRANDS, ...TRUSTED_BRANDS];

  return (
    <section className="py-12 bg-[#050507] border-y border-white/5 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
          Brands &amp; Creators That Trust Us
        </p>
      </div>

      <div className="relative overflow-hidden">
        <div className="absolute left-0 inset-y-0 w-24 bg-gradient-to-r from-[#050507] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 inset-y-0 w-24 bg-gradient-to-l from-[#050507] to-transparent z-10 pointer-events-none" />

        <div className="animate-marquee items-center">
          {repeated.map((brand, idx) => (
            <div
              key={`${brand}-${idx}`}
              className="mx-3 px-6 py-3 rounded-2xl bg-zinc-950 border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition-colors font-bold tracking-widest text-xs uppercase shrink-0"
            >
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
