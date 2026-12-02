import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Workflow,
  Zap,
} from 'lucide-react';
import {
  AUTOMATION_ARCHITECTURE_PILLARS,
  AUTOMATION_PRICING_BLOCKS,
  CORE_SERVICES,
  PERFORMANCE_PLANS,
  REQUIREMENT_CHIPS,
  SERVICE_PLANS,
} from '../../config/siteData';
import { usePublic } from '../../context/PublicContext';
import type { PlanTierId } from '../../types/platform';
import { validateFeedbackQuality } from '../../utils/feedbackValidator';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../../utils/integrations';
import { AdFollowUpPopup, PredatorAdSlot } from './PredatorAdSlot';

export const MainWebsite: FC = () => {
  const {
    brandName,
    primaryDomain,
    departmentEmail,
    departmentWhatsApp,
    hasLiveWebhook,
    selectedServices,
    toggleService,
    selectedRequirements,
    toggleRequirement,
    selectedPlan,
    setSelectedPlan,
    openEmailInquiry,
    reviews,
    reviewAnalytics,
    submitFeedback,
    submitInquiry,
  } = usePublic();

  const [archTabId, setArchTabId] = useState<string>(AUTOMATION_ARCHITECTURE_PILLARS[0].id);

  // WhatsApp-only card state
  const [waName, setWaName] = useState('');
  const [waNote, setWaNote] = useState('');
  const [waStatus, setWaStatus] = useState('');

  // Email-only inquiry state
  const [emailName, setEmailName] = useState('');
  const [emailAddr, setEmailAddr] = useState('');
  const [emailNote, setEmailNote] = useState('');
  const [emailComplaint, setEmailComplaint] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');

  // Feedback form state (Strict Name + 2-3 Meaningful Lines Validation)
  const [fbName, setFbName] = useState('');
  const [fbRole, setFbRole] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbRecommend, setFbRecommend] = useState(true);
  const [fbMessage, setFbMessage] = useState('');
  const [fbError, setFbError] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState(false);

  // Scroll-reveal animation observer
  useEffect(() => {
    const sections = document.querySelectorAll('.reveal-section');
    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((s) => s.classList.add('is-visible'));
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const activeArch =
    AUTOMATION_ARCHITECTURE_PILLARS.find((p) => p.id === archTabId) ||
    AUTOMATION_ARCHITECTURE_PILLARS[0];

  const handlePlanSelect = (planId: PlanTierId, parentServiceTitle: string) => {
    const next = selectedPlan === planId ? null : planId;
    setSelectedPlan(next);
    if (next && !selectedServices.includes(parentServiceTitle)) {
      toggleService(parentServiceTitle);
    }
  };

  // Direct WhatsApp URL built cleanly with owner destination number
  const quickWaUrl = buildWhatsAppUrl(departmentWhatsApp, {
    brandName,
    name: waName.trim() || 'unknown',
    services: selectedServices,
    plan: selectedPlan ? selectedPlan.toUpperCase() : null,
    requirements: selectedRequirements,
    notes: waNote.trim(),
    source: `${primaryDomain} WhatsApp Direct`,
  });

  const handleWhatsAppLog = (sourceNote?: string) => {
    void submitInquiry({
      name: waName.trim() || undefined,
      channel: 'WhatsApp',
      notes:
        sourceNote ||
        waNote.trim() ||
        `Direct WhatsApp Inquiry | Plan: ${
          selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected'
        } | Services: ${selectedServices.join(', ') || 'General'}`,
    });
    setWaStatus('Opened WhatsApp and saved your inquiry automatically to Admin CRM.');
    setTimeout(() => setWaStatus(''), 4500);
  };

  const handleDirectEmail = async (e: FormEvent) => {
    e.preventDefault();
    const res = await submitInquiry({
      name: emailName.trim() || undefined,
      email: emailAddr.trim() || undefined,
      channel: emailComplaint ? 'Support Complaint' : 'Website Email',
      isComplaint: emailComplaint,
      notes:
        emailNote.trim() ||
        `Email Inquiry | Plan: ${selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected'}`,
    });
    setEmailStatus(
      emailAddr.trim()
        ? `Inquiry ${res.leadId} saved! ${
            res.mode === 'webhook'
              ? 'Instant confirmation reply sent to your email.'
              : 'Logged cleanly in CRM & Contact Desk (connect Apps Script / SMTP backend in Admin for live inbox replies).'
          }`
        : `Saved cleanly (${res.leadId}) as "${emailName.trim() || 'unknown'}". Add an email address above to test automatic inbox replies.`
    );
    setEmailNote('');
  };

  const gmailUrl = buildGmailComposeUrl(
    departmentEmail,
    `[${brandName}] Inquiry — ${emailName.trim() || 'unknown'}`,
    `Hello ${brandName} Team,\n\nName: ${emailName.trim() || 'unknown'}\nPlan: ${
      selectedPlan?.toUpperCase() || 'Not Selected'
    }\nServices: ${selectedServices.join(', ') || 'General'}\nRequirements: ${
      selectedRequirements.join(', ') || 'None specified'
    }\nMessage: ${emailNote.trim()}`
  );
  const mailtoUrl = buildMailtoUrl(
    departmentEmail,
    `[${brandName}] Inquiry — ${emailName.trim() || 'unknown'}`,
    emailNote.trim() || 'Please share pricing and next steps.'
  );

  const feedbackCheck = validateFeedbackQuality(fbName, fbMessage);
  const liveWordCount = fbMessage
    .trim()
    .split(/\s+/)
    .filter((w) => /[a-zA-Z]{2,}/.test(w)).length;

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFbError('');
    const result = await submitFeedback({
      name: fbName,
      role: fbRole.trim() || 'Client',
      email: fbEmail.trim() || undefined,
      rating: fbRating,
      recommend: fbRecommend,
      serviceTag: selectedServices[0] || 'Digital Services',
      message: fbMessage,
    });

    if (!result.ok) {
      setFbError(
        result.error ||
          'Please enter your real name and 2–3 meaningful lines to submit and claim the 1–2% offer.'
      );
      setFbSubmitted(false);
      return;
    }

    setFbName('');
    setFbRole('');
    setFbEmail('');
    setFbMessage('');
    setFbSubmitted(true);
    setTimeout(() => setFbSubmitted(false), 6500);
  };

  return (
    <div id="top" className="bg-[#090D16] text-white">
      {/* SECTION 1: HERO */}
      <section className="relative border-b border-white/8 bg-architect-grid overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-12 sm:pt-16 sm:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 animate-fade-up">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-semibold text-emerald-300">
              <Zap className="w-3.5 h-3.5" />
              <span>Digital Infrastructure for Growing Businesses</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
              Websites, Performance Ads &amp; Automated Lead Systems Built to Scale.
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
              Give visitors instant clarity on every plan, connect them straight to your WhatsApp or Gmail desk, and keep inquiries organized from first visit to resolution.
            </p>

            {/* Quick Section Anchors */}
            <div className="pt-1 flex flex-wrap gap-2">
              {CORE_SERVICES.map((svc) => (
                <a
                  key={svc.id}
                  href={`#service-${svc.id}`}
                  className="px-3 py-2 rounded-xl bg-[#111827] hover:bg-white hover:text-black border border-white/12 text-xs font-bold text-zinc-200 transition-all"
                >
                  {svc.title}
                </a>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#services"
                className="px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs sm:text-sm inline-flex items-center space-x-2 transition-transform hover:scale-[1.02]"
              >
                <span>View All Plans</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              {quickWaUrl && (
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleWhatsAppLog('Hero Direct WhatsApp button')}
                  className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs sm:text-sm inline-flex items-center space-x-2 transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Business Overview Card */}
          <div className="lg:col-span-5 animate-fade-up">
            <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                    Predator Standard
                  </span>
                  <h2 className="text-base font-black text-white mt-0.5">
                    Client Growth Infrastructure
                  </h2>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-live-ring" />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex items-start space-x-3">
                  <Layers className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Transparent Scope on Page One</div>
                    <p className="text-zinc-400 mt-0.5">
                      Every service tier and pricing range is laid out clearly upfront so visitors evaluate options effortlessly.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex items-start space-x-3">
                  <Sparkles className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Search &amp; AI Discovery Ready</div>
                    <p className="text-zinc-400 mt-0.5">
                      Structured metadata and clean schema help customers discover your brand on Google Search and AI search tools.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex items-start space-x-3">
                  <ShieldCheck className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-white">End-to-End Inquiry Tracking</div>
                    <p className="text-zinc-400 mt-0.5">
                      Every WhatsApp message, email inquiry, and support request is recorded automatically for fast team follow-up.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FRONT SPONSORED AD SLOT */}
      <PredatorAdSlot placement="front" />

      {/* SECTION 2: ALL SERVICES & PLANS OPEN BY DEFAULT */}
      <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <div className="reveal-section flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Complete Service Catalog
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
              Services, Plans &amp; Transparent Pricing
            </h2>
          </div>
          <p className="text-xs text-zinc-400 max-w-sm">
            Every tier is displayed below — click any plan card to attach it to your WhatsApp or Email inquiry.
          </p>
        </div>

        {/* 01 · WEBSITE DEVELOPMENT (OPEN BY DEFAULT) */}
        <div
          id="service-web-dev"
          className="reveal-section rounded-2xl bg-[#101624] border border-white/12 p-5 sm:p-7 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-sky-400">01 · WEBSITE DEVELOPMENT</div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Website Development — Basic, Standard &amp; Advanced
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Every plan includes Simple SEO and Custom Domain setup. Final quote shared directly upon inquiry.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SERVICE_PLANS.map((plan) => {
              const isPicked = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handlePlanSelect(plan.id as PlanTierId, 'Website Development')}
                  className={`text-left rounded-xl border p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 ${
                    isPicked
                      ? 'bg-white text-black border-white shadow-2xl animate-plan-pop'
                      : 'bg-[#0B101B] text-white border-white/12 hover:border-sky-400/50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-lg font-black">{plan.name}</h4>
                        <p
                          className={`text-xs font-semibold ${
                            isPicked ? 'text-zinc-700' : 'text-emerald-400'
                          }`}
                        >
                          {plan.tag}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          isPicked ? 'bg-black text-white' : 'bg-white/10 text-zinc-300'
                        }`}
                      >
                        {plan.charge}
                      </span>
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        isPicked ? 'text-zinc-700' : 'text-zinc-400'
                      }`}
                    >
                      {plan.summary}
                    </p>

                    <ul className="space-y-1.5 pt-1">
                      {plan.deliverables.map((feat) => (
                        <li key={feat} className="flex items-start space-x-2 text-xs font-medium">
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              isPicked ? 'text-black' : 'text-emerald-400'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-4 pt-3 border-t text-xs font-bold flex items-center justify-between ${
                      isPicked ? 'border-zinc-200 text-black' : 'border-white/10 text-zinc-300'
                    }`}
                  >
                    <span>{isPicked ? 'Selected Plan' : 'Select This Plan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 02 · PERFORMANCE MARKETING (OPEN BY DEFAULT) */}
        <div
          id="service-performance-marketing"
          className="reveal-section rounded-2xl bg-[#101624] border border-white/12 p-5 sm:p-7 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-emerald-400">02 · PERFORMANCE MARKETING</div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Meta &amp; Google Ads — 10-Day, 20-Day &amp; 1-Month Sprints
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Targeted lead acquisition campaigns tracked to real customer calls and messages. Pricing provided after goal check.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PERFORMANCE_PLANS.map((plan) => {
              const isPicked = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handlePlanSelect(plan.id as PlanTierId, 'Performance Marketing')}
                  className={`text-left rounded-xl border p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 ${
                    isPicked
                      ? 'bg-white text-black border-white shadow-2xl animate-plan-pop'
                      : 'bg-[#0B101B] text-white border-white/12 hover:border-emerald-400/50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-lg font-black">{plan.name}</h4>
                        <p
                          className={`text-xs font-semibold ${
                            isPicked ? 'text-zinc-700' : 'text-emerald-400'
                          }`}
                        >
                          {plan.tag}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          isPicked ? 'bg-black text-white' : 'bg-white/10 text-zinc-300'
                        }`}
                      >
                        {plan.charge}
                      </span>
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        isPicked ? 'text-zinc-700' : 'text-zinc-400'
                      }`}
                    >
                      {plan.summary}
                    </p>

                    <ul className="space-y-1.5 pt-1">
                      {plan.deliverables.map((feat) => (
                        <li key={feat} className="flex items-start space-x-2 text-xs font-medium">
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              isPicked ? 'text-black' : 'text-emerald-400'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-4 pt-3 border-t text-xs font-bold flex items-center justify-between ${
                      isPicked ? 'border-zinc-200 text-black' : 'border-white/10 text-zinc-300'
                    }`}
                  >
                    <span>{isPicked ? 'Selected Sprint' : 'Select Sprint'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 03 · GOOGLE MAP SEO & BUSINESS PROFILE MANAGEMENT (OPEN BY DEFAULT) */}
        <div
          id="service-google-map-seo"
          className="reveal-section rounded-2xl bg-[#101624] border border-amber-400/35 p-5 sm:p-7 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-amber-300">
                    03 · GOOGLE MAP SEO
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-zinc-950 font-black text-[10px]">
                    Rank It Included
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  Google Map SEO &amp; Business Profile Management
                </h3>
              </div>
            </div>

            <div className="px-4 py-2 rounded-xl bg-amber-400 text-zinc-950 font-black text-sm">
              One-Time Cost: 1,000
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-1.5">
              <div className="font-bold text-white">Profile Optimization</div>
              <p className="text-zinc-400">
                Accurate business categories, service descriptions, and location consistency signals.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-1.5">
              <div className="font-bold text-amber-300">&ldquo;Rank It&rdquo; Map Placement</div>
              <p className="text-zinc-400">
                Local search visibility setup helping customers nearby call or message you first.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-1.5">
              <div className="font-bold text-emerald-400">Flat 1,000 Setup</div>
              <p className="text-zinc-400">
                Clean one-time setup charge for getting Google Maps ranking configured cleanly.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {quickWaUrl && (
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleWhatsAppLog('Requested Google Map SEO (1,000 One-Time)')}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center space-x-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Order Rank It on WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                if (!selectedServices.includes('Google Map SEO & Business Profile Management')) {
                  toggleService('Google Map SEO & Business Profile Management');
                }
                openEmailInquiry();
              }}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs cursor-pointer"
            >
              Inquire via Email
            </button>
          </div>
        </div>

        {/* 04 · EMAIL, WHATSAPP & CUSTOM TOOL AUTOMATION (OPEN BY DEFAULT) */}
        <div
          id="service-automation"
          className="reveal-section rounded-2xl bg-[#101624] border border-white/12 p-5 sm:p-7 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center shrink-0">
                <Workflow className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <div className="text-[11px] font-mono text-violet-300">
                  04 · EMAIL, WHATSAPP &amp; WORKFLOW AUTOMATION
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Automated Communication, Direct Email Routing &amp; Custom Tools
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Choose individual automation modules with clear baseline pricing ranges below.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AUTOMATION_PRICING_BLOCKS.map((block) => (
              <div
                key={block.id}
                className="p-5 rounded-xl bg-[#0B101B] border border-white/12 hover:border-violet-400/45 transition-all duration-300 hover:-translate-y-0.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      {block.badge}
                    </span>
                    <h4 className="text-base font-black text-white">{block.title}</h4>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-white text-black font-mono font-extrabold text-xs shrink-0">
                    {block.priceRange}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{block.summary}</p>
                <ul className="space-y-1.5 pt-1">
                  {block.features.map((f) => (
                    <li key={f} className="flex items-start space-x-2 text-xs text-zinc-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Inline Requirement Selection Bar */}
          <div className="rounded-xl bg-[#0B101B] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">
                Tag Your Requirements (Syncs automatically with WhatsApp &amp; Email):
              </span>
              {selectedPlan && (
                <span className="text-[11px] font-mono text-emerald-400">
                  Selected Plan: {selectedPlan.toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {REQUIREMENT_CHIPS.map((req) => {
                const active = selectedRequirements.includes(req);
                return (
                  <button
                    key={req}
                    type="button"
                    onClick={() => toggleRequirement(req)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-emerald-500 text-zinc-950 font-bold'
                        : 'bg-[#101624] text-zinc-300 border border-white/10 hover:text-white'
                    }`}
                  >
                    {active ? `✓ ${req}` : `+ ${req}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW OUR AUTOMATION SYSTEMS WORK */}
      <section
        id="automation-architecture"
        className="border-y border-white/8 bg-[#0D121F] py-12 sm:py-16"
      >
        <div className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
              How Our Automation Systems Work
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Gmail, Direct Email Routing &amp; Any Business Tool Connected
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              A closer look at how inquiries flow automatically across Gmail, WhatsApp, Google Sheets, and your internal operations tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {AUTOMATION_ARCHITECTURE_PILLARS.map((pillar) => {
              const selected = archTabId === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setArchTabId(pillar.id)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-white text-black border-white shadow-lg'
                      : 'bg-[#101624] text-zinc-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div
                    className={`text-[10px] font-mono font-bold ${
                      selected ? 'text-zinc-600' : 'text-emerald-400'
                    }`}
                  >
                    {pillar.label}
                  </div>
                  <div className="text-sm font-black mt-1">{pillar.title}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 sm:p-8 space-y-5 animate-fade-up">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">{activeArch.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                  {activeArch.summary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {activeArch.steps.map((step, index) => (
                <div
                  key={step}
                  className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-2"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-300 font-mono font-bold text-xs">
                    {index + 1}
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONTINUOUS NON-STOPPING REVIEWS + MEANINGFUL 2-3 LINE FEEDBACK */}
      <section id="reviews" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="reveal-section flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Client Stories &amp; Reviews
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Real Feedback From Businesses We Work With
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3.5 py-2 rounded-xl bg-[#101624] border border-white/12">
              <span className="text-zinc-400">Rating: </span>
              <span className="font-black text-white">{reviewAnalytics.averageRating}/5</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#101624] border border-white/12">
              <span className="text-zinc-400">Recommend Rate: </span>
              <span className="font-black text-emerald-400">
                {reviewAnalytics.recommendPercentage}%
              </span>
            </div>
          </div>
        </div>

        {/* Continuous Marquee Reviews — never pauses on click or hover */}
        <div className="overflow-hidden -mx-4 px-4 select-none">
          <div className="animate-marquee-reviews gap-4">
            {[...reviews, ...reviews].map((rev, idx) => (
              <article
                key={`${rev.id}-${idx}`}
                className="w-80 shrink-0 rounded-2xl bg-[#101624] border border-white/10 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-0.5 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500">{rev.serviceTag}</span>
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed line-clamp-3">
                  &ldquo;{rev.message}&rdquo;
                </p>
                <div className="text-xs font-bold text-white">
                  {rev.name}{' '}
                  <span className="font-normal text-zinc-500">· {rev.role}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Genuine 2-3 Line Feedback Form with Permanent Name & AI/Quality Check */}
        <form
          onSubmit={handleFeedbackSubmit}
          className="reveal-section rounded-2xl bg-[#101624] border border-white/14 p-6 space-y-4 shadow-xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                Give feedback, and you&apos;ll receive a 1–2% offer.
              </h3>
              <p className="text-xs text-zinc-400">
                Enter your name and share 2–3 meaningful lines about your requirements or experience to submit and claim your 1–2% offer.
              </p>
            </div>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setFbRating(num)}
                  aria-label={`Rate ${num} stars`}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      num <= fbRating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-zinc-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={fbName}
              onChange={(e) => setFbName(e.target.value)}
              placeholder="Your Full Name (Required) *"
              className="px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-emerald-400"
            />
            <input
              type="text"
              value={fbRole}
              onChange={(e) => setFbRole(e.target.value)}
              placeholder="Business / Role (optional)"
              className="px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
            <input
              type="email"
              value={fbEmail}
              onChange={(e) => setFbEmail(e.target.value)}
              placeholder="Email (optional, for credit note)"
              className="px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
          </div>

          <div className="space-y-1.5">
            <textarea
              rows={3}
              required
              value={fbMessage}
              onChange={(e) => setFbMessage(e.target.value)}
              placeholder="Write 2–3 genuine sentences describing your experience or what your business needs (minimum 18 words required to claim the 1–2% offer)..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
            />
            <div className="flex items-center justify-between text-[11px]">
              <span
                className={
                  feedbackCheck.ok ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
                }
              >
                {feedbackCheck.ok
                  ? '✓ Meaningful feedback verified — eligible to submit & claim 1–2% offer.'
                  : `Progress: ${liveWordCount}/18 meaningful words (2–3 clear lines required to claim offer)`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={fbRecommend}
                onChange={(e) => setFbRecommend(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>I would recommend {brandName}</span>
            </label>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs cursor-pointer transition-transform hover:scale-[1.02]"
            >
              Verify &amp; Submit Feedback
            </button>
          </div>

          {fbError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{fbError}</span>
            </div>
          )}

          {fbSubmitted && (
            <p className="text-xs text-emerald-300 inline-flex items-center space-x-1.5 animate-feedback-rise">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Thank you! Genuine feedback verified, added to live reviews, and your 2% offer credit is saved automatically.
              </span>
            </p>
          )}
        </form>
      </section>

      {/* SECTION 5: DIRECT WHATSAPP & INSTANT EMAIL CONTACT */}
      <section id="contact" className="border-t border-white/8 bg-[#0D121F] py-12 sm:py-16">
        <div className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
              Start a Conversation
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Message Us on WhatsApp or Email
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Every WhatsApp tap or Email submission opens your preferred app cleanly and automatically logs your inquiry to our team dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* WHATSAPP ONLY CARD — Routes straight to WhatsApp Desktop/App + Logs Admin */}
            <div className="lg:col-span-5 rounded-2xl bg-[#101624] border border-emerald-500/35 p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Send via WhatsApp</h3>
                  <p className="text-xs text-emerald-400">
                    Opens directly in WhatsApp App &amp; saves automatically to CRM
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={waName}
                onChange={(e) => setWaName(e.target.value)}
                placeholder="Your Name (optional — unknown if blank)"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
              />

              <textarea
                rows={3}
                value={waNote}
                onChange={(e) => setWaNote(e.target.value)}
                placeholder="Quick note for WhatsApp (optional)..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
              />

              {quickWaUrl && (
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleWhatsAppLog()}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp Now</span>
                </a>
              )}

              {waStatus && (
                <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-3">
                  {waStatus}
                </p>
              )}
            </div>

            {/* INSTANT EMAIL & AUTO-REPLY CARD */}
            <form
              onSubmit={handleDirectEmail}
              className="lg:col-span-7 rounded-2xl bg-[#101624] border border-white/14 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">
                      Instant Email Inquiry &amp; Auto-Reply
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Team Inbox: <span className="font-mono text-zinc-200">{departmentEmail}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    hasLiveWebhook
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {hasLiveWebhook ? 'Live Auto-Reply Active' : 'CRM Queue Active'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={emailName}
                  onChange={(e) => setEmailName(e.target.value)}
                  placeholder="Name (optional — unknown if blank)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                />
                <input
                  type="email"
                  value={emailAddr}
                  onChange={(e) => setEmailAddr(e.target.value)}
                  placeholder="Your Email (for instant auto-reply)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                />
              </div>

              <textarea
                rows={3}
                value={emailNote}
                onChange={(e) => setEmailNote(e.target.value)}
                placeholder="Ask about pricing, websites, SEO, complaints, or custom tool automation..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white resize-none"
              />

              <label className="inline-flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailComplaint}
                  onChange={(e) => setEmailComplaint(e.target.checked)}
                  className="accent-amber-400"
                />
                <span>Flag as Customer Support / Complaint issue</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="submit"
                  className="py-3 px-4 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs inline-flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send &amp; Trigger Auto-Reply</span>
                </button>

                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    void submitInquiry({
                      name: emailName.trim() || undefined,
                      email: emailAddr.trim() || undefined,
                      channel: emailComplaint ? 'Support Complaint' : 'Website Email',
                      isComplaint: emailComplaint,
                      notes: emailNote.trim() || 'Gmail compose launched',
                    })
                  }
                  className="py-3 px-4 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 font-bold text-xs inline-flex items-center justify-center space-x-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Open Gmail Compose</span>
                </a>
              </div>

              <a
                href={mailtoUrl}
                className="block text-center text-[11px] text-zinc-400 hover:text-white underline"
              >
                Open Phone / Desktop Default Mail App
              </a>

              {emailStatus && (
                <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-3">
                  {emailStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* BOTTOM SPONSORED AD SLOT + SINGLE 1-MINUTE POP-UP */}
      <PredatorAdSlot placement="bottom" />
      <AdFollowUpPopup />
    </div>
  );
};
