import { useEffect, useRef, useState, type FC } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Info,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import type { WebsiteAd } from '../../types/platform';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  sanitizeSafeUrl,
} from '../../utils/integrations';

interface GrowthPulseAdSlotProps {
  placement: 'front' | 'bottom';
}

function isExternalSponsorUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false;
  return /^https?:\/\//i.test(rawUrl.trim());
}

function openAdDestination(ad: WebsiteAd, trackAdClick: (id: string) => void): void {
  trackAdClick(ad.id);
  const safe = sanitizeSafeUrl(ad.targetUrl);
  if (safe.startsWith('#')) {
    document.querySelector(safe)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  window.open(safe, '_blank', 'noopener,noreferrer');
}

function resolveDelayMs(ad?: WebsiteAd | null): number {
  if (!ad) return 0;
  if (typeof ad.delaySeconds === 'number' && !Number.isNaN(ad.delaySeconds)) {
    return Math.max(0, ad.delaySeconds) * 1000;
  }
  return 0;
}

const DIRECT_VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov)(\?|$)/i;

function isDirectVideoFile(url?: string): boolean {
  if (!url) return false;
  return DIRECT_VIDEO_EXT_RE.test(url) || url.includes('/storage/v1/object/public/');
}

/**
 * Renders promotional ad unit (Photo / Uploaded Video / YouTube Thumbnail + Inline Player)
 * strictly configured from Admin Dashboard with custom label, partner website photo click,
 * arrival timer, and user Close (X) control.
 */
