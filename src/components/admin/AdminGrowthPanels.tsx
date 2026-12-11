import { useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  Clock,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Info,
  Link2,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { RECOMMENDED_DIGITALPLAT_DOMAINS, DEFAULT_DNS_RECORDS } from '../../config/adminDefaults';
import {
  createAdAdmin,
  deleteAdAdmin,
  generateAiAdVisual,
  toggleAdAdmin,
  toggleReviewVerifiedAdmin,
  uploadMarketingMediaAdmin,
} from '../../services/crmService';
import type {
  AdPlacement,
  ClientReview,
  TicketRecord,
  WebsiteAd,
} from '../../types/platform';
import { extractYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../../utils/integrations';
import { PhotoBannerCropper } from './PhotoBannerCropper';

interface AdminGrowthPanelsProps {
  mode: 'ads' | 'seo' | 'reviews' | 'dns';
  userId: string;
  ads: WebsiteAd[];
  reviews: ClientReview[];
  tickets: TicketRecord[];
  onRefresh: () => void;
}

const PSYCHOLOGY_CTA_PRESETS = [
  'Claim Limited Access →',
  'Unlock Exclusive Offer Inside →',
  'See Why Top Brands Switch →',
  'Check Special Deal Before Closing →',
];

export const AdminGrowthPanels: FC<AdminGrowthPanelsProps> = ({
  mode,
  userId,
  ads,
  reviews,
  tickets,
  onRefresh,
}) => {
  const [adSourceMode, setAdSourceMode] = useState<'video' | 'crop' | 'ai'>('video');
  const [adPlacement, setAdPlacement] = useState<AdPlacement>('front');
  const [adPopupEnabled, setAdPopupEnabled] = useState(true);
  const [adDelayMinutes, setAdDelayMinutes] = useState(0);
  const [adDelaySeconds, setAdDelaySeconds] = useState(0);
  const [adAutoplay, setAdAutoplay] = useState(true);
  const [adTopic, setAdTopic] = useState('');
  const [adBusinessDetails, setAdBusinessDetails] = useState('');
  const [adGoal, setAdGoal] = useState('');
  const [adHeadline, setAdHeadline] = useState('');
  const [adOverlay, setAdOverlay] = useState('');
  const [adCtaLabel, setAdCtaLabel] = useState('Claim Limited Access →');
  const [adTargetUrl, setAdTargetUrl] = useState('');
  const [adImageDataUrl, setAdImageDataUrl] = useState('');
  const [adGeneratedByAi, setAdGeneratedByAi] = useState(false);
  const [adVideoUrl, setAdVideoUrl] = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  const [thumbUploading, setThumbUploading] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [adNotice, setAdNotice] = useState('');
  const [adError, setAdError] = useState('');

  if (mode === 'ads') {
    const computedDelayTotalSec =
      Math.max(0, Number(adDelayMinutes) || 0) * 60 + Math.max(0, Number(adDelaySeconds) || 0);
    const detectedYtId = extractYouTubeId(adVideoUrl);
    const previewThumb =
      adImageDataUrl || (detectedYtId ? getYouTubeThumbnailUrl(detectedYtId) : '');

    const handleSelectPlacement = (pl: AdPlacement) => {
      setAdPlacement(pl);
      if (pl === 'guide') {
        setAdSourceMode('video');
        setAdPopupEnabled(false);
        setAdAutoplay(true);
        if (!adHeadline.trim()) setAdHeadline('How GrowthPulse Works — Complete Website Guide');
        if (!adOverlay.trim()) {
          setAdOverlay(
            'Watch this short guide to understand our Website, Marketing, Google Maps & Automation services.'
          );
        }
        setAdCtaLabel('Contact Us Now →');
        if (!adTargetUrl.trim()) setAdTargetUrl('#contact');
      }
    };

    const handleGenerateAi = async () => {
      setAdError('');
      setAdNotice('');
      if (!adTopic.trim()) {
        setAdError('Enter your Brand / Ad Name first.');
        return;
      }
      setAdBusy(true);
      const res = await generateAiAdVisual({
        topic: adTopic,
        businessDetails: adBusinessDetails,
        adGoal,
      });
      setAdBusy(false);
      if (!res.ok || !res.data?.imageDataUrl) {
        setAdError(
          res.error ||
            res.data?.error ||
            'Server GEMINI_API_KEY is not configured in Supabase Edge Function secrets.'
        );
        return;
      }
      setAdImageDataUrl(res.data.imageDataUrl);
      setAdGeneratedByAi(true);
      if (!adHeadline.trim()) setAdHeadline(`${adTopic} — Limited Offer Inside`);
      if (!adOverlay.trim()) setAdOverlay(adBusinessDetails || 'Tap below to check details.');
      setAdNotice('Generated visual securely via server Edge Function.');
    };

    const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      setAdError('');
      setAdNotice('');
      if (f.size > 50 * 1024 * 1024) {
        setAdError('File exceeds 50MB bucket limit. Compress file or paste a YouTube URL.');
        return;
      }
      setVideoUploading(true);
      try {
        const publicUrl = await uploadMarketingMediaAdmin(f, 'videos');
        setAdVideoUrl(publicUrl);
        setAdSourceMode('video');
        setAdNotice(`Uploaded "${f.name}" — ready to play inline inside website!`);
      } catch (err) {
        setAdError(err instanceof Error ? err.message : 'Video upload failed.');
      } finally {
        setVideoUploading(false);
      }
    };

    const handleThumbnailUpload = async (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      setAdError('');
      setAdNotice('');
      if (f.size > 8 * 1024 * 1024) {
        setAdError('Thumbnail image must be under 8MB.');
        return;
      }
      setThumbUploading(true);
      try {
        const publicUrl = await uploadMarketingMediaAdmin(f, 'images');
        setAdImageDataUrl(publicUrl);
        setAdGeneratedByAi(false);
        setAdNotice(`Thumbnail "${f.name}" attached cleanly!`);
      } catch (err) {
        setAdError(err instanceof Error ? err.message : 'Thumbnail upload failed.');
      } finally {
        setThumbUploading(false);
      }
    };

    const handlePublish = async (e: FormEvent) => {
      e.preventDefault();
      setAdError('');
      const isVideo = adSourceMode === 'video' || adPlacement === 'guide';
      if (!isVideo && !adImageDataUrl) {
        setAdError('Please upload/crop a photo or generate an image first.');
        return;
      }
      if (isVideo && !adVideoUrl.trim() && !adImageDataUrl) {
        setAdError('Paste a YouTube link, upload a video file, or upload a thumbnail first.');
        return;
      }

      setAdBusy(true);
      try {
        await createAdAdmin(
          {
            adType: isVideo && adVideoUrl.trim() ? 'video' : 'photo',
            placement: adPlacement,
            showOneMinutePopup: adPlacement === 'guide' ? false : adPopupEnabled,
            adTopic: adTopic.trim() || undefined,
            businessDetails: adBusinessDetails.trim() || undefined,
            generatedByAi: adGeneratedByAi,
            headlineText: adHeadline.trim(),
            overlayText: adOverlay.trim(),
            ctaLabel: adCtaLabel.trim() || 'Claim Limited Access →',
            targetUrl: adTargetUrl.trim() || '#contact',
            imageDataUrl: adImageDataUrl || undefined,
            videoUrl: isVideo && adVideoUrl.trim() ? adVideoUrl.trim() : undefined,
            videoDurationSec: 0,
            delaySeconds: computedDelayTotalSec,
            autoplay: adAutoplay,
            active: true,
          },
          userId
        );
        setAdHeadline('');
        setAdOverlay('');
        setAdImageDataUrl('');
        setAdVideoUrl('');
        setAdTargetUrl('');
        setAdTopic('');
        setAdNotice(
          adPlacement === 'guide'
            ? 'Website Guide video published cleanly to bottom section!'
            : 'Ad published live! Visitors will see your Brand Name, Photo/Video & Timing.'
        );
        onRefresh();
      } catch (err) {
        setAdError(err instanceof Error ? err.message : 'Publish failed.');
      } finally {
        setAdBusy(false);
      }
    };

    const guideVideos = ads.filter((a) => a.placement === 'guide');
    const regularAds = ads.filter((a) => a.placement !== 'guide');

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 text-xs items-start">
        <form
          onSubmit={handlePublish}
          className="xl:col-span-7 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-black text-white">
              Simple Ads &amp; Video Studio
            </h2>
            <p className="text-zinc-400 mt-0.5">
              Add a YouTube link (with thumbnail &amp; inline site player), upload video/photo, attach partner website link, and set display timing.
            </p>
          </div>

          {/* Step 1: Type & Position */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5">
            <span className="block text-[11px] font-bold text-zinc-200">
              1. Where should it show?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  ['front', 'Top Spotlight Ad', 'Shows near top + popup'],
                  ['bottom', 'Bottom Promo Ad', 'Shows near bottom + popup'],
                  ['guide', 'Website Guide Video', 'Full-width explainer section'],
                ] as const
              ).map(([pl, title, sub]) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => handleSelectPlacement(pl)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                    adPlacement === pl
                      ? pl === 'guide'
                        ? 'bg-sky-400 text-zinc-950 border-sky-300'
                        : 'bg-amber-400 text-zinc-950 border-amber-300'
                      : 'bg-[#101624] text-zinc-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="font-black flex items-center space-x-1">
                    {pl === 'guide' && <Info className="w-3.5 h-3.5 shrink-0" />}
                    <span>{title}</span>
                  </div>
                  <div className="text-[10px] opacity-80 mt-0.5">{sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Brand Name & Optional Sponsor Website Link */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5">
            <span className="block text-[11px] font-bold text-zinc-200">
              2. Brand / Ad Name &amp; Partner Website Link (Optional)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1">
                  Exact Ad / Brand Name (Shown publicly instead of &ldquo;Sponsored Ad&rdquo;)
                </label>
                <input
                  type="text"
                  value={adTopic}
                  onChange={(e) => setAdTopic(e.target.value)}
                  placeholder="e.g. Royal Cafe Offer / Tech Hub"
                  className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 mb-1 inline-flex items-center space-x-1">
                  <Link2 className="w-3 h-3 text-emerald-400" />
                  <span>Sponsor / Partner Website (Optional — touching photo opens it)</span>
                </label>
                <input
                  type="text"
                  value={adTargetUrl}
                  onChange={(e) => setAdTargetUrl(e.target.value)}
                  placeholder="https://sponsor-website.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Media Picker (Video / YouTube / Thumbnail / Photo) */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-3">
            <span className="block text-[11px] font-bold text-zinc-200">
              3. Choose Media (YouTube Link, Video File, Thumbnail, or Photo)
            </span>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['video', 'Video / YouTube Link', Film],
                  ['crop', 'Upload Photo Banner', ImageIcon],
                  ['ai', 'AI Generate Photo', Wand2],
                ] as const
              ).map(([m, label, Icon]) => (
                <button
                  key={m}
                  type="button"
                  disabled={adPlacement === 'guide' && m !== 'video'}
                  onClick={() => setAdSourceMode(m)}
                  className={`py-2 px-2.5 rounded-xl font-bold inline-flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-40 ${
                    adSourceMode === m
                      ? 'bg-white text-black'
                      : 'bg-[#101624] text-zinc-300 border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {(adSourceMode === 'video' || adPlacement === 'guide') && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-300">
                    Paste YouTube URL or upload MP4/WebM video (plays inside website!)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black inline-flex items-center space-x-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{videoUploading ? 'Uploading Video...' : 'Upload Video'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        onChange={(e) => void handleVideoUpload(e)}
                        className="hidden"
                      />
                    </label>
                    <label className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black inline-flex items-center space-x-1 cursor-pointer">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{thumbUploading ? 'Uploading...' : 'Custom Thumbnail'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleThumbnailUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <input
                  type="text"
                  value={adVideoUrl}
                  onChange={(e) => setAdVideoUrl(e.target.value)}
                  placeholder="Paste any YouTube URL (youtube.com/watch?v=... or youtu.be/...) or MP4 link"
                  className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
                />

                {(previewThumb || adVideoUrl) && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-black p-2 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-zinc-400 px-1">
                      <span>
                        {detectedYtId
                          ? `YouTube Video Detected (ID: ${detectedYtId}) — plays inline inside your website!`
                          : 'Media Preview'}
                      </span>
                      {detectedYtId && (
                        <a
                          href={`https://www.youtube.com/watch?v=${detectedYtId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-400 inline-flex items-center space-x-1"
                        >
                          <span>Check YT</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                    {previewThumb && (
                      <img
                        src={previewThumb}
                        alt="Video thumbnail preview"
                        className="w-full max-h-40 object-cover rounded-lg"
                      />
                    )}
                    {detectedYtId ? (
                      <iframe
                        title="YouTube Preview"
                        src={getYouTubeEmbedUrl(detectedYtId, false, true)}
                        className="w-full h-44 rounded-lg"
                      />
                    ) : adVideoUrl ? (
                      <video
                        src={adVideoUrl}
                        controls
                        playsInline
                        className="w-full max-h-44 rounded-lg bg-black"
                      />
                    ) : null}
                  </div>
                )}
              </div>
            )}

            {adSourceMode === 'crop' && adPlacement !== 'guide' && (
              <PhotoBannerCropper
                onCroppedImage={(u) => {
                  setAdImageDataUrl(u);
                  setAdGeneratedByAi(false);
                }}
                initialDataUrl={adImageDataUrl}
              />
            )}

            {adSourceMode === 'ai' && adPlacement !== 'guide' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={adBusinessDetails}
                  onChange={(e) => setAdBusinessDetails(e.target.value)}
                  placeholder="Describe business / product for AI design"
                  className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
                />
                <input
                  type="text"
                  value={adGoal}
                  onChange={(e) => setAdGoal(e.target.value)}
                  placeholder="Offer goal (e.g. Get Demo Leads)"
                  className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
                />
                <button
                  type="button"
                  disabled={adBusy}
                  onClick={() => void handleGenerateAi()}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black cursor-pointer"
                >
                  {adBusy ? 'Generating Photo...' : 'Generate Photo with AI'}
                </button>
              </div>
            )}
          </div>

          {/* Step 4: Timing & Floating Toast */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-white inline-flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>4. Show Timer (When User Visits Site)</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['Instant (0s)', 0, 0],
                  ['After 10s', 0, 10],
                  ['After 30s', 0, 30],
                  ['After 1 Min', 1, 0],
                ].map(([label, m, s]) => (
                  <button
                    key={String(label)}
                    type="button"
                    onClick={() => {
                      setAdDelayMinutes(Number(m));
                      setAdDelaySeconds(Number(s));
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      adDelayMinutes === Number(m) && adDelaySeconds === Number(s)
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                        : 'bg-zinc-900 text-zinc-300 border-white/15'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
              <label className="text-[11px] text-zinc-300 space-y-1">
                <span>Minutes</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={adDelayMinutes}
                  onChange={(e) => setAdDelayMinutes(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#101624] border border-white/12 text-white"
                />
              </label>
              <label className="text-[11px] text-zinc-300 space-y-1">
                <span>Seconds</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={adDelaySeconds}
                  onChange={(e) => setAdDelaySeconds(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#101624] border border-white/12 text-white"
                />
              </label>

              {adPlacement !== 'guide' && (
                <label className="col-span-2 flex items-center space-x-2 text-zinc-200 cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={adPopupEnabled}
                    onChange={(e) => setAdPopupEnabled(e.target.checked)}
                    className="accent-amber-400"
                  />
                  <span>Show Rising Popup Card (Like Feedback Toast)</span>
                </label>
              )}
              <label className="col-span-2 flex items-center space-x-2 text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adAutoplay}
                  onChange={(e) => setAdAutoplay(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Auto-play Video (when no custom cover thumbnail set)</span>
              </label>
            </div>
          </div>

          {/* Step 5: Headline, Subtitle & Psychology CTA */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5">
            <span className="block text-[11px] font-bold text-zinc-200">
              5. Ad Text &amp; Action Button
            </span>
            <input
              type="text"
              required
              value={adHeadline}
              onChange={(e) => setAdHeadline(e.target.value)}
              placeholder={
                adPlacement === 'guide'
                  ? 'Guide Section Heading *'
                  : 'Curiosity Headline (e.g. Limited Slots Left — Claim Free Setup) *'
              }
              className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
            />
            <input
              type="text"
              required
              value={adOverlay}
              onChange={(e) => setAdOverlay(e.target.value)}
              placeholder={
                adPlacement === 'guide'
                  ? 'Short guide summary *'
                  : 'Short hook sentence (why users should click right now) *'
              }
              className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
            />

            <div className="space-y-1.5">
              <div className="text-[10px] text-amber-300 font-bold flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>High-Click Button Copy Presets (No generic &ldquo;Explore Promotion&rdquo;)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PSYCHOLOGY_CTA_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAdCtaLabel(preset)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      adCtaLabel === preset
                        ? 'bg-amber-400 text-zinc-950 border-amber-300'
                        : 'bg-[#101624] text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={adCtaLabel}
                onChange={(e) => setAdCtaLabel(e.target.value)}
                placeholder="Button Text"
                className="w-full px-3 py-2 rounded-xl bg-[#101624] border border-white/12 text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={adBusy || videoUploading || thumbUploading}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>
              {adPlacement === 'guide'
                ? 'Publish Guide Video to Website'
                : 'Publish Live Ad Now'}
            </span>
          </button>

          {adNotice && <p className="text-emerald-400 font-semibold">{adNotice}</p>}
          {adError && <p className="text-rose-400 font-semibold">{adError}</p>}
        </form>

        <div className="xl:col-span-5 space-y-5">
          <div className="space-y-2.5">
            <h3 className="text-sm font-black text-white">Published Ads ({regularAds.length})</h3>
            {regularAds.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#101624] border border-white/10 text-zinc-400">
                No promotional ads published yet.
              </div>
            ) : (
              regularAds.map((ad) => (
                <div key={ad.id} className="p-4 rounded-2xl bg-[#101624] border border-white/12 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {ad.adTopic ? `[${ad.adTopic}] ` : ''}{ad.headlineText}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        {ad.placement.toUpperCase()} · {ad.adType.toUpperCase()} · Timer: {ad.delaySeconds ?? 0}s · Views: {ad.impressions} · Clicks: {ad.clicks}
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void toggleAdAdmin(ad.id, !ad.active).then(onRefresh)}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          ad.active ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {ad.active ? 'Live' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteAdAdmin(ad.id).then(onRefresh)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-black text-sky-400 flex items-center space-x-1.5">
              <Info className="w-4 h-4" />
              <span>Website Guide Videos ({guideVideos.length})</span>
            </h3>
            {guideVideos.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#101624] border border-sky-400/20 text-zinc-400">
                No Website Guide video added yet.
              </div>
            ) : (
              guideVideos.map((ad) => (
                <div key={ad.id} className="p-4 rounded-2xl bg-[#101624] border border-sky-400/30 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{ad.headlineText}</div>
                      <div className="text-[11px] font-mono text-sky-300">
                        GUIDE · Timer: {ad.delaySeconds ?? 0}s · Views: {ad.impressions}
                      </div>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void toggleAdAdmin(ad.id, !ad.active).then(onRefresh)}
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          ad.active ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {ad.active ? 'Live' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteAdAdmin(ad.id).then(onRefresh)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'reviews') {
    return (
      <div className="space-y-4 text-xs">
        <h2 className="text-lg font-black text-white">Client Reviews Moderation ({reviews.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {reviews.map((rev) => (
            <div key={rev.id} className="rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-black text-white">
                  {rev.name} ({rev.rating}★)
                </span>
                <button
                  type="button"
                  onClick={() => void toggleReviewVerifiedAdmin(rev.id, !rev.verified).then(onRefresh)}
                  className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                    rev.verified ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  {rev.verified ? 'Verified Public ✓' : 'Pending Approval'}
                </button>
              </div>
              <p className="text-zinc-300">&ldquo;{rev.message}&rdquo;</p>
              <div className="text-[10px] font-mono text-emerald-400">{rev.rewardStatus}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'seo') {
    const tagCounts: Record<string, number> = {};
    for (const t of tickets) {
      for (const s of [...(t.selected_services || []), ...(t.requirements || []), t.category]) {
        if (s) tagCounts[s] = (tagCounts[s] || 0) + 1;
      }
    }
    const sorted = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

    return (
      <div className="space-y-4 text-xs">
        <h2 className="text-lg font-black text-white flex items-center space-x-2">
          <Search className="w-4 h-4 text-emerald-400" />
          <span>Real Inquiry Demand &amp; SEO Topic Counts</span>
        </h2>
        <p className="text-zinc-400">
          Computed live from genuine PostgreSQL tickets (zero hardcoded numbers).
        </p>
        {sorted.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#101624] border border-white/10 text-zinc-400">
            No inquiry topic tags recorded in PostgreSQL yet.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {sorted.map(([tag, count]) => (
              <span
                key={tag}
                className="px-3 py-1.5 rounded-xl bg-[#101624] border border-emerald-500/30 text-white font-semibold inline-flex items-center space-x-2"
              >
                <Tag className="w-3.5 h-3.5 text-emerald-400" />
                <span>{tag}</span>
                <span className="font-mono text-emerald-400">({count})</span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <h2 className="text-lg font-black text-white">DigitalPlat Domain &amp; Subdomain Reference</h2>
      <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
        <div className="font-bold text-zinc-300">
          Supported FreeDomain Suffixes: {RECOMMENDED_DIGITALPLAT_DOMAINS.join(', ')}
        </div>
        <div className="space-y-2">
          {DEFAULT_DNS_RECORDS.map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex justify-between gap-2">
              <span className="font-mono text-emerald-400">
                [{r.type}] {r.host} → {r.target}
              </span>
              <span className="text-zinc-400">{r.purpose}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
