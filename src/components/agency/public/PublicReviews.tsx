import type { FC } from 'react';
import { Star, MessageSquarePlus, Quote } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface PublicReviewsProps {
  onOpenSubmitReview: () => void;
}

export const PublicReviews: FC<PublicReviewsProps> = ({ onOpenSubmitReview }) => {
  const { reviews } = useAgencyData();
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const approvedReviews = reviews.filter((r) => r.status === 'approved');

  return (
    <section 
      id="reviews" 
      className={`py-16 sm:py-24 transition-colors border-t ${
        isDark ? 'bg-[#0B0F17] text-white border-zinc-800' : 'bg-slate-50 text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="space-y-2">
            <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isDark ? 'bg-zinc-900 border border-zinc-800 text-amber-400' : 'bg-amber-100 text-amber-900'
            }`}>
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{t('reviews.badge')}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              {t('reviews.title')}
            </h2>
            <p className={`text-xs sm:text-sm max-w-xl ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
              {t('reviews.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSubmitReview}
            className="self-start md:self-auto px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center space-x-2 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{t('reviews.write_btn')}</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedReviews.map((review) => (
            <div
              key={review.id}
              className={`rounded-2xl p-6 border shadow-xs transition-shadow flex flex-col justify-between space-y-4 relative ${
                isDark 
                  ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <Quote className={`w-8 h-8 absolute top-5 right-5 pointer-events-none opacity-20 ${
                isDark ? 'text-amber-400' : 'text-amber-500'
              }`} />

              <div className="space-y-3 relative z-10">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating
                          ? 'text-amber-400 fill-amber-400'
                          : isDark ? 'text-zinc-700' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  "{review.comment}"
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold">{review.name}</h4>
                  <span className={`text-[10px] block ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                    {review.service}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  {language === 'hi' ? 'सत्यापित ग्राहक' : 'Verified Client'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
