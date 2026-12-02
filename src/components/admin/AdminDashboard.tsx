import { useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Crop,
  Database,
  Download,
  Film,
  Globe,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_DNS_RECORDS,
  RECOMMENDED_DIGITALPLAT_DOMAINS,
} from '../../config/adminDefaults';
import { DIGITALPLAT_DOMAIN } from '../../config/siteData';
import { useAdmin } from '../../context/AdminContext';
import type {
  AdPlacement,
  DomainDnsRecord,
  ManagementActivityLog,
  PublicSubdomainKey,
} from '../../types/platform';
import { PhotoBannerCropper } from './PhotoBannerCropper';

type AdminSection =
  | 'overview'
  | 'clients'
  | 'ads'
  | 'seo'
  | 'feedback'
  | 'team'
  | 'automation';

type ClientFilter = 'all' | 'partial' | 'complaints' | 'resolved';

function generateStudioCanvasBanner(
  _topic: string,
  _businessDetails: string,
  placement: AdPlacement
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Pure studio visual backdrop (zero baked text so HTML overlay text renders razor-sharp)
  const grad = ctx.createLinearGradient(0, 0, 1200, 500);
  grad.addColorStop(0, '#091024');
  grad.addColorStop(0.55, '#10203e');
  grad.addColorStop(1, placement === 'front' ? '#064e3b' : '#1e3a5f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 500);

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  for (let y = 0; y < 500; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  const orb1 = ctx.createRadialGradient(960, 210, 20, 960, 210, 260);
  orb1.addColorStop(0, 'rgba(16, 185, 129, 0.32)');
  orb1.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(680, 0, 520, 500);

  const orb2 = ctx.createRadialGradient(820, 360, 10, 820, 360, 190);
  orb2.addColorStop(0, 'rgba(251, 191, 36, 0.18)');
  orb2.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(600, 150, 460, 350);

  return canvas.toDataURL('image/jpeg', 0.92);
}

export const AdminDashboard: FC = () => {
  const {
    isAuthenticated,
    authenticate,
    logout,
    config,
    updateConfig,
    updateContactTeamEmails,
    updateDepartmentChannel,
    scrubPersonalInfoOneClick,
    hasLiveWebhook,
    sessionGeminiKey,
    setSessionGeminiKey,
    generateAiAdWithGemini,
    telemetry,
    reviews,
    reviewAnalytics,
    leads,
    teamNotifications,
    emailLogs,
    activityLogs,
    seoKeywords,
    ads,
    dnsRecords,
    markCaseResolved,
    requestMissingTeamInfo,
    logManagementNote,
    toggleReviewVerified,
    exportAllToExcel,
    createAd,
    toggleAdActive,
    deleteAd,
    addDnsRecord,
    removeDnsRecord,
    isSyncing,
    syncStatusMessage,
    syncGoogleSheet,
    sendTestAutoReply,
  } = useAdmin();

  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [section, setSection] = useState<AdminSection>('overview');
  const [clientFilter, setClientFilter] = useState<ClientFilter>('all');
  const [actionToast, setActionToast] = useState('');

  // Ads Studio State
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
  const [adGenerating, setAdGenerating] = useState(false);
  const [adNotice, setAdNotice] = useState('');
  const [adError, setAdError] = useState('');

  // Team Roster State (3 Contact + 1 Support)
  const [teamEmail1, setTeamEmail1] = useState(config.contactTeamEmails[0] || '');
  const [teamEmail2, setTeamEmail2] = useState(config.contactTeamEmails[1] || '');
  const [teamEmail3, setTeamEmail3] = useState(config.contactTeamEmails[2] || '');
  const [supportEmail, setSupportEmail] = useState(config.customerSupportEmail || '');

  // Management Note State
  const [opsDesk, setOpsDesk] = useState<ManagementActivityLog['desk']>('Management Team');
  const [opsActor, setOpsActor] = useState('Admin Director');
  const [opsNote, setOpsNote] = useState('');

  // DNS Form State
  const [dnsSub, setDnsSub] = useState('');
  const [dnsType, setDnsType] = useState<DomainDnsRecord['type']>('CNAME');
  const [dnsTarget, setDnsTarget] = useState(`${DIGITALPLAT_DOMAIN.primaryDomain}.`);
  const [dnsPurpose, setDnsPurpose] = useState('');

  // Auto-reply Test State
  const [testEmail, setTestEmail] = useState('');
  const [testReplyNotice, setTestReplyNotice] = useState('');

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(''), 4500);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (authenticate(passInput)) {
      setAuthError('');
      setPassInput('');
    } else {
      setAuthError('Invalid operator passcode.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070B12] text-white flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl bg-[#101624] border border-white/15 p-7 shadow-2xl space-y-5"
        >
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white">Predator Operations Admin</h1>
              <p className="text-xs text-zinc-400">
                Isolated control console (Team Accountability, Clients, AI Ads &amp; SEO)
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Operator Passcode
            </label>
            <input
              id="admin-pass"
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {authError && <p className="text-xs text-rose-400">{authError}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs cursor-pointer transition-colors"
          >
            Open Executive Console
          </button>
        </form>
      </div>
    );
  }

  // Accountability Metrics
  const partialCases = leads.filter((l) => l.isPartial);
  const complaintCases = leads.filter(
    (l) => l.isComplaint || l.channel === 'Support Complaint'
  );
  const resolvedCases = leads.filter((l) => l.status === 'Resolved');

  const ownerRoster = [
    ...config.contactTeamEmails.map((em, i) => ({
      email: em,
      role: `Contact Team Owner ${i + 1}`,
    })),
    { email: config.customerSupportEmail, role: 'Customer Support Desk' },
  ].filter((o) => o.email && o.email.trim());

  const filteredLeads = leads.filter((l) => {
    if (clientFilter === 'partial') return l.isPartial;
    if (clientFilter === 'complaints') return Boolean(l.isComplaint || l.channel === 'Support Complaint');
    if (clientFilter === 'resolved') return l.status === 'Resolved';
    return true;
  });

  const sortedAiKeywords = Object.entries(seoKeywords.aiSeo).sort((a, b) => b[1] - a[1]);
  const sortedSimpleKeywords = Object.entries(seoKeywords.simpleSeo).sort(
    (a, b) => b[1] - a[1]
  );

  // Ads Studio Handlers
  const handleGenerateGeminiAd = async () => {
    setAdError('');
    setAdNotice('');
    if (!adTopic.trim()) {
      setAdError('Enter an Ad Topic first (e.g. "10-Day Meta Ads Sprint" or "Google Map Rank It").');
      return;
    }
    setAdGenerating(true);
    const res = await generateAiAdWithGemini({
      topic: adTopic,
      businessDetails: adBusinessDetails,
      adGoal,
    });
    setAdGenerating(false);

    if (!res.ok || !res.imageDataUrl) {
      setAdError(
        res.error || 'Gemini generation unavailable without an API key. You can enter a Session Key above or use Quick Studio Banner below.'
      );
      return;
    }

    setAdImageDataUrl(res.imageDataUrl);
    setAdGeneratedByAi(true);
    if (!adHeadline.trim() && res.suggestedHeadline) setAdHeadline(res.suggestedHeadline);
    if (!adOverlay.trim() && res.suggestedOverlay) setAdOverlay(res.suggestedOverlay);
    setAdNotice('AI Ad visual and promotional copy generated via Gemini! Preview & publish below.');
  };

  const handleQuickStudioGraphic = () => {
    setAdError('');
    const title = adTopic.trim() || 'Predator AI Growth Systems';
    const sub =
      adBusinessDetails.trim() ||
      'Websites, Meta Ads (10d/20d/1mo), Rank It Maps (1,000) & Automated WhatsApp';
    const dataUrl = generateStudioCanvasBanner(title, sub, adPlacement);
    setAdImageDataUrl(dataUrl);
    setAdGeneratedByAi(false);
    if (!adHeadline.trim()) setAdHeadline(`${title} — Launch Fast`);
    if (!adOverlay.trim()) setAdOverlay(sub);
    setAdNotice('High-contrast promotional banner graphic generated cleanly!');
  };

  const handleVideoFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      setAdError('Keep uploaded MP4/WebM under 3.5 MB or paste a hosted video URL.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAdVideoUrl(reader.result);
        setAdNotice('Video loaded into Ads Studio.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishAd = (e: FormEvent) => {
    e.preventDefault();
    setAdError('');
    const isVideo = adSourceMode === 'video';
    if (!isVideo && !adImageDataUrl) {
      setAdError('Generate or crop a banner photo first before publishing.');
      return;
    }
    if (isVideo && !adVideoUrl.trim()) {
      setAdError('Provide a video URL or upload a short clip first.');
      return;
    }

    createAd({
      adType: isVideo ? 'video' : 'photo',
      placement: adPlacement,
      showOneMinutePopup: adPopupEnabled,
      adTopic: adTopic.trim() || undefined,
      businessDetails: adBusinessDetails.trim() || undefined,
      generatedByAi: adGeneratedByAi,
      headlineText: adHeadline.trim() || adTopic.trim() || 'Featured Predator Promotion',
      overlayText:
        adOverlay.trim() ||
        adBusinessDetails.trim() ||
        'Direct WhatsApp, Automated Email & Custom Solutions.',
      ctaLabel: adCtaLabel.trim() || 'Explore Promotion',
      targetUrl: adTargetUrl.trim() || '#services',
      imageDataUrl: isVideo ? undefined : adImageDataUrl,
      videoUrl: isVideo ? adVideoUrl.trim() : undefined,
      videoDurationSec: Math.min(10, Math.max(5, Number(adVideoDuration) || 8)),
      active: true,
    });

    setAdTopic('');
    setAdBusinessDetails('');
    setAdGoal('');
    setAdHeadline('');
    setAdOverlay('');
    setAdImageDataUrl('');
    setAdVideoUrl('');
    setAdNotice(
      `Published ${isVideo ? 'Video' : 'Photo'} Ad to ${
        adPlacement === 'front' ? 'FRONT Spotlight' : 'BOTTOM Placement'
      } on Main Website!`
    );
  };

  const handleSaveTeamEmails = (e: FormEvent) => {
    e.preventDefault();
    updateContactTeamEmails(
      [
        teamEmail1.trim() || 'owner1@predator.qzz.io',
        teamEmail2.trim() || 'owner2@predator.qzz.io',
        teamEmail3.trim() || 'owner3@predator.qzz.io',
      ],
      supportEmail.trim() || 'support@predator.qzz.io'
    );
    showToast('Saved 3 Contact Team owner emails + 1 Customer Support email.');
  };

  const navItems: { id: AdminSection; label: string; icon: FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients & Complaints', icon: Users, badge: partialCases.length || undefined },
    { id: 'ads', label: 'AI & Visual Ads Studio', icon: Megaphone, badge: ads.filter((a) => a.active).length || undefined },
    { id: 'seo', label: 'AI SEO & Google Search', icon: Search },
    { id: 'feedback', label: 'Feedback & 2% Offer', icon: BarChart3, badge: reviews.length },
    { id: 'team', label: 'Team Emails (3+1) & DNS', icon: Globe },
    { id: 'automation', label: 'Auto-Reply & Sync', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#070B12] text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0A0F1A]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <img src="./brand-mark.svg" alt="Predator" className="w-7 h-7 rounded-md" />
            <div>
              <div className="text-sm font-black text-white">
                {config.brandName} · Operations Control Center
              </div>
              <div className="text-[11px] font-mono text-zinc-400">
                admin.{config.primaryDomain} · Complete Team &amp; Growth Telemetry
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportAllToExcel}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel (.xls)</span>
            </button>

            <button
              type="button"
              onClick={() => void syncGoogleSheet()}
              disabled={isSyncing}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync Sheets</span>
            </button>

            <button
              type="button"
              onClick={() => {
                scrubPersonalInfoOneClick();
                showToast('1-Click PII Scrub complete: brand defaults restored.');
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-xs inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Scrub PII</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 rounded-lg bg-[#101624] hover:bg-white/10 border border-white/12 text-zinc-300 font-semibold text-xs inline-flex items-center space-x-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT CLEAN SIDEBAR NAVIGATION */}
        <aside className="lg:col-span-3 space-y-2 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-[#101624] border border-white/12 p-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-black shadow-md'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${active ? 'text-black' : 'text-emerald-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                        active
                          ? 'bg-black text-white'
                          : item.id === 'clients' && partialCases.length > 0
                          ? 'bg-amber-400 text-zinc-950 font-black'
                          : 'bg-white/10 text-zinc-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#101624] border border-white/10 p-4 text-[11px] text-zinc-400 space-y-1.5">
            <div className="font-bold text-white flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>Site Engagement</span>
            </div>
            <div>Visitors: <strong className="text-white">{telemetry.totalVisitors}</strong></div>
            <div>Avg Time on Site: <strong className="text-emerald-400">{telemetry.avgTimeSpentSec}s</strong></div>
            <div>Team Alerts: <strong className="text-amber-300">{teamNotifications.length}</strong></div>
          </div>
        </aside>

        {/* MAIN RIGHT WORKSPACE */}
        <main className="lg:col-span-9 space-y-6">
          {(actionToast || syncStatusMessage) && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionToast || syncStatusMessage}</span>
            </div>
          )}

          {/* SECTION 1: EXECUTIVE OVERVIEW (Simplified Structured Company View) */}
          {section === 'overview' && (
            <div className="space-y-6 animate-fade-up">
              <div>
                <h2 className="text-xl font-black text-white">Company &amp; Team Health Overview</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Simplified pulse across client arrivals, complaints, responses, partial records, and team ownership.
                </p>
              </div>

              {/* Structured Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4">
                  <div className="text-[11px] text-zinc-400">Clients Arrived</div>
                  <div className="text-2xl font-black text-white mt-1">{leads.length}</div>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    Email: {leads.filter((l) => l.channel !== 'WhatsApp').length} · WhatsApp:{' '}
                    {leads.filter((l) => l.channel === 'WhatsApp').length}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-amber-400/35 p-4">
                  <div className="text-[11px] text-amber-300 font-bold">
                    Partial / Unanswered
                  </div>
                  <div className="text-2xl font-black text-amber-400 mt-1">
                    {partialCases.length}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1">
                    Missing Handler, Requirement, or Solution
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4">
                  <div className="text-[11px] text-zinc-400">Resolved &amp; Verified</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
                    {resolvedCases.length}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-1">
                    Support Complaints: {complaintCases.length}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4">
                  <div className="text-[11px] text-zinc-400">Visitors &amp; Dwell Time</div>
                  <div className="text-2xl font-black text-white mt-1">
                    {telemetry.totalVisitors}
                  </div>
                  <div className="text-[10px] text-sky-400 mt-1">
                    Avg time on site: {telemetry.avgTimeSpentSec}s
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4">
                  <div className="text-[11px] text-zinc-400">Feedbacks ({reviewAnalytics.averageRating}★)</div>
                  <div className="text-2xl font-black text-white mt-1">{reviews.length}</div>
                  <div className="text-[10px] text-emerald-400 mt-1">
                    {reviewAnalytics.recommendPercentage}% recommend rate
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4">
                  <div className="text-[11px] text-zinc-400">Active Ads &amp; Replies</div>
                  <div className="text-2xl font-black text-white mt-1">
                    {ads.filter((a) => a.active).length}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1">
                    Auto-replies logged: {telemetry.autoRepliesSent}
                  </div>
                </div>
              </div>

              {/* Priority Unanswered / Partial Info Watchlist */}
              <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-white flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Unanswered or Partial Team Updates ({partialCases.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setClientFilter('partial');
                      setSection('clients');
                    }}
                    className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
                  >
                    Open Full Client Ledger →
                  </button>
                </div>

                {partialCases.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-2">
                    All arrived clients currently have full handler attribution, requirement notes, and solution details.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {partialCases.slice(0, 5).map((lead) => (
                      <div
                        key={lead.id}
                        className="p-3.5 rounded-xl bg-[#0B101B] border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-zinc-500">{lead.id}</span>
                            <span className="font-extrabold text-white">{lead.name}</span>
                            <span className="px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                              {lead.channel}
                            </span>
                            <span className="text-amber-300 font-bold">
                              Missing: {lead.missingFields.join(', ')}
                            </span>
                          </div>
                          <div className="text-zinc-400">
                            Handler: {lead.assignedHandlerEmail || 'NOT ASSIGNED'} · Requirement: {lead.clientRequirement || lead.notes}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            requestMissingTeamInfo(lead.id);
                            showToast(`Sent missing-detail alert to Contact Team for ${lead.id}`);
                          }}
                          disabled={lead.adminRequestedFollowUp}
                          className={`px-3 py-2 rounded-lg font-bold shrink-0 cursor-pointer ${
                            lead.adminRequestedFollowUp
                              ? 'bg-white/10 text-zinc-400'
                              : 'bg-amber-400 hover:bg-amber-300 text-zinc-950'
                          }`}
                        >
                          {lead.adminRequestedFollowUp ? 'Requested ✓' : 'Request Team Update'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Team Owner Accountability Breakdown (3 Contact + 1 Support) */}
              <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
                <h3 className="text-sm font-black text-white">
                  Team &amp; Owner Performance (3 Contact Team + 1 Support)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-zinc-400">
                        <th className="py-2 pr-3">Role</th>
                        <th className="py-2 pr-3">Email Address</th>
                        <th className="py-2 pr-3">Handled</th>
                        <th className="py-2 pr-3">Resolved</th>
                        <th className="py-2">Partial</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ownerRoster.map((member) => {
                        const mine = leads.filter(
                          (l) =>
                            (l.assignedHandlerEmail || '').toLowerCase() ===
                            member.email.toLowerCase()
                        );
                        const myResolved = mine.filter((m) => m.status === 'Resolved').length;
                        const myPartial = mine.filter((m) => m.isPartial).length;
                        return (
                          <tr key={member.email} className="border-b border-white/6">
                            <td className="py-2.5 pr-3 font-semibold text-emerald-400">
                              {member.role}
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-white">{member.email}</td>
                            <td className="py-2.5 pr-3 font-bold text-white">{mine.length}</td>
                            <td className="py-2.5 pr-3 font-bold text-emerald-400">{myResolved}</td>
                            <td className="py-2.5 font-bold text-amber-400">{myPartial}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: STRUCTURED CLIENT, COMPLAINT & RESOLUTION TRACKER */}
          {section === 'clients' && (
            <div className="space-y-5 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white">
                    Structured Client, Complaint &amp; Solution Ledger
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Shows every arrived client, channel, dwell time, handler attribution, missing details, and resolution trust status.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', `All (${leads.length})`],
                      ['partial', `Missing Info (${partialCases.length})`],
                      ['complaints', `Complaints (${complaintCases.length})`],
                      ['resolved', `Resolved (${resolvedCases.length})`],
                    ] as const
                  ).map(([fid, label]) => (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => setClientFilter(fid)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        clientFilter === fid
                          ? 'bg-white text-black'
                          : 'bg-[#101624] text-zinc-300 border border-white/12'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-xs text-zinc-400">
                  No records match this filter yet.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className={`rounded-2xl border p-5 space-y-3 text-xs ${
                        lead.isPartial
                          ? 'bg-[#151513] border-amber-400/40'
                          : 'bg-[#101624] border-white/12'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-zinc-500">{lead.id}</span>
                          <span className="text-sm font-black text-white">{lead.name}</span>
                          {lead.email && (
                            <span className="font-mono text-zinc-400">{lead.email}</span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-white/10 font-bold text-zinc-200">
                            {lead.channel}
                          </span>
                          {lead.isComplaint && (
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                              Support Complaint
                            </span>
                          )}
                          <span className="font-mono text-sky-400">
                            Dwell: {lead.timeSpentOnSiteSec}s
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          {lead.isPartial && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-black text-[10px]">
                              PARTIAL ({lead.missingFields.length} missing)
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              markCaseResolved(lead.id, lead.status !== 'Resolved')
                            }
                            className={`px-3 py-1 rounded-lg font-extrabold cursor-pointer ${
                              lead.status === 'Resolved'
                                ? 'bg-emerald-500 text-zinc-950'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {lead.status === 'Resolved' ? 'Resolved ✓' : 'Mark Resolved'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
                        <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8">
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">
                            Client Requirement
                          </div>
                          <div className="text-zinc-200 mt-1">
                            {lead.clientRequirement || lead.notes || 'Not filled'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8">
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">
                            Handled By
                          </div>
                          <div
                            className={`mt-1 font-mono ${
                              lead.assignedHandlerEmail ? 'text-emerald-300' : 'text-amber-400 font-bold'
                            }`}
                          >
                            {lead.assignedHandlerEmail || 'NOT FILLED BY TEAM'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8">
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">
                            Solution / Reply Provided
                          </div>
                          <div
                            className={`mt-1 ${
                              lead.solutionProvided ? 'text-zinc-200' : 'text-amber-400 font-bold'
                            }`}
                          >
                            {lead.solutionProvided || lead.contactTeamReplyNote || 'Awaiting team response'}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8">
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">
                            Feedback Given
                          </div>
                          <div className="text-zinc-300 mt-1">
                            {lead.feedbackGiven || 'None Yet'}
                          </div>
                        </div>
                      </div>

                      {lead.isPartial && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                          <span className="text-amber-300 inline-flex items-center space-x-1">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Missing from Contact Team: {lead.missingFields.join(', ')}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              requestMissingTeamInfo(lead.id);
                              showToast(`Alerted Contact Team to fill missing details for ${lead.id}`);
                            }}
                            className="px-3 py-1 rounded-lg bg-amber-400 text-zinc-950 font-black cursor-pointer"
                          >
                            {lead.adminRequestedFollowUp ? 'Follow-Up Active ✓' : 'Request Team Update'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: AI & VISUAL ADS STUDIO (Gemini AI + Front/Bottom + 1-Min Pop-up) */}
          {section === 'ads' && (
            <div className="space-y-6 animate-fade-up">
              <div>
                <h2 className="text-xl font-black text-white">
                  Gemini AI &amp; Visual Ads Studio
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Enter your topic and business details to generate a promotional photo with Gemini AI (or upload/crop/add 5–10s video), choose Front or Bottom placement, and trigger a single 1-minute pop-up.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handlePublishAd}
                  className="xl:col-span-7 rounded-2xl bg-[#101624] border border-white/14 p-5 space-y-5"
                >
                  {/* Step 1: Placement & Timing */}
                  <div className="space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                      1 · Where &amp; How Should This Ad Run?
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setAdPlacement('front')}
                        className={`p-3 rounded-xl border text-left cursor-pointer ${
                          adPlacement === 'front'
                            ? 'bg-amber-400 text-zinc-950 border-amber-300 font-black'
                            : 'bg-[#0B101B] text-zinc-300 border-white/10'
                        }`}
                      >
                        <div>Front of Website</div>
                        <div className="text-[10px] opacity-80">Top spotlight right below Hero</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdPlacement('bottom')}
                        className={`p-3 rounded-xl border text-left cursor-pointer ${
                          adPlacement === 'bottom'
                            ? 'bg-amber-400 text-zinc-950 border-amber-300 font-black'
                            : 'bg-[#0B101B] text-zinc-300 border-white/10'
                        }`}
                      >
                        <div>Very Bottom of Site</div>
                        <div className="text-[10px] opacity-80">Closing offer right above footer</div>
                      </button>
                    </div>

                    <label className="flex items-center space-x-2 text-xs text-zinc-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={adPopupEnabled}
                        onChange={(e) => setAdPopupEnabled(e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span>
                        Show a 1-minute follow-up pop-up once per visitor after viewing the ad
                      </span>
                    </label>
                  </div>

                  {/* Step 2: Topic + Business Details */}
                  <div className="space-y-3 border-t border-white/10 pt-4 text-xs">
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-400">
                      2 · Topic, Business Details &amp; Visual Generation
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={adTopic}
                        onChange={(e) => setAdTopic(e.target.value)}
                        placeholder="Ad Topic (e.g., 10-Day Meta Ads Sprint)"
                        className="px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                      <input
                        type="text"
                        value={adBusinessDetails}
                        onChange={(e) => setAdBusinessDetails(e.target.value)}
                        placeholder="Business details / audience"
                        className="px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                    </div>

                    <input
                      type="text"
                      value={adGoal}
                      onChange={(e) => setAdGoal(e.target.value)}
                      placeholder="Campaign angle or promotion message (optional)"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />

                    {/* Visual Source Switcher */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setAdSourceMode('ai')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center space-x-1.5 cursor-pointer ${
                          adSourceMode === 'ai'
                            ? 'bg-white text-black'
                            : 'bg-[#0B101B] text-zinc-300 border border-white/10'
                        }`}
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Gemini AI Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdSourceMode('crop')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center space-x-1.5 cursor-pointer ${
                          adSourceMode === 'crop'
                            ? 'bg-white text-black'
                            : 'bg-[#0B101B] text-zinc-300 border border-white/10'
                        }`}
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Upload &amp; Crop</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdSourceMode('video')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center space-x-1.5 cursor-pointer ${
                          adSourceMode === 'video'
                            ? 'bg-white text-black'
                            : 'bg-[#0B101B] text-zinc-300 border border-white/10'
                        }`}
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>Video (5–10s)</span>
                      </button>
                    </div>

                    {adSourceMode === 'ai' && (
                      <div className="p-4 rounded-xl bg-[#0B101B] border border-white/12 space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-300 mb-1 inline-flex items-center space-x-1">
                            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              Gemini API Key (Uses server `backend/.env` GEMINI_API_KEY, or enter a session key here)
                            </span>
                          </label>
                          <input
                            type="password"
                            value={sessionGeminiKey}
                            onChange={(e) => setSessionGeminiKey(e.target.value)}
                            placeholder="Optional Session Gemini API Key (not saved in website bundle)"
                            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-xs text-white"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={adGenerating}
                            onClick={() => void handleGenerateGeminiAd()}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>
                              {adGenerating ? 'Generating with Gemini...' : 'Generate AI Photo With Gemini'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={handleQuickStudioGraphic}
                            className="py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
                          >
                            Instant Branded Banner
                          </button>
                        </div>
                      </div>
                    )}

                    {adSourceMode === 'crop' && (
                      <PhotoBannerCropper
                        onCroppedImage={(url) => {
                          setAdImageDataUrl(url);
                          setAdGeneratedByAi(false);
                        }}
                        initialDataUrl={adImageDataUrl}
                      />
                    )}

                    {adSourceMode === 'video' && (
                      <div className="p-4 rounded-xl bg-[#0B101B] border border-white/12 space-y-3">
                        <input
                          type="text"
                          value={adVideoUrl}
                          onChange={(e) => setAdVideoUrl(e.target.value)}
                          placeholder="https://example.com/ad-video.mp4"
                          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/12 text-white"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="px-3 py-1.5 rounded-lg bg-white/10 text-white font-semibold cursor-pointer">
                            <span>Upload MP4/WebM (&lt;3.5MB)</span>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={handleVideoFileUpload}
                              className="hidden"
                            />
                          </label>
                          <div className="flex items-center space-x-2">
                            <span>Duration:</span>
                            <input
                              type="range"
                              min={5}
                              max={10}
                              value={adVideoDuration}
                              onChange={(e) => setAdVideoDuration(Number(e.target.value))}
                              className="accent-amber-400"
                            />
                            <span className="font-mono font-bold text-amber-300">
                              {adVideoDuration}s
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 3: Visible Sponsored Copy (NO internal Name field) */}
                  <div className="space-y-3 border-t border-white/10 pt-4 text-xs">
                    <div className="text-xs font-black uppercase tracking-wider text-sky-400">
                      3 · Final Headline, Overlay &amp; Publish
                    </div>
                    <input
                      type="text"
                      required
                      value={adHeadline}
                      onChange={(e) => setAdHeadline(e.target.value)}
                      placeholder="Headline shown on Ad (e.g., Launch WhatsApp & Email Automation)"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />
                    <input
                      type="text"
                      required
                      value={adOverlay}
                      onChange={(e) => setAdOverlay(e.target.value)}
                      placeholder="Promotional subtitle shown clearly over image scrim"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={adCtaLabel}
                        onChange={(e) => setAdCtaLabel(e.target.value)}
                        placeholder="Button Label"
                        className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                      <input
                        type="text"
                        value={adTargetUrl}
                        onChange={(e) => setAdTargetUrl(e.target.value)}
                        placeholder="#services or https://..."
                        className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      Publish Live Sponsored Ad ({adPlacement === 'front' ? 'Front' : 'Bottom'})
                    </span>
                  </button>

                  {adNotice && <p className="text-xs text-emerald-400">{adNotice}</p>}
                  {adError && <p className="text-xs text-rose-400">{adError}</p>}
                </form>

                {/* Live Preview + Running Ads Column */}
                <div className="xl:col-span-5 space-y-4">
                  <div className="rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-3">
                    <div className="text-xs font-black text-white">
                      Live Ad Preview ({adPlacement.toUpperCase()} + {adPopupEnabled ? '1-Min Pop-up ON' : 'No Pop-up'})
                    </div>
                    <div className="relative rounded-xl overflow-hidden border border-amber-400/35 bg-[#0B101B] min-h-[150px] flex items-center p-4">
                      {adImageDataUrl && (
                        <img
                          src={adImageDataUrl}
                          alt="Ad preview"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
                      <div className="relative z-10 space-y-1.5">
                        <span className="px-2 py-0.5 rounded bg-amber-400 text-zinc-950 text-[9px] font-black uppercase">
                          Sponsored Ad
                        </span>
                        <h4 className="text-sm font-black text-white">
                          {adHeadline || adTopic || 'Your Ad Headline Appears Here'}
                        </h4>
                        <p className="text-[11px] text-zinc-200">
                          {adOverlay || adBusinessDetails || 'Generated visual & high-contrast CTA.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-black text-white">Active &amp; Saved Ads ({ads.length})</h3>
                    {ads.length === 0 ? (
                      <div className="rounded-xl bg-[#101624] border border-white/10 p-5 text-xs text-zinc-400">
                        No ads running right now. Create one on the left to display at Front or Bottom.
                      </div>
                    ) : (
                      ads.map((ad) => (
                        <div
                          key={ad.id}
                          className="rounded-xl bg-[#101624] border border-white/12 p-4 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold text-[10px] uppercase">
                                  {ad.placement}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white/10 text-[10px]">
                                  {ad.adType === 'video' ? `Video ${ad.videoDurationSec}s` : 'Photo'}
                                </span>
                                {ad.showOneMinutePopup && (
                                  <span className="text-[10px] text-emerald-400 font-semibold">
                                    1-Min Popup
                                  </span>
                                )}
                              </div>
                              <h4 className="font-extrabold text-white mt-1">{ad.headlineText}</h4>
                              <div className="text-[11px] font-mono text-zinc-400">
                                Views: {ad.impressions} · Clicks: {ad.clicks}
                              </div>
                            </div>

                            <div className="flex items-center space-x-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleAdActive(ad.id)}
                                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                                  ad.active
                                    ? 'bg-emerald-500 text-zinc-950'
                                    : 'bg-zinc-800 text-zinc-400'
                                }`}
                              >
                                {ad.active ? 'Live' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAd(ad.id)}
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
            </div>
          )}

          {/* SECTION 4: AI SEO & GOOGLE SEARCH KEYWORDS */}
          {section === 'seo' && (
            <div className="space-y-5 animate-fade-up">
              <div>
                <h2 className="text-xl font-black text-white">
                  AI Search Optimization (AI SEO) &amp; Regular Google Search (Simple SEO)
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Structured Schema.org (`ProfessionalService`, `OfferCatalog`, `FAQPage`) and keyword frequency counters tracked automatically across visitor interactions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#101624] border border-violet-500/30 p-5 space-y-3">
                  <h3 className="text-sm font-black text-violet-300 flex items-center space-x-2">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Search Engine Keywords (ChatGPT / Gemini / Perplexity)</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {sortedAiKeywords.map(([kw, count]) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-400/30 text-xs font-semibold text-violet-200"
                      >
                        {kw} <span className="font-mono text-violet-400">({count})</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#101624] border border-emerald-500/30 p-5 space-y-3">
                  <h3 className="text-sm font-black text-emerald-300 flex items-center space-x-2">
                    <Tag className="w-4 h-4" />
                    <span>Regular Search Keywords (Google Search &amp; Rank It Maps)</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {sortedSimpleKeywords.map(([kw, count]) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/12 text-xs font-semibold text-zinc-200"
                      >
                        {kw} <span className="font-mono text-emerald-400">({count})</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: FEEDBACK & LOYALTY CREDITS */}
          {section === 'feedback' && (
            <div className="space-y-4 animate-fade-up">
              <h2 className="text-xl font-black text-white">
                Client Feedback &amp; Automatic 2% Loyalty Offer Records
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-white">
                        {rev.name} ({rev.rating}★)
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleReviewVerified(rev.id)}
                        className={`px-2.5 py-0.5 rounded font-bold cursor-pointer ${
                          rev.verified
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {rev.verified ? 'Verified ✓' : 'Verify'}
                      </button>
                    </div>
                    <p className="text-zinc-300">&ldquo;{rev.message}&rdquo;</p>
                    <div className="text-[11px] font-mono text-emerald-400">
                      {rev.rewardStatus} · Dwell: {rev.timeSpentOnSiteSec ?? 0}s
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 6: TEAM OWNER EMAILS (3 CONTACT + 1 SUPPORT) & DIGITALPLAT DNS */}
          {section === 'team' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up">
              <form
                onSubmit={handleSaveTeamEmails}
                className="lg:col-span-6 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-4 text-xs"
              >
                <h2 className="text-base font-black text-white">
                  Owner Emails: 3 Contact Team + 1 Customer Support
                </h2>
                <p className="text-zinc-400">
                  These 4 owners appear inside the Contact Team accountability dropdown so every inquiry shows exactly who handled the client.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-zinc-300 font-semibold mb-1">
                      Contact Team Owner 1 Email
                    </label>
                    <input
                      type="email"
                      value={teamEmail1}
                      onChange={(e) => setTeamEmail1(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-semibold mb-1">
                      Contact Team Owner 2 Email
                    </label>
                    <input
                      type="email"
                      value={teamEmail2}
                      onChange={(e) => setTeamEmail2(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-semibold mb-1">
                      Contact Team Owner 3 Email
                    </label>
                    <input
                      type="email"
                      value={teamEmail3}
                      onChange={(e) => setTeamEmail3(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-300 font-bold mb-1">
                      Customer Support Dedicated Email (1 Slot)
                    </label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-amber-400/35 text-white font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black cursor-pointer"
                >
                  Save 3+1 Team Owner Emails
                </button>

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <div className="font-bold text-white">Direct WhatsApp Number (WhatsApp Only Integration)</div>
                  <input
                    type="text"
                    value={config.personalWhatsAppNumber}
                    onChange={(e) => updateConfig({ personalWhatsAppNumber: e.target.value })}
                    placeholder="Country code + number (e.g. 9198XXXXXXXX)"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-emerald-400/30 text-white font-mono"
                  />
                </div>
              </form>

              <div className="lg:col-span-6 space-y-4 text-xs">
                <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
                  <h3 className="text-sm font-black text-white">
                    DigitalPlat Root Domain &amp; Subdomain Routing
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {RECOMMENDED_DIGITALPLAT_DOMAINS.map((dom) => (
                      <button
                        key={dom}
                        type="button"
                        onClick={() => updateConfig({ primaryDomain: dom })}
                        className={`px-2 py-1 rounded font-mono cursor-pointer ${
                          config.primaryDomain === dom
                            ? 'bg-white text-black font-bold'
                            : 'bg-white/10 text-zinc-300'
                        }`}
                      >
                        {dom}
                      </button>
                    ))}
                  </div>

                  {(['main', 'contact'] as PublicSubdomainKey[]).map((key) => {
                    const dept = config.departments[key];
                    return (
                      <div key={key} className="p-3 rounded-xl bg-[#0B101B] border border-white/8 space-y-2">
                        <div className="font-bold text-white">
                          {dept.label} ({dept.entryFile})
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={dept.host}
                            onChange={(e) =>
                              updateDepartmentChannel(key, { host: e.target.value })
                            }
                            className="px-2.5 py-1.5 rounded bg-zinc-900 border border-white/10 font-mono text-white"
                          />
                          <input
                            type="email"
                            value={dept.email}
                            onChange={(e) =>
                              updateDepartmentChannel(key, { email: e.target.value })
                            }
                            className="px-2.5 py-1.5 rounded bg-zinc-900 border border-white/10 text-white"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-2">
                  <div className="font-bold text-white">Subdomain DNS Records ({dnsRecords.length || DEFAULT_DNS_RECORDS.length})</div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={dnsSub}
                      onChange={(e) => setDnsSub(e.target.value)}
                      placeholder="Subdomain"
                      className="px-2 py-1.5 rounded bg-[#0B101B] border border-white/10 font-mono text-white"
                    />
                    <select
                      value={dnsType}
                      onChange={(e) => setDnsType(e.target.value as DomainDnsRecord['type'])}
                      className="px-2 py-1.5 rounded bg-[#0B101B] border border-white/10 text-white"
                    >
                      <option value="CNAME">CNAME</option>
                      <option value="A">A</option>
                      <option value="TXT">TXT</option>
                      <option value="MX">MX</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!dnsSub.trim()) return;
                        addDnsRecord({
                          subdomain: dnsSub.trim().toLowerCase(),
                          type: dnsType,
                          host: `${dnsSub.trim().toLowerCase()}.${config.primaryDomain}`,
                          target: dnsTarget,
                          sslStatus: 'TLS 1.3 Active',
                          purpose: dnsPurpose || 'Custom subdomain',
                        });
                        setDnsSub('');
                        setDnsTarget(`${config.primaryDomain}.`);
                        setDnsPurpose('');
                      }}
                      className="px-3 py-1.5 rounded bg-white text-black font-bold cursor-pointer"
                    >
                      Add DNS
                    </button>
                  </div>
                  {dnsRecords.map((rec) => (
                    <div key={rec.id} className="flex items-center justify-between py-1 border-b border-white/6">
                      <span className="font-mono text-zinc-300">
                        [{rec.type}] {rec.host}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeDnsRecord(rec.id)}
                        className="text-rose-400 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: AUTO-REPLY TEST, WEBHOOK & MANAGEMENT LOGS */}
          {section === 'automation' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up text-xs">
              <div className="lg:col-span-6 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-white">
                    Live Email Auto-Responder &amp; Google Sheets
                  </h2>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      hasLiveWebhook
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {hasLiveWebhook ? 'Webhook Connected' : 'Local Queue Only'}
                  </span>
                </div>

                {!hasLiveWebhook && (
                  <p className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 leading-relaxed">
                    Notice: Browsers cannot send external Gmail replies directly without a backend endpoint. Paste your deployed Google Apps Script Web App URL or local Node server (`http://localhost:8787`) below so Test Auto-Reply sends a real email into your inbox!
                  </p>
                )}

                <div>
                  <label className="block text-zinc-400 mb-1">
                    Apps Script Web App URL or Backend (`http://localhost:8787`)
                  </label>
                  <input
                    type="url"
                    value={config.appsScriptWebhookUrl}
                    onChange={(e) => updateConfig({ appsScriptWebhookUrl: e.target.value })}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Google Sheet URL</label>
                  <input
                    type="url"
                    value={config.googleSheetUrl}
                    onChange={(e) => updateConfig({ googleSheetUrl: e.target.value })}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Auto-Reply Subject</label>
                  <input
                    type="text"
                    value={config.autoReplySubject}
                    onChange={(e) => updateConfig({ autoReplySubject: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Auto-Reply Message</label>
                  <textarea
                    rows={3}
                    value={config.autoReplyBody}
                    onChange={(e) => updateConfig({ autoReplyBody: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!testEmail.trim()) return;
                    void sendTestAutoReply(testEmail.trim()).then((msg) => setTestReplyNotice(msg));
                  }}
                  className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3"
                >
                  <h3 className="text-sm font-black text-white flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-sky-400" />
                    <span>Send Live Auto-Reply Verification Test</span>
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      placeholder="your-test-inbox@gmail.com"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black cursor-pointer"
                    >
                      Send Test
                    </button>
                  </div>
                  {testReplyNotice && (
                    <p className="text-emerald-300 flex items-center space-x-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>{testReplyNotice}</span>
                    </p>
                  )}
                </form>

                <div className="rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-2.5">
                  <div className="font-black text-white">Add Management Note &amp; Audit Feed</div>
                  <div className="flex gap-2">
                    <select
                      value={opsDesk}
                      onChange={(e) => setOpsDesk(e.target.value as ManagementActivityLog['desk'])}
                      className="px-2 py-1.5 rounded bg-[#0B101B] border border-white/10 text-white"
                    >
                      <option value="Management Team">Management Team</option>
                      <option value="Contact & Support Team">Contact &amp; Support Team</option>
                      <option value="Automation">Automation</option>
                    </select>
                    <input
                      type="text"
                      value={opsActor}
                      onChange={(e) => setOpsActor(e.target.value)}
                      placeholder="Actor"
                      className="w-32 px-2 py-1.5 rounded bg-[#0B101B] border border-white/10 text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={opsNote}
                      onChange={(e) => setOpsNote(e.target.value)}
                      placeholder="Management activity note..."
                      className="flex-1 px-3 py-1.5 rounded bg-[#0B101B] border border-white/10 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!opsNote.trim()) return;
                        logManagementNote(opsDesk, opsActor, opsNote.trim());
                        setOpsNote('');
                      }}
                      className="px-3 py-1.5 rounded bg-white text-black font-bold cursor-pointer"
                    >
                      Log
                    </button>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1.5 pt-2 border-t border-white/8">
                    {emailLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="text-[11px] flex justify-between gap-2 text-zinc-300">
                        <span className="truncate">[{log.direction}] {log.recipientEmail}</span>
                        <span className="text-emerald-400 shrink-0">{log.status}</span>
                      </div>
                    ))}
                    {activityLogs.slice(0, 5).map((act) => (
                      <div key={act.id} className="text-[11px] text-zinc-400 border-t border-white/5 pt-1">
                        <strong className="text-zinc-200">{act.actor}:</strong> {act.action}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
