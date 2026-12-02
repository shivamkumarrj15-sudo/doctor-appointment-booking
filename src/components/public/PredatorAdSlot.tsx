import { useEffect, useState } from 'react';
import type { FC } from 'react';
import {
  ArrowUpRight,
  Megaphone,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import type { AdPlacement } from '../../types/platform';
import { sanitizeSafeUrl } from '../../utils/integrations';

interface PredatorAdSlotProps {
  placement: AdPlacement;
}

/**
 * Renders an unmistakably labeled, psychology-designed Sponsored Ad in either
 * the Front spotlight (`front`) or Very Bottom (`bottom`) position.
 */
export const PredatorAdSlot: FC<PredatorAdSlotProps> = ({ placement }) => {
  const {
    activeAds,
    trackAdImpression,
    trackAdClick,
    openEmailInquiry,
  } = usePublic();

  const matchingAds = activeAds.filter((a) => (a.placement || 'front') === placement);
  const videoAd = matchingAds.find((a) => a.adType === 'video' && a.videoUrl) || null;
  const photoAd = matchingAds.find((a) => a.adType === 'photo' && a.imageDataUrl) || null;
  const textFallbackAd =
    !videoAd && !photoAd ? matchingAds[0] || null : null;

  const [showTimedVideo, setShowTimedVideo] = useState(false);
  const [videoSkipped, setVideoSkipped] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!videoAd || videoSkipped) return undefined;
    const delay = placement === 'front' ? 2500 : 1200;
    const t = setTimeout(() => {
      setShowTimedVideo(true);
      setRemainingSec(Math.min(10, Math.max(5, videoAd.videoDurationSec || 8)));
      trackAdImpression(videoAd.id);
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoAd?.id, videoSkipped, placement]);

  useEffect(() => {
    if (!showTimedVideo || videoSkipped) return undefined;
    if (remainingSec <= 0) {
      setShowTimedVideo(false);
      setVideoSkipped(true);
      return undefined;
    }
    const tick = setTimeout(() => setRemainingSec((prev) => prev - 1), 1000);
    return () => clearTimeout(tick);
  }, [showTimedVideo, remainingSec, videoSkipped]);

  const displayedStaticAd = photoAd || textFallbackAd;

  useEffect(() => {
    if (!displayedStaticAd) return;
    if (videoAd && showTimedVideo && !videoSkipped) return;
    trackAdImpression(displayedStaticAd.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayedStaticAd?.id, showTimedVideo, videoSkipped]);

  if (!videoAd && !displayedStaticAd) return null;

  const triggerAdCta = (adId: string, rawTarget: string) => {
    trackAdClick(adId);
    const safe = sanitizeSafeUrl(rawTarget);
    if (safe.startsWith('#')) {
      const targetEl = document.querySelector(safe);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      } else {
        openEmailInquiry();
      }
      return;
    }
    window.open(safe, '_blank', 'noopener,noreferrer');
  };

  if (videoAd && showTimedVideo && !videoSkipped) {
    const isDirectVideo =
      /\.(mp4|webm|ogg)(\?.*)?$/i.test(videoAd.videoUrl || '') ||
      (videoAd.videoUrl || '').startsWith('data:video') ||
      (videoAd.videoUrl || '').startsWith('blob:');

    return (
      <section aria-label="Sponsored Video Advertisement" className="max-w-6xl mx-auto px-4 sm:px-6 my-6 animate-fade-up">
        <div className="rounded-2xl bg-[#111827] border border-amber-400/35 overflow-hidden shadow-2xl">
          <div className="px-4 py-2.5 bg-amber-500/10 border-b border-amber-400/20 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-amber-400 text-zinc-950 font-black uppercase tracking-wider text-[10px]">
                Sponsored Ad
              </span>
              <span className="font-mono text-zinc-200">
                {placement === 'front' ? 'Front Spotlight' : 'Featured Closing Ad'} · {remainingSec}s
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVideoSkipped(true);
                  setShowTimedVideo(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-white text-black font-bold inline-flex items-center space-x-1 cursor-pointer"
              >
                <span>Skip</span>
                <SkipForward className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-7 bg-black aspect-video max-h-72 w-full">
              {isDirectVideo ? (
                <video
                  src={videoAd.videoUrl}
                  autoPlay
                  muted={muted}
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <iframe
                  title={videoAd.headlineText}
                  src={sanitizeSafeUrl(videoAd.videoUrl)}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                />
              )}
            </div>

            <div className="md:col-span-5 p-6 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Sponsored Promotion
              </div>
              <h3 className="text-xl font-black text-white">{videoAd.headlineText}</h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {videoAd.overlayText}
              </p>
              <button
                type="button"
                onClick={() => triggerAdCta(videoAd.id, videoAd.targetUrl)}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <span>{videoAd.ctaLabel || 'Explore This Offer'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!displayedStaticAd) return null;

  return (
    <section
      aria-label="Sponsored Advertisement"
      className="max-w-6xl mx-auto px-4 sm:px-6 my-6 animate-fade-up"
    >
      <div className="relative rounded-2xl overflow-hidden border border-amber-400/35 bg-[#101624] shadow-2xl group">
        <div className="px-4 py-1.5 bg-amber-500/12 border-b border-amber-400/20 flex items-center justify-between text-[10px]">
          <span className="inline-flex items-center space-x-1.5 font-extrabold uppercase tracking-wider text-amber-300">
            <Megaphone className="w-3 h-3" />
            <span>
              Sponsored Ad · {placement === 'front' ? 'Featured Spotlight' : 'Recommended Partner Offer'}
            </span>
          </span>
          {displayedStaticAd.generatedByAi && (
            <span className="inline-flex items-center space-x-1 text-zinc-300">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>AI Studio Visual</span>
            </span>
          )}
        </div>

        <div className="relative min-h-[180px] sm:min-h-[210px] flex items-center">
          {displayedStaticAd.imageDataUrl && (
            <img
              src={displayedStaticAd.imageDataUrl}
              alt={displayedStaticAd.headlineText}
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.01] transition-transform duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#080B12]/95 via-[#080B12]/80 to-[#080B12]/35" />

          <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="max-w-2xl space-y-2">
              <h3 className="text-lg sm:text-2xl font-black text-white leading-tight drop-shadow">
                {displayedStaticAd.headlineText}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed drop-shadow">
                {displayedStaticAd.overlayText}
              </p>
            </div>

            <button
              type="button"
              onClick={() => triggerAdCta(displayedStaticAd.id, displayedStaticAd.targetUrl)}
              className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs sm:text-sm inline-flex items-center space-x-2 shrink-0 shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
            >
              <span>{displayedStaticAd.ctaLabel || 'View Promotion'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Fires strictly ONCE per visitor ~60 seconds after any ad with `showOneMinutePopup`
 * has rendered on the page.
 */
export const AdFollowUpPopup: FC = () => {
  const {
    activeAds,
    oneMinutePopupShown,
    markOneMinutePopupShown,
    trackAdClick,
    openEmailInquiry,
  } = usePublic();

  const [visible, setVisible] = useState(false);

  const eligibleAd =
    activeAds.find((a) => a.showOneMinutePopup !== false) || activeAds[0] || null;

  useEffect(() => {
    if (!eligibleAd || oneMinutePopupShown) return undefined;
    const timer = setTimeout(() => {
      setVisible(true);
      markOneMinutePopupShown();
    }, 60000);
    return () => clearTimeout(timer);
  }, [eligibleAd, oneMinutePopupShown, markOneMinutePopupShown]);

  if (!visible || !eligibleAd) return null;

  const handleAccept = () => {
    trackAdClick(eligibleAd.id);
    setVisible(false);
    const safe = sanitizeSafeUrl(eligibleAd.targetUrl);
    if (safe.startsWith('#')) {
      document.querySelector(safe)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      openEmailInquiry();
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Special Offer Follow-up"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-20 z-50 md:w-96 rounded-2xl bg-[#111827] border border-amber-400/40 p-5 shadow-2xl animate-feedback-rise space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
          <Megaphone className="w-3 h-3" />
          <span>Sponsored Spotlight · 1-Min Reminder</span>
        </div>
        <button
          type="button"
          aria-label="Close reminder"
          onClick={() => setVisible(false)}
          className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h4 className="text-sm font-extrabold text-white">{eligibleAd.headlineText}</h4>
      <p className="text-xs text-zinc-300 leading-relaxed">{eligibleAd.overlayText}</p>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleAccept}
          className="flex-1 py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs inline-flex items-center justify-center space-x-1 cursor-pointer"
        >
          <span>{eligibleAd.ctaLabel || 'Explore Now'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="py-2.5 px-3 rounded-xl bg-white/8 hover:bg-white/15 text-zinc-300 text-xs font-semibold cursor-pointer"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
