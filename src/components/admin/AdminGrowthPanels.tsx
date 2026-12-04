import { useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  Clock,
  Film,
  Info,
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
import { PhotoBannerCropper } from './PhotoBannerCropper';

interface AdminGrowthPanelsProps {
  mode: 'ads' | 'seo' | 'reviews' | 'dns';
  userId: string;
  ads: WebsiteAd[];
  reviews: ClientReview[];
  tickets: TicketRecord[];
  onRefresh: () => void;
}

export const AdminGrowthPanels: FC<AdminGrowthPanelsProps> = ({
  mode,
  userId,
  ads,
  reviews,
  tickets,
  onRefresh,
}) => {
  const [adSourceMode, setAdSourceMode] = useState<'ai' | 'crop' | 'video'>('video');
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
  const [adCtaLabel, setAdCtaLabel] = useState('Explore Promotion');
  const [adTargetUrl, setAdTargetUrl] = useState('#services');
  const [adImageDataUrl, setAdImageDataUrl] = useState('');
  const [adGeneratedByAi, setAdGeneratedByAi] = useState(false);
  const [adVideoUrl, setAdVideoUrl] = useState('');
  const [videoUploading, setVideoUploading] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [adNotice, setAdNotice] = useState('');
  const [adError, setAdError] = useState('');

  if (mode === 'ads') {
    const computedDelayTotalSec =
      Math.max(0, Number(adDelayMinutes) || 0) * 60 + Math.max(0, Number(adDelaySeconds) || 0);

    const handleSelectPlacement = (pl: AdPlacement) => {
      setAdPlacement(pl);
      if (pl === 'guide') {
        setAdSourceMode('video');
        setAdPopupEnabled(false);
        setAdAutoplay(true);
        if (!adHeadline.trim()) setAdHeadline('How Predator Works — Complete Website Guide');
        if (!adOverlay.trim()) {
          setAdOverlay(
            'Watch this short guide to understand our Website, Marketing, Google Maps & Automation services.'
          );
        }
        setAdCtaLabel('Contact Us Now');
        setAdTargetUrl('#contact');
      }
    };

    const handleGenerateAi = async () => {
      setAdError('');
      setAdNotice('');
      if (!adTopic.trim()) {
        setAdError('Enter an Ad Topic first.');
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
      if (!adHeadline.trim()) setAdHeadline(`${adTopic} — Built to Convert`);
      if (!adOverlay.trim()) setAdOverlay(adBusinessDetails || 'Managed websites & automation.');
      setAdNotice('Generated visual securely via server Edge Function.');
    };

    const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      setAdError('');
      setAdNotice('');
      if (f.size > 50 * 1024 * 1024) {
        setAdError('File exceeds 50MB bucket limit. Compress file or paste any hosted HTTPS video URL.');
        return;
      }
      setVideoUploading(true);
      try {
        const publicUrl = await uploadMarketingMediaAdmin(f, 'videos');
        setAdVideoUrl(publicUrl);
        setAdSourceMode('video');
        setAdNotice(
          `Uploaded "${f.name}" to Supabase Storage (no duration limit — plays full length!).`
        );
      } catch (err) {
        setAdError(err instanceof Error ? err.message : 'Video upload failed.');
      } finally {
        setVideoUploading(false);
      }
    };

    const handlePublish = async (e: FormEvent) => {
      e.preventDefault();
      setAdError('');
      const isVideo = adSourceMode === 'video' || adPlacement === 'guide';
      if (!isVideo && !adImageDataUrl) {
        setAdError('Provide a generated or cropped banner image first.');
        return;
      }
      if (isVideo && !adVideoUrl.trim()) {
        setAdError('Upload a video file or paste a hosted video URL first.');
        return;
      }
      setAdBusy(true);
      try {
        await createAdAdmin(
          {
            adType: isVideo ? 'video' : 'photo',
            placement: adPlacement,
            showOneMinutePopup: adPlacement === 'guide' ? false : adPopupEnabled,
            adTopic: adTopic.trim() || undefined,
            businessDetails: adBusinessDetails.trim() || undefined,
            generatedByAi: adGeneratedByAi,
            headlineText: adHeadline.trim(),
            overlayText: adOverlay.trim(),
            ctaLabel: adCtaLabel.trim() || 'Explore Promotion',
            targetUrl: adTargetUrl.trim() || '#services',
            imageDataUrl: isVideo ? undefined : adImageDataUrl,
            videoUrl: isVideo ? adVideoUrl.trim() : undefined,
            videoDurationSec: 0, // 0 = no duration cap; play full uploaded video length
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
        setAdNotice(
          adPlacement === 'guide'
            ? 'Information / Website Guide video published cleanly to bottom of website!'
            : 'Ad published directly to Supabase `website_ads`.'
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
          <div className="space-y-1">
            <h2 className="text-base font-black text-white">
              Sponsored Website Ads &amp; Information Guide Studio
            </h2>
            <p className="text-zinc-400">
              Upload photos or unlimited-length videos, set custom arrival/delay timers (0s = immediate, 10s+, or minutes), or publish a bottom Website Guide video.
            </p>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-zinc-300 mb-1.5">
              1. Choose Section / Placement
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  ['front', 'Front Spotlight Ad', 'Top hero spotlight slot'],
                  ['bottom', 'Bottom / Timed Ad', 'Bottom slot + timed popup'],
                  ['guide', 'Information Guide Video', 'Website guide section at bottom'],
                ] as const
              ).map(([pl, title, sub]) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => handleSelectPlacement(pl)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    adPlacement === pl
                      ? pl === 'guide'
                        ? 'bg-sky-400 text-zinc-950 border-sky-300'
                        : 'bg-amber-400 text-zinc-950 border-amber-300'
                      : 'bg-[#0B101B] text-zinc-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="font-black flex items-center space-x-1.5">
                    {pl === 'guide' && <Info className="w-3.5 h-3.5 shrink-0" />}
                    <span>{title}</span>
                  </div>
                  <div className="text-[10px] opacity-80 mt-0.5">{sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Arrival / Delay Timer & Auto-play Controls */}
          <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-white inline-flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>2. Custom Display Delay Timer (When Visitor Arrives)</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['Immediate (0s)', 0, 0],
                  ['After 10s', 0, 10],
                  ['After 30s', 0, 30],
                  ['After 1m', 1, 0],
                ].map(([label, m, s]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setAdDelayMinutes(Number(m));
                      setAdDelaySeconds(Number(s));
                    }}
                    className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                      adDelayMinutes === m && adDelaySeconds === s
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-white/10 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
              <div>
                <label className="block text-[10px] text-zinc-400 mb-0.5">Minutes Delay</label>
                <input
                  type="number"
                  min={0}
                  value={adDelayMinutes}
                  onChange={(e) => setAdDelayMinutes(Math.max(0, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/12 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-400 mb-0.5">Seconds Delay</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={adDelaySeconds}
                  onChange={(e) => setAdDelaySeconds(Math.max(0, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/12 text-white font-mono"
                />
              </div>
              <div className="col-span-2 space-y-1 pt-2 sm:pt-3">
                <label className="inline-flex items-center space-x-2 text-zinc-200 cursor-pointer block">
                  <input
                    type="checkbox"
                    checked={adAutoplay}
                    onChange={(e) => setAdAutoplay(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Auto-play video when shown</span>
                </label>
                {adPlacement !== 'guide' && (
                  <label className="inline-flex items-center space-x-2 text-zinc-400 cursor-pointer block text-[11px]">
                    <input
                      type="checkbox"
                      checked={adPopupEnabled}
                      onChange={(e) => setAdPopupEnabled(e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span>Show floating popup reminder too</span>
                  </label>
                )}
              </div>
            </div>
            <div className="text-[10px] text-emerald-400 font-mono">
              Current rule: {computedDelayTotalSec === 0 ? 'Shows & plays immediately when user opens the website (0s).' : `Appears ${computedDelayTotalSec}s (${adDelayMinutes}m ${adDelaySeconds}s) after user arrives.`}
            </div>
          </div>

          {adPlacement !== 'guide' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={adTopic}
                  onChange={(e) => setAdTopic(e.target.value)}
                  placeholder="Ad Topic"
                  className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                />
                <input
                  type="text"
                  value={adBusinessDetails}
                  onChange={(e) => setAdBusinessDetails(e.target.value)}
                  placeholder="Target business details"
                  className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                />
              </div>

              <input
                type="text"
                value={adGoal}
                onChange={(e) => setAdGoal(e.target.value)}
                placeholder="Campaign goal (optional)"
                className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
              />
            </>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['video', 'Upload Video / URL', Film],
                ['ai', 'Server Gemini AI Photo', Wand2],
                ['crop', 'Upload Photo Banner', Sparkles],
              ] as const
            ).map(([m, label, Icon]) => (
              <button
                key={m}
                type="button"
                disabled={adPlacement === 'guide' && m !== 'video'}
                onClick={() => setAdSourceMode(m)}
                className={`py-2 px-3 rounded-xl font-bold inline-flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-40 ${
                  adSourceMode === m ? 'bg-white text-black' : 'bg-[#0B101B] text-zinc-300 border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {adSourceMode === 'ai' && adPlacement !== 'guide' && (
            <button
              type="button"
              disabled={adBusy}
              onClick={() => void handleGenerateAi()}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black cursor-pointer"
            >
              {adBusy ? 'Calling Server Gemini...' : 'Generate Visual Using Server GEMINI_API_KEY'}
            </button>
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

          {(adSourceMode === 'video' || adPlacement === 'guide') && (
            <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-white">
                  Upload Video File (Any Duration / No Time Limit)
                </span>
                <label className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{videoUploading ? 'Uploading to Cloud...' : 'Choose Video from PC/Phone'}</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={(e) => void handleVideoUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={adVideoUrl}
                onChange={(e) => setAdVideoUrl(e.target.value)}
                placeholder="Or paste hosted MP4 / YouTube embed URL (https://...)"
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-white/12 text-white"
              />
              {adVideoUrl && (
                <video
                  src={adVideoUrl}
                  controls
                  playsInline
                  className="w-full max-h-48 rounded-lg bg-black border border-white/10"
                />
              )}
            </div>
          )}

          <input
            type="text"
            required
            value={adHeadline}
            onChange={(e) => setAdHeadline(e.target.value)}
            placeholder={adPlacement === 'guide' ? 'Information Section Heading *' : 'Headline *'}
            className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <input
            type="text"
            required
            value={adOverlay}
            onChange={(e) => setAdOverlay(e.target.value)}
            placeholder={
              adPlacement === 'guide'
                ? 'Guide description (explain how visitors can use website / services) *'
                : 'Promotional subtitle *'
            }
            className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={adCtaLabel}
              onChange={(e) => setAdCtaLabel(e.target.value)}
              placeholder="CTA Button Label"
              className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            />
            <input
              type="text"
              value={adTargetUrl}
              onChange={(e) => setAdTargetUrl(e.target.value)}
              placeholder="#services"
              className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={adBusy || videoUploading}
            className="w-full py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-black inline-flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>
              {adPlacement === 'guide'
                ? 'Publish Information Guide Video'
                : 'Publish Ad to Live Site'}
            </span>
          </button>

          {adNotice && <p className="text-emerald-400">{adNotice}</p>}
          {adError && <p className="text-rose-400">{adError}</p>}
        </form>

        <div className="xl:col-span-5 space-y-5">
          {/* Dedicated Information / Guide Video Section Management */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-black text-sky-400 flex items-center space-x-1.5">
              <Info className="w-4 h-4" />
              <span>Information &amp; Website Guide Videos ({guideVideos.length})</span>
            </h3>
            {guideVideos.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#101624] border border-sky-400/20 text-zinc-400">
                No Information Guide video uploaded yet. Choose &ldquo;Information Guide Video&rdquo; on the left to add one.
              </div>
            ) : (
              guideVideos.map((ad) => (
                <div key={ad.id} className="p-4 rounded-2xl bg-[#101624] border border-sky-400/30 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="font-bold text-white">{ad.headlineText}</div>
                      <div className="text-[11px] font-mono text-sky-300">
                        GUIDE · Delay: {ad.delaySeconds ?? 0}s · Autoplay: {ad.autoplay !== false ? 'Yes' : 'No'} · Views: {ad.impressions}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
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
            <h3 className="text-sm font-black text-white">Published Ads ({regularAds.length})</h3>
            {regularAds.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#101624] border border-white/10 text-zinc-400">
                No promotional ads in PostgreSQL yet.
              </div>
            ) : (
              regularAds.map((ad) => (
                <div key={ad.id} className="p-4 rounded-2xl bg-[#101624] border border-white/12 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="font-bold text-white">{ad.headlineText}</div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        {ad.placement.toUpperCase()} · {ad.adType.toUpperCase()} · Delay: {ad.delaySeconds ?? 0}s · Views: {ad.impressions} · Clicks: {ad.clicks}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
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

  // DNS Reference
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
