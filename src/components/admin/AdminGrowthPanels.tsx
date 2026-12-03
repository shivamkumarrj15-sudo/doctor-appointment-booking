import { useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  Film,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Wand2,
} from 'lucide-react';
import { RECOMMENDED_DIGITALPLAT_DOMAINS, DEFAULT_DNS_RECORDS } from '../../config/adminDefaults';
import {
  createAdAdmin,
  deleteAdAdmin,
  generateAiAdVisual,
  toggleAdAdmin,
  toggleReviewVerifiedAdmin,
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
  const [adSourceMode, setAdSourceMode] = useState<'ai' | 'crop' | 'video'>('ai');
  const [adPlacement, setAdPlacement] = useState<AdPlacement>('front');
  const [adPopupEnabled, setAdPopupEnabled] = useState(true);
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
  const [adVideoDuration, setAdVideoDuration] = useState(8);
  const [adBusy, setAdBusy] = useState(false);
  const [adNotice, setAdNotice] = useState('');
  const [adError, setAdError] = useState('');

  if (mode === 'ads') {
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

    const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 3.5 * 1024 * 1024) {
        setAdError('Keep uploaded clip under 3.5MB or use a hosted HTTPS video URL.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setAdVideoUrl(reader.result);
      };
      reader.readAsDataURL(f);
    };

    const handlePublish = async (e: FormEvent) => {
      e.preventDefault();
      setAdError('');
      const isVideo = adSourceMode === 'video';
      if (!isVideo && !adImageDataUrl) {
        setAdError('Provide a generated or cropped banner image first.');
        return;
      }
      if (isVideo && !adVideoUrl.trim()) {
        setAdError('Provide a video URL or short video upload first.');
        return;
      }
      setAdBusy(true);
      try {
        await createAdAdmin(
          {
            adType: isVideo ? 'video' : 'photo',
            placement: adPlacement,
            showOneMinutePopup: adPopupEnabled,
            adTopic: adTopic.trim() || undefined,
            businessDetails: adBusinessDetails.trim() || undefined,
            generatedByAi: adGeneratedByAi,
            headlineText: adHeadline.trim(),
            overlayText: adOverlay.trim(),
            ctaLabel: adCtaLabel.trim() || 'Explore Promotion',
            targetUrl: adTargetUrl.trim() || '#services',
            imageDataUrl: isVideo ? undefined : adImageDataUrl,
            videoUrl: isVideo ? adVideoUrl.trim() : undefined,
            videoDurationSec: Math.min(10, Math.max(5, Number(adVideoDuration) || 8)),
            active: true,
          },
          userId
        );
        setAdHeadline('');
        setAdOverlay('');
        setAdImageDataUrl('');
        setAdVideoUrl('');
        setAdNotice('Ad published directly to Supabase `website_ads`.');
        onRefresh();
      } catch (err) {
        setAdError(err instanceof Error ? err.message : 'Publish failed.');
      } finally {
        setAdBusy(false);
      }
    };

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 text-xs items-start">
        <form
          onSubmit={handlePublish}
          className="xl:col-span-7 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-4"
        >
          <h2 className="text-base font-black text-white">
            Sponsored Website Ads Studio (Server-Side Gemini + Database Persisted)
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {(['front', 'bottom'] as const).map((pl) => (
              <button
                key={pl}
                type="button"
                onClick={() => setAdPlacement(pl)}
                className={`p-3 rounded-xl border text-left font-bold cursor-pointer ${
                  adPlacement === pl
                    ? 'bg-amber-400 text-zinc-950 border-amber-300'
                    : 'bg-[#0B101B] text-zinc-300 border-white/10'
                }`}
              >
                {pl === 'front' ? 'Front Spotlight' : 'Bottom Placement'}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center space-x-2 text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={adPopupEnabled}
              onChange={(e) => setAdPopupEnabled(e.target.checked)}
              className="accent-amber-400"
            />
            <span>Trigger 1-minute pop-up reminder once per visitor</span>
          </label>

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

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['ai', 'Server Gemini AI', Wand2],
                ['crop', 'Upload & Crop', Sparkles],
                ['video', 'Video 5-10s', Film],
              ] as const
            ).map(([m, label, Icon]) => (
              <button
                key={m}
                type="button"
                onClick={() => setAdSourceMode(m)}
                className={`py-2 px-3 rounded-xl font-bold inline-flex items-center justify-center space-x-1 cursor-pointer ${
                  adSourceMode === m ? 'bg-white text-black' : 'bg-[#0B101B] text-zinc-300 border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {adSourceMode === 'ai' && (
            <button
              type="button"
              disabled={adBusy}
              onClick={() => void handleGenerateAi()}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black cursor-pointer"
            >
              {adBusy ? 'Calling Server Gemini...' : 'Generate Visual Using Server GEMINI_API_KEY'}
            </button>
          )}

          {adSourceMode === 'crop' && (
            <PhotoBannerCropper
              onCroppedImage={(u) => {
                setAdImageDataUrl(u);
                setAdGeneratedByAi(false);
              }}
              initialDataUrl={adImageDataUrl}
            />
          )}

          {adSourceMode === 'video' && (
            <div className="space-y-2">
              <input
                type="text"
                value={adVideoUrl}
                onChange={(e) => setAdVideoUrl(e.target.value)}
                placeholder="https://example.com/ad.mp4"
                className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
              />
              <div className="flex items-center justify-between gap-2">
                <input type="file" accept="video/*" onChange={handleVideoUpload} />
                <input
                  type="range"
                  min={5}
                  max={10}
                  value={adVideoDuration}
                  onChange={(e) => setAdVideoDuration(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <input
            type="text"
            required
            value={adHeadline}
            onChange={(e) => setAdHeadline(e.target.value)}
            placeholder="Headline *"
            className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <input
            type="text"
            required
            value={adOverlay}
            onChange={(e) => setAdOverlay(e.target.value)}
            placeholder="Promotional subtitle *"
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
            disabled={adBusy}
            className="w-full py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-black inline-flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Ad to Live Site</span>
          </button>

          {adNotice && <p className="text-emerald-400">{adNotice}</p>}
          {adError && <p className="text-rose-400">{adError}</p>}
        </form>

        <div className="xl:col-span-5 space-y-3">
          <h3 className="text-sm font-black text-white">Published Ads ({ads.length})</h3>
          {ads.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#101624] border border-white/10 text-zinc-400">
              No ads in PostgreSQL yet.
            </div>
          ) : (
            ads.map((ad) => (
              <div key={ad.id} className="p-4 rounded-2xl bg-[#101624] border border-white/12 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-bold text-white">{ad.headlineText}</div>
                    <div className="text-[11px] font-mono text-zinc-400">
                      {ad.placement.toUpperCase()} · Views: {ad.impressions} · Clicks: {ad.clicks}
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