export const GrowthPulseAdSlot: FC<GrowthPulseAdSlotProps> = ({ placement }) => {
  const { activeAds, trackAdImpression, trackAdClick } = usePublic();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const ad = activeAds.find(
    (item) => item.placement === placement && !dismissedIds.includes(item.id)
  );
  const impressionTrackedRef = useRef<string>('');

  const [revealedAdId, setRevealedAdId] = useState<string | null>(null);
  const revealed = Boolean(ad && (resolveDelayMs(ad) === 0 || revealedAdId === ad.id));
  const [muted, setMuted] = useState<boolean>(true);
  const [playingInline, setPlayingInline] = useState<boolean>(false);

  useEffect(() => {
    if (!ad) return undefined;
    const delayMs = resolveDelayMs(ad);

    const timer = setTimeout(() => {
      setRevealedAdId(ad.id);
      if (ad.adType === 'video' && ad.autoplay !== false && !ad.imageDataUrl) {
        setPlayingInline(true);
      }
      if (impressionTrackedRef.current !== ad.id) {
        impressionTrackedRef.current = ad.id;
        trackAdImpression(ad.id);
      }
    }, Math.max(20, delayMs));

    return () => clearTimeout(timer);
  }, [ad, trackAdImpression]);

  if (!ad || !revealed) return null;

  const brandBadge = ad.adTopic?.trim();
  const ctaText = ad.ctaLabel?.trim() || 'Unlock Exclusive Access →';
  const hasPartnerSite = isExternalSponsorUrl(ad.targetUrl);
  const ytId = ad.adType === 'video' ? extractYouTubeId(ad.videoUrl) : null;
  const directVideo = ad.adType === 'video' && !ytId && isDirectVideoFile(ad.videoUrl);
  const previewThumb =
    ad.imageDataUrl || (ytId ? getYouTubeThumbnailUrl(ytId) : undefined);

  const handleClose = () => {
    setDismissedIds((prev) => [...prev, ad.id]);
  };

  const handlePhotoOrDestination = () => {
    openAdDestination(ad, trackAdClick);
  };

  return (
    <div className="my-5 rounded-2xl border border-amber-400/25 bg-[#0F1623] overflow-hidden shadow-xl animate-feedback-rise">
      {/* Clean Header Strip: Only Admin's Custom Brand Name + Close Button */}
      <div className="px-4 py-2 bg-[#131C2D] border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 min-w-0">
          {brandBadge ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[10px] font-black uppercase tracking-wider truncate">
              <Sparkles className="w-2.5 h-2.5 flex-shrink-0" />
              <span className="truncate">{brandBadge}</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 text-amber-300 text-[11px] font-extrabold truncate">
              <Sparkles className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{ad.headlineText}</span>
            </span>
          )}
          {hasPartnerSite && (
            <button
              type="button"
              onClick={handlePhotoOrDestination}
              className="hidden sm:inline-flex items-center space-x-1 text-[10px] font-bold text-zinc-400 hover:text-amber-300 cursor-pointer"
            >
              <span>Official Link</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close ad"
          className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Media + Content Area */}
      <div className="flex flex-col md:flex-row">
        {ad.adType === 'video' && ad.videoUrl ? (
          <div className="md:w-80 bg-black relative flex-shrink-0 aspect-video md:aspect-auto md:min-h-[190px] group">
            {playingInline ? (
              <>
                {ytId ? (
                  <iframe
                    title={ad.headlineText}
                    src={getYouTubeEmbedUrl(ytId, true, muted)}
                    className="w-full h-full min-h-[190px]"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : directVideo ? (
                  <video
                    src={ad.videoUrl}
                    controls
                    autoPlay={ad.autoplay !== false}
                    muted={muted}
                    playsInline
                    className="w-full h-full object-cover min-h-[190px]"
                  />
                ) : (
                  <iframe
                    title={ad.headlineText}
                    src={sanitizeSafeUrl(ad.videoUrl)}
                    className="w-full h-full min-h-[190px]"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/75 border border-white/15 text-white hover:bg-black cursor-pointer"
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </>
            ) : (
              <div
                onClick={hasPartnerSite ? handlePhotoOrDestination : () => setPlayingInline(true)}
                className="relative w-full h-full min-h-[190px] cursor-pointer overflow-hidden bg-zinc-950 flex items-center justify-center"
              >
                {previewThumb && (
                  <img
                    src={previewThumb}
                    alt={ad.headlineText}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayingInline(true);
                  }}
                  aria-label="Play video inside website"
                  className="relative z-10 inline-flex items-center space-x-2 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs shadow-xl cursor-pointer transition-transform hover:scale-105"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Here</span>
                </button>

                {ytId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${ytId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-bold text-white hover:text-amber-300"
                  >
                    YouTube ↗
                  </a>
                )}

                {hasPartnerSite && (
                  <span className="absolute bottom-2 right-2 z-10 px-2 py-0.5 rounded bg-amber-400/90 text-zinc-950 text-[10px] font-black">
                    Photo → Website ↗
                  </span>
                )}
              </div>
            )}
          </div>
        ) : ad.imageDataUrl ? (
          <button
            type="button"
            onClick={handlePhotoOrDestination}
            className="md:w-72 bg-zinc-950 relative flex-shrink-0 overflow-hidden group cursor-pointer text-left block"
            aria-label={hasPartnerSite ? `Open ${brandBadge || ad.headlineText} website` : ad.headlineText}
          >
            <img
              src={ad.imageDataUrl}
              alt={ad.headlineText}
              className="w-full h-44 md:h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {hasPartnerSite && (
              <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/80 border border-amber-400/40 text-amber-300 text-[10px] font-black inline-flex items-center space-x-1">
                <span>Tap Photo to Visit</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            )}
          </button>
        ) : null}

        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <h4 className="text-base font-extrabold text-white leading-snug">{ad.headlineText}</h4>
            {ad.overlayText && (
              <p className="text-xs text-zinc-300 leading-relaxed">{ad.overlayText}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handlePhotoOrDestination}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs inline-flex items-center space-x-1.5 cursor-pointer shadow-lg shadow-amber-400/15 transition-colors"
            >
              <span>{ctaText}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {ytId && playingInline && (
              <a
                href={`https://www.youtube.com/watch?v=${ytId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-zinc-400 hover:text-amber-300 inline-flex items-center space-x-1"
              >
                <span>Open on YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Dedicated full-width "Website Information & Service Guide Video" section.
 * Plays YouTube links or uploaded videos right inside the website with optional thumbnail preview.
 */
export const WebsiteGuideSection: FC = () => {
  const { activeAds, trackAdImpression } = usePublic();
  const guideVideo = activeAds.find(
    (ad) => ad.placement === 'guide' && (ad.videoUrl || ad.imageDataUrl)
  );
  const trackedRef = useRef<string>('');
  const [muted, setMuted] = useState<boolean>(true);
  const [revealedGuideId, setRevealedGuideId] = useState<string | null>(null);
  const revealed = Boolean(guideVideo && (resolveDelayMs(guideVideo) === 0 || revealedGuideId === guideVideo.id));
  const [playingInline, setPlayingInline] = useState<boolean>(false);

  useEffect(() => {
    if (!guideVideo) return undefined;
    const delayMs = resolveDelayMs(guideVideo);
    const timer = setTimeout(() => {
      setRevealedGuideId(guideVideo.id);
      if (guideVideo.autoplay !== false && !guideVideo.imageDataUrl) {
        setPlayingInline(true);
      }
      if (trackedRef.current !== guideVideo.id) {
        trackedRef.current = guideVideo.id;
        trackAdImpression(guideVideo.id);
      }
    }, Math.max(20, delayMs));
    return () => clearTimeout(timer);
  }, [guideVideo, trackAdImpression]);

  if (!guideVideo || !revealed) return null;

  const ytId = extractYouTubeId(guideVideo.videoUrl);
  const directVideo = !ytId && isDirectVideoFile(guideVideo.videoUrl);
  const shouldAutoPlay = guideVideo.autoplay !== false;
  const thumbUrl = guideVideo.imageDataUrl || (ytId ? getYouTubeThumbnailUrl(ytId) : undefined);

  return (
    <section
      id="website-guide"
      className="py-14 border-t border-white/10 bg-[#0A0F1A] animate-feedback-rise"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-black uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              <span>{guideVideo.adTopic?.trim() || 'Website Guide'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {guideVideo.headlineText}
            </h2>
            {guideVideo.overlayText && (
              <p className="text-sm text-zinc-400 max-w-2xl">{guideVideo.overlayText}</p>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            {ytId && (
              <a
                href={`https://www.youtube.com/watch?v=${ytId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-bold text-zinc-200 inline-flex items-center space-x-1.5"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-bold text-zinc-200 inline-flex items-center space-x-1.5 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden border border-sky-400/30 bg-black aspect-video max-h-[540px] w-full shadow-2xl relative">
          {playingInline || !thumbUrl ? (
            ytId ? (
              <iframe
                title={guideVideo.headlineText}
                src={getYouTubeEmbedUrl(ytId, shouldAutoPlay || playingInline, muted)}
                className="w-full h-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : directVideo ? (
              <video
                src={guideVideo.videoUrl}
                controls
                autoPlay={shouldAutoPlay || playingInline}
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
            )
          ) : (
            <div
              onClick={() => setPlayingInline(true)}
              className="relative w-full h-full cursor-pointer group flex items-center justify-center"
            >
              <img
                src={thumbUrl}
                alt={guideVideo.headlineText}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
              <div className="relative z-10 inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-full bg-sky-400 hover:bg-sky-300 text-zinc-950 font-black text-sm shadow-2xl">
                <Play className="w-5 h-5 fill-current" />
                <span>Play Guide Inside Website</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/**
 * Floating feedback-style popup card that rises smoothly after Admin's custom delaySeconds (0s = immediate).
 * Shows Admin's exact ad/brand name, clickable photo/thumbnail redirect to sponsor website,
 * inline YouTube/MP4 player, psychology CTA, and instant Close (X) control.
 */
export const AdFollowUpPopup: FC = () => {
  const {
    activeAds,
    oneMinutePopupShown,
    markOneMinutePopupShown,
    trackAdClick,
    trackAdImpression,
  } = usePublic();

  const [visible, setVisible] = useState(false);
  const [playingPopupVideo, setPlayingPopupVideo] = useState(false);

  const eligibleAd =
    activeAds.find((a) => a.placement !== 'guide' && a.showOneMinutePopup !== false) || null;

  useEffect(() => {
    if (!eligibleAd || oneMinutePopupShown) return undefined;
    const delayMs = resolveDelayMs(eligibleAd);
    const timer = setTimeout(() => {
      setVisible(true);
      markOneMinutePopupShown();
      trackAdImpression(eligibleAd.id);
    }, Math.max(80, delayMs));
    return () => clearTimeout(timer);
  }, [eligibleAd, oneMinutePopupShown, markOneMinutePopupShown, trackAdImpression]);

  if (!visible || !eligibleAd) return null;

  const brandName = eligibleAd.adTopic?.trim() || eligibleAd.headlineText;
  const hasPartnerSite = isExternalSponsorUrl(eligibleAd.targetUrl);
  const ytId = eligibleAd.adType === 'video' ? extractYouTubeId(eligibleAd.videoUrl) : null;
  const directVideo =
    eligibleAd.adType === 'video' && !ytId && isDirectVideoFile(eligibleAd.videoUrl);
  const thumbUrl =
    eligibleAd.imageDataUrl || (ytId ? getYouTubeThumbnailUrl(ytId) : undefined);

  const handleOpenTarget = () => {
    setVisible(false);
    openAdDestination(eligibleAd, trackAdClick);
  };

  return (
    <div
      role="dialog"
      aria-label={brandName}
      className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-20 z-50 md:w-96 rounded-2xl bg-[#111827] border border-amber-400/45 overflow-hidden shadow-2xl animate-feedback-rise"
    >
      {/* Top Bar with Admin's Custom Brand Name + Close X */}
      <div className="px-4 py-2.5 bg-[#161F31] border-b border-white/10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-black uppercase tracking-wide truncate">
          <Sparkles className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{brandName}</span>
        </div>
        <button
          type="button"
          aria-label="Close popup"
          onClick={() => setVisible(false)}
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Media Preview: Photo Touch -> Partner Site OR Inline Play Video */}
      {(thumbUrl || eligibleAd.videoUrl) && (
        <div className="relative bg-black aspect-video w-full overflow-hidden group">
          {playingPopupVideo && eligibleAd.adType === 'video' && eligibleAd.videoUrl ? (
            ytId ? (
              <iframe
                title={eligibleAd.headlineText}
                src={getYouTubeEmbedUrl(ytId, true, false)}
                className="w-full h-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : directVideo ? (
              <video
                src={eligibleAd.videoUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <iframe
                title={eligibleAd.headlineText}
                src={sanitizeSafeUrl(eligibleAd.videoUrl)}
                className="w-full h-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            )
          ) : (
            <div
              onClick={
                hasPartnerSite
                  ? handleOpenTarget
                  : eligibleAd.adType === 'video'
                    ? () => setPlayingPopupVideo(true)
                    : handleOpenTarget
              }
              className="w-full h-full cursor-pointer relative flex items-center justify-center"
            >
              {thumbUrl && (
                <img
                  src={thumbUrl}
                  alt={eligibleAd.headlineText}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

              {eligibleAd.adType === 'video' && eligibleAd.videoUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayingPopupVideo(true);
                  }}
                  aria-label="Play video"
                  className="relative z-10 inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs shadow-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Here</span>
                </button>
              )}

              {hasPartnerSite && (
                <span className="absolute bottom-2 right-2 z-10 px-2 py-0.5 rounded bg-black/80 border border-amber-400/40 text-amber-300 text-[10px] font-black">
                  Tap Photo → Open Site ↗
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Copy & Psychology CTA */}
      <div className="p-4 space-y-2.5">
        <h4 className="text-sm font-extrabold text-white leading-snug">{eligibleAd.headlineText}</h4>
        {eligibleAd.overlayText && (
          <p className="text-xs text-zinc-300 leading-relaxed">{eligibleAd.overlayText}</p>
        )}

        <button
          type="button"
          onClick={handleOpenTarget}
          className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-1.5 cursor-pointer shadow-lg shadow-amber-400/20"
        >
          <span>{eligibleAd.ctaLabel?.trim() || 'Claim Limited Access →'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
