import type { FC } from 'react';
import { Check, ArrowUpRight, Sparkles } from 'lucide-react';
import { EMINENCE_SCOPES } from '../../config/eminenceData';
import { useEminence } from '../../context/EminenceContext';

export const EminenceScopes: FC = () => {
  const { selectedScope, setSelectedScope, openQuickModal } = useEminence();

  const handleSelectScope = (scope: { name: string; priceTag: string }) => {
    if (selectedScope?.name === scope.name) {
      setSelectedScope(null);
    } else {
      setSelectedScope(scope);
    }
  };

  return (
    <section id="scopes" className="py-20 sm:py-24 bg-[#050507] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            <span>Engagement Models (Optional)</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Choose Your{' '}
            <span className="inline-block px-3 py-0.5 bg-white text-black rounded-lg">
              Scope
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Optional: pick an engagement model to include it automatically in your email, or skip straight to &ldquo;Let&apos;s Talk&rdquo; for general information.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {EMINENCE_SCOPES.map((scope) => {
            const isActive = selectedScope?.name === scope.name;
            return (
              <div
                key={scope.id}
                onClick={() => handleSelectScope({ name: scope.name, priceTag: scope.priceTag })}
                className={`relative rounded-3xl p-7 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-zinc-900 border-white shadow-[0_0_40px_rgba(255,255,255,0.14)] -translate-y-1'
                    : scope.popular
                    ? 'bg-zinc-950 border-white/25 hover:border-white/50'
                    : 'bg-zinc-950 border-white/10 hover:border-white/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200 flex items-center space-x-1">
                      {scope.popular && <Sparkles className="w-3 h-3" />}
                      <span>{scope.badge}</span>
                    </span>
                    {isActive && (
                      <span className="px-2.5 py-1 rounded-full bg-white text-black text-[10px] font-black flex items-center space-x-1">
                        <Check className="w-3 h-3" />
                        <span>Selected</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-1">{scope.name}</h3>
                  <div className="text-sm font-mono text-zinc-300 mb-4">{scope.priceTag}</div>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                    {scope.description}
                  </p>

                  <ul className="space-y-2.5 border-t border-white/10 pt-5 mb-6">
                    {scope.deliverables.map((item) => (
                      <li key={item} className="flex items-start space-x-2.5 text-xs text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-white shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedScope({ name: scope.name, priceTag: scope.priceTag });
                    openQuickModal('inquiry');
                  }}
                  className={`w-full py-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                    isActive || scope.popular
                      ? 'bg-white text-black hover:bg-zinc-200'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <span>Inquire via Gmail</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
