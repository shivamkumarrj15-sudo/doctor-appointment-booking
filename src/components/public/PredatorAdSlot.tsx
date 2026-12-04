import { useEffect, useState } from 'react';
import type { FC } from 'react';
import {
  ArrowUpRight,
  Info,
  Megaphone,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import type { AdPlacement, WebsiteAd } from '../../types/platform';
import { sanitizeSafeUrl } from '../../utils/integrations';

interface PredatorAdSlotProps {
  placement: AdPlacement;
}

function isDirectVideoSource(url?: string): boolean {
  if (!url) return false;
  return (
    /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) ||
    url.includes('/storage/v1/object/public/marketing-media/') ||
    url.startsWith('data:video') ||
    url.startsWith('blob:')
  );
}

/**
 * Renders a Sponsored Ad (photo or unlimited-length playable video) in `front` or `bottom`
 * positions, respecting the Admin's custom arrival delaySeconds and autoplay settings.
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
  const textFallbackAd = !videoAd && !photoAd ? matchingAds[0] || null : null;
  const activeTarget: WebsiteAd | null = videoAd || photoAd || textFallbackAd;

  const initialDelaySec = Math.max(0, Number(activeTarget?.delaySeconds ?? 0));
  const [readyToShow, setReadyToShow] = useState(initialDelaySec === 0);
  const [dismissed, setDismissed] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    setDismissed(false);
    if (!activeTarget) {
      setReadyToShow(false);
      return undefined;
    }
    const waitMs = Math.max(0, Number(activeTarget.delaySeconds ?? 0)) * 1000;
    if (waitMs === 0) {
      setReadyToShow(true);
      trackAdImpression(activeTarget.id);
      return undefined;
    }
    setReadyToShow(false);
    const t = setTimeout(() => {
      setReadyToShow(true);
      trackAdImpression(activeTarget.id);
    }, waitMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTarget?.id, activeTarget?.delaySeconds]);

  if (!activeTarget || !readyToShow || dismissed) return null;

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

  if (videoAd && videoAd.videoUrl) {
    const isDirectVideo = isDirectVideoSource(videoAd.videoUrl);
    const shouldAutoPlay = videoAd.autoplay !== false;

    return (
      <section aria-label="Sponsored Video Advertisement" className="max-w-6xl mx-auto px-4 sm:px-6 my-6 animate-fade-up">
        <div className="rounded-2xl bg-[#111827] border border-amber-400/35 overflow-hidden shadow-2xl">
          <div className="px-4 py-2.5 bg-amber-500/10 border-b border-amber-400/20 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-amber-400 text-zinc-950 font-black uppercase tracking-wider text-[10px]">
                Sponsored Video Ad
              </span>
              <span className="font-mono text-zinc-200">
                {placement === 'front' ? 'Front Spotlight' : 'Featured Closing Ad'}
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
                onClick={() => setDismissed(true)}
                className="px-2.5 py-1 rounded-lg bg-white text-black font-bold inline-flex items-center space-x-1 cursor-pointer"
              >
                <span>Dismiss</span>
                <SkipForward className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-7 bg-black aspect-video max-h-80 w-full">
              {isDirectVideo ? (
                <video
                  src={videoAd.videoUrl}
                  controls
                  autoPlay={shouldAutoPlay}
                  muted={muted}
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  title={videoAd.headlineText}
                  src={sanitizeSafeUrl(videoAd.videoUrl)}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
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

  const displayedStaticAd = photoAd || textFallbackAd;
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
 * Dedicated Information & Website Guide Video section near the bottom of the main site.
 * Uploaded via Admin -> Ads Studio ("Information Guide Video") with unlimited video length.
 */
export const WebsiteGuideSection: FC = () => {
  const { activeAds, trackAdImpression, trackAdClick, openEmailInquiry } = usePublic();
  const guideVideo =
    activeAds.find((a) => a.placement === 'guide' && (a.videoUrl || a.imageDataUrl)) || null;

  const [ready, setReady] = useState(Number(guideVideo?.delaySeconds ?? 0) === 0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!guideVideo) {
      setReady(false);
      return undefined;
    }
    const waitMs = Math.max(0, Number(guideVideo.delaySeconds ?? 0)) * 1000;
    if (waitMs === 0) {
      setReady(true);
      trackAdImpression(guideVideo.id);
      return undefined;
    }
    setReady(false);
    const t = setTimeout(() => {
      setReady(true);
      trackAdImpression(guideVideo.id);
    }, waitMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideVideo?.id, guideVideo?.delaySeconds]);

  if (!guideVideo || !ready || !guideVideo.videoUrl) return null;

  const isDirectVideo = isDirectVideoSource(guideVideo.videoUrl);
  const shouldAutoPlay = guideVideo.autoplay !== false;

  return (
    <section
      id="website-guide"
      aria-label="Website Guide and Information Video"
      className="border-t border-white/8 bg-[#090D16] py-12 sm:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-widest text-sky-400">
              <Info className="w-3.5 h-3.5" />
              <span>Information &amp; Website Guide Video</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              {guideVideo.headlineText}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
              {guideVideo.overlayText}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{muted ? 'Unmute Sound' : 'Mute'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                trackAdClick(guideVideo.id);
                const safe = sanitizeSafeUrl(guideVideo.targetUrl);
                if (safe.startsWith('#')) {
                  document.querySelector(safe)?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  openEmailInquiry();
                }
              }}
              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black text-xs inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <span>{guideVideo.ctaLabel || 'Need Help? Contact Us'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden border border-sky-400/30 bg-black aspect-video max-h-[540px] w-full shadow-2xl">
          {isDirectVideo ? (
            <video
              src={guideVideo.videoUrl}
              controls
              autoPlay={shouldAutoPlay}
              muted={muted}
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <iframe
              title={guideVideo.headlineText}
              src={sanitizeSafeUrl(guideVideo.videoUrl)}
              className="w-full h-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </section>
  );
};

/**
 * Fires floating popup reminder once per visitor after Admin's custom delaySeconds (or 60s default).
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
    activeAds.find((a) => a.placement !== 'guide' && a.showOneMinutePopup !== false) ||
    activeAds.find((a) => a.placement !== 'guide') ||
    null;

  useEffect(() => {
    if (!eligibleAd || oneMinutePopupShown) return undefined;
    const customMs =
      eligibleAd.delaySeconds && eligibleAd.delaySeconds > 0
        ? eligibleAd.delaySeconds * 1000
        : 60000;
    const timer = setTimeout(() => {
      setVisible(true);
      markOneMinutePopupShown();
    }, customMs);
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
          <span>Sponsored Spotlight</span>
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
