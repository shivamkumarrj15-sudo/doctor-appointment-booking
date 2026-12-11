import { useEffect, useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Globe,
  HelpCircle,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  RefreshCw,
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
  CLIENT_FAQS,
  CORE_SERVICES,
  DELIVERY_PROCESS_STEPS,
  PERFORMANCE_PLANS,
  REQUIREMENT_CHIPS,
  SAMPLE_CASE_STUDIES,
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
import { AdFollowUpPopup, GrowthPulseAdSlot, WebsiteGuideSection } from './GrowthPulseAdSlot';

export const MainWebsite: FC = () => {
  const {
    brandName,
    departmentEmail,
    departmentWhatsApp,
    selectedServices,
    toggleService,
    selectedRequirements,
    toggleRequirement,
    selectedPlan,
    setSelectedPlan,
    openEmailInquiry,
    reviews,
    reviewAnalytics,
    unsyncedDrafts,
    retryUnsyncedDraft,
    discardUnsyncedDraft,
    submitFeedback,
    submitInquiry,
  } = usePublic();

  const [archTabId, setArchTabId] = useState<string>(AUTOMATION_ARCHITECTURE_PILLARS[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // WhatsApp-only card state
  const [waName, setWaName] = useState('');
  const [waPhone, setWaPhone] = useState('');
  const [waNote, setWaNote] = useState('');
  const lastAutoWaNoteRef = useRef('');
  const [waStatus, setWaStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [waBusy, setWaBusy] = useState(false);

  // Email-only inquiry state
  const [emailName, setEmailName] = useState('');
  const [emailPhone, setEmailPhone] = useState('');
  const [emailNote, setEmailNote] = useState('');
  const [emailGeneralInquiry, setEmailGeneralInquiry] = useState(true);
  const [emailComplaint, setEmailComplaint] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // Feedback form state (Strict Permanent Name + 2-3 Meaningful Lines Validation)
  const [fbName, setFbName] = useState('');
  const [fbRole, setFbRole] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbRecommend, setFbRecommend] = useState(true);
  const [fbMessage, setFbMessage] = useState('');
  const [fbError, setFbError] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState(false);

  // Smooth scroll-reveal observer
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
      { threshold: 0.06 }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const activeArch =
    AUTOMATION_ARCHITECTURE_PILLARS.find((p) => p.id === archTabId) ||
    AUTOMATION_ARCHITECTURE_PILLARS[0];

  const selectedPlanObj = selectedPlan
    ? [...SERVICE_PLANS, ...PERFORMANCE_PLANS].find((p) => p.id === selectedPlan) || null
    : null;

  const handlePlanSelect = (planId: PlanTierId, parentServiceTitle: string) => {
    const next = selectedPlan === planId ? null : planId;
    setSelectedPlan(next);
    if (next && !selectedServices.includes(parentServiceTitle)) {
      toggleService(parentServiceTitle);
    }
    if (next) {
      setEmailGeneralInquiry(false);
      const planInfo = [...SERVICE_PLANS, ...PERFORMANCE_PLANS].find((p) => p.id === next);
      if (planInfo && (!waNote.trim() || waNote === lastAutoWaNoteRef.current)) {
        const draft = `Hi ${brandName} Team, I selected the ${planInfo.name} Plan (${planInfo.charge}) — ${planInfo.tag}. Please share my free Demo Website & next steps.`;
        lastAutoWaNoteRef.current = draft;
        setWaNote(draft);
      }
    } else if (waNote === lastAutoWaNoteRef.current) {
      lastAutoWaNoteRef.current = '';
      setWaNote('');
    }
  };

  const quickWaUrl = buildWhatsAppUrl(departmentWhatsApp, {
    brandName,
    name: waName.trim() || undefined,
    services: selectedServices,
    plan: selectedPlanObj
      ? `${selectedPlanObj.name} (${selectedPlanObj.charge})`
      : selectedPlan
      ? selectedPlan.toUpperCase()
      : null,
    requirements: selectedRequirements,
    notes: waNote.trim(),
    source: 'GrowthPulse Website WhatsApp Direct',
  });

  const renderSelectedPlanBar = (waCtaLabel: string) => {
    if (!selectedPlanObj) return null;
    return (
      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-up">
        <div className="space-y-0.5">
          <div className="text-xs font-black text-emerald-300">
            ✓ {selectedPlanObj.name} Plan ({selectedPlanObj.charge}) Selected — Message Ready
          </div>
          <p className="text-[11px] text-zinc-300">
            We auto-prepared your WhatsApp &amp; Email message safely below (nothing opens until you click Send).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="#contact"
            className="px-3.5 py-2 rounded-lg bg-white text-black font-black text-xs inline-flex items-center space-x-1.5 hover:bg-zinc-200 transition-colors"
          >
            <span>Preview &amp; Edit Below</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          {quickWaUrl && (
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void handleWhatsAppLog()}
              className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center space-x-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{waCtaLabel}</span>
            </a>
          )}
        </div>
      </div>
    );
  };

  const handleWhatsAppLog = async (sourceNote?: string) => {
    if (waBusy) return;
    setWaBusy(true);
    setWaStatus(null);
    const res = await submitInquiry({
      name: waName.trim() || undefined,
      phone: waPhone.trim() || undefined,
      channel: 'WEBSITE_WHATSAPP',
      privacyConsentAccepted: true,
      honeypot,
      notes:
        sourceNote ||
        waNote.trim() ||
        `Direct WhatsApp Inquiry | Plan: ${
          selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected'
        } | Services: ${selectedServices.join(', ') || 'General'}`,
    });
    setWaBusy(false);

    if (res.ok) {
      setWaStatus({
        ok: true,
        msg: 'Opening WhatsApp now — our team has received your inquiry!',
      });
    } else {
      setWaStatus({
        ok: true,
        msg: 'WhatsApp is opening — message our team directly right there!',
      });
    }
  };

  const activeEmailTopics = [
    ...(emailGeneralInquiry && selectedServices.length === 0 ? ['General Inquiry'] : []),
    ...selectedServices,
    ...(emailComplaint ? ['Support / Complaint'] : []),
  ];
  const emailTopicsLabel = activeEmailTopics.join(', ');
  const emailSubject = `[${brandName}] ${emailTopicsLabel || 'Inquiry'} — ${emailName.trim() || 'Website Visitor'}`;
  const emailBodyText = [
    `Hello ${brandName} Team,`,
    '',
    `Topic / Service: ${emailTopicsLabel || 'General Inquiry'}`,
    selectedPlan ? `Selected Plan: ${selectedPlan.toUpperCase()}` : '',
    selectedRequirements.length ? `Selected Packages / Tags: ${selectedRequirements.join(', ')}` : '',
    emailName.trim() ? `Name: ${emailName.trim()}` : '',
    emailPhone.trim() ? `Phone: ${emailPhone.trim()}` : '',
    emailNote.trim() ? `Note: ${emailNote.trim()}` : 'Please share Demo Website preview, pricing & next steps.',
  ]
    .filter(Boolean)
    .join('\n');

  const gmailUrl = buildGmailComposeUrl(departmentEmail, emailSubject, emailBodyText);
  const mailtoUrl = buildMailtoUrl(departmentEmail, emailSubject, emailBodyText);

  const launchContactEmail = async (mode: 'gmail' | 'mailto') => {
    if (emailBusy) return;
    setEmailStatus(null);

    if (activeEmailTopics.length === 0) {
      setEmailStatus({
        ok: false,
        msg: 'Please select an option above (e.g., General Inquiry, Website Development, or Support) before sending — writing a message is optional.',
      });
      return;
    }

    if (mode === 'mailto') {
      window.location.href = mailtoUrl;
    } else {
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    }

    setEmailBusy(true);
    const res = await submitInquiry({
      name: emailName.trim() || undefined,
      phone: emailPhone.trim() || undefined,
      channel: 'WEBSITE_EMAIL',
      isComplaint: emailComplaint,
      privacyConsentAccepted: true,
      honeypot,
      notes:
        emailNote.trim() ||
        `${emailTopicsLabel}${selectedPlan ? ` | Plan: ${selectedPlan.toUpperCase()}` : ''}${
          selectedRequirements.length ? ` | Packages: ${selectedRequirements.join(', ')}` : ''
        }`,
    });
    setEmailBusy(false);

    if (res.ok) {
      setEmailStatus({
        ok: true,
        msg:
          mode === 'mailto'
            ? 'Your Mail app is opening with your inquiry ready — just click Send!'
            : 'Gmail is opening with your inquiry ready — just click Send!',
      });
      setEmailNote('');
    } else {
      setEmailStatus({
        ok: true,
        msg: 'Your email compose window is opening now!',
      });
    }
  };

  const handleDirectEmail = async (e: FormEvent) => {
    e.preventDefault();
    const isMobile =
      typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    await launchContactEmail(isMobile ? 'mailto' : 'gmail');
  };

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
              <span>GrowthPulse Digital Systems · Engineering, Ads &amp; Automation</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
              Websites, Performance Ads &amp; Automated Lead Systems Built to Scale.
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
              Clear deliverables, fixed timelines, and direct WhatsApp + Gmail lead automation designed so growing businesses never lose track of an inquiry.
            </p>

            {/* Quick Category Jump Links */}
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
              {quickWaUrl && (
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleWhatsAppLog('Hero Direct WhatsApp button')}
                  className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs sm:text-sm inline-flex items-center space-x-2 transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}

              <a
                href="#services"
                className="px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs sm:text-sm inline-flex items-center space-x-2 transition-transform hover:scale-[1.02]"
              >
                <span>View Services &amp; Plans</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Delivery Credentials Overview */}
          <div className="lg:col-span-5 animate-fade-up">
            <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                    GrowthPulse Standard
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
                    <div className="font-bold text-white">Clear Deliverables &amp; Timelines</div>
                    <p className="text-zinc-400 mt-0.5">
                      Every tier clearly states target audience, build duration, revision count, and domain/hosting ownership.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex items-start space-x-3">
                  <Sparkles className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Search &amp; AI Discovery Ready</div>
                    <p className="text-zinc-400 mt-0.5">
                      Structured metadata and clean Schema.org markup built for Google Search rankings and AI search engines.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex items-start space-x-3">
                  <ShieldCheck className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-white">100% Client Ownership &amp; Tracking</div>
                    <p className="text-zinc-400 mt-0.5">
                      Full domain &amp; codebase ownership with automated WhatsApp/email logging until every inquiry is resolved.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FRONT SPONSORED AD SLOT */}
      <GrowthPulseAdSlot placement="front" />

      {/* SECTION 2: ABOUT COMPANY & CREDIBILITY BAR */}
      <section id="about" className="border-b border-white/8 bg-[#0C111D] py-10 sm:py-12">
        <div className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              <Briefcase className="w-3.5 h-3.5" />
              <span>About GrowthPulse Digital Systems</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Dedicated Web Engineering, Growth Marketing &amp; Automation Team
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              We partner with local service businesses, clinics, D2C storefronts, and B2B founders to replace slow websites and manual lead tracking with fast production code, rank-ready local maps, and reliable WhatsApp + Gmail follow-up systems.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-xl bg-[#101624] border border-white/10">
              <div className="text-lg sm:text-xl font-black text-white">4-Stage</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Structured Delivery</div>
            </div>
            <div className="p-4 rounded-xl bg-[#101624] border border-white/10">
              <div className="text-lg sm:text-xl font-black text-emerald-400">100%</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Client Domain Ownership</div>
            </div>
            <div className="p-4 rounded-xl bg-[#101624] border border-white/10">
              <div className="text-lg sm:text-xl font-black text-sky-400">Direct</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">WhatsApp &amp; Gmail Flow</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ALL 4 SERVICES & DETAILED PLANS OPEN BY DEFAULT */}
      <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <div className="reveal-section flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Complete Service Catalog
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
              Services, Scope &amp; Clear Package Comparison
            </h2>
          </div>
          <p className="text-xs text-zinc-400 max-w-sm">
            Compare timelines, revisions, hosting ownership, and deliverables upfront. Click any plan to attach it to your inquiry.
          </p>
        </div>

        {/* 01 · WEBSITE DEVELOPMENT */}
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
                  Website Development — Basic (₹8,999), Standard (₹13,999) &amp; Advanced (₹22,999)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  All plans include Simple SEO + Custom Domain setup. Tap any plan card to attach it automatically.
                </p>
              </div>
            </div>

            <span className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-extrabold text-xs">
              ✓ Free Demo Website Provided First on All 3 Plans
            </span>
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
                        className={`text-[10px] font-mono px-2 py-0.5 rounded shrink-0 ${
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

                    {/* Structured Buyer Clarity Matrix */}
                    <div
                      className={`p-3 rounded-lg border text-[11px] space-y-1.5 ${
                        isPicked
                          ? 'bg-zinc-100 border-zinc-300 text-zinc-800'
                          : 'bg-[#101624] border-white/8 text-zinc-300'
                      }`}
                    >
                      <div>
                        <strong>Best For:</strong> {plan.bestFor}
                      </div>
                      <div>
                        <strong>Timeline:</strong> {plan.deliveryDays}
                      </div>
                      <div>
                        <strong>Revisions:</strong> {plan.revisions}
                      </div>
                      <div>
                        <strong>Domain/Hosting:</strong> {plan.hostingDomain}
                      </div>
                      <div>
                        <strong>Billing:</strong> {plan.billingType}
                      </div>
                    </div>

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

          {selectedPlanObj &&
            SERVICE_PLANS.some((p) => p.id === selectedPlanObj.id) &&
            renderSelectedPlanBar(`Open WhatsApp With ${selectedPlanObj.name} ↗`)}
        </div>

        {/* 02 · PERFORMANCE MARKETING */}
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
                <div className="text-[11px] font-mono text-emerald-400">
                  02 · PERFORMANCE MARKETING
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Meta &amp; Google Ads — 10-Day, 20-Day &amp; 1-Month Sprints
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Targeted lead generation sprints tracked directly to WhatsApp &amp; Email inquiries. No long-term lock-in.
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
                        className={`text-[10px] font-mono px-2 py-0.5 rounded shrink-0 ${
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

                    <div
                      className={`p-3 rounded-lg border text-[11px] space-y-1.5 ${
                        isPicked
                          ? 'bg-zinc-100 border-zinc-300 text-zinc-800'
                          : 'bg-[#101624] border-white/8 text-zinc-300'
                      }`}
                    >
                      <div>
                        <strong>Best For:</strong> {plan.bestFor}
                      </div>
                      <div>
                        <strong>Cycle:</strong> {plan.deliveryDays}
                      </div>
                      <div>
                        <strong>Optimization:</strong> {plan.revisions}
                      </div>
                      <div>
                        <strong>Tracking:</strong> {plan.hostingDomain}
                      </div>
                      <div>
                        <strong>Billing:</strong> {plan.billingType}
                      </div>
                    </div>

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

        {/* 03 · GOOGLE MAP SEO & BUSINESS PROFILE MANAGEMENT */}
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
                    Rank It · 3–5 Days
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
              <div className="font-bold text-white">Who It Is For</div>
              <p className="text-zinc-400">
                Local shops, offices &amp; clinics wanting higher Google Map visibility in 3–5 days.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-1.5">
              <div className="font-bold text-amber-300">&ldquo;Rank It&rdquo; Map Placement</div>
              <p className="text-zinc-400">
                Business Profile setup, category alignment, geo-keyword tuning &amp; 1 revision pass.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-1.5">
              <div className="font-bold text-emerald-400">100% One-Time Billing</div>
              <p className="text-zinc-400">
                Flat 1,000 setup fee with zero recurring subscription lock-in.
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

        {/* 04 · EMAIL, WHATSAPP & WORKFLOW AUTOMATION */}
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
                  One-time automation build fees with timeline and deliverables stated clearly on every module.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AUTOMATION_PRICING_BLOCKS.map((block) => {
              const packageTag = `${block.title} (${block.priceRange})`;
              const picked = selectedRequirements.includes(packageTag);
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => {
                    toggleRequirement(packageTag);
                    if (!selectedServices.includes('Email & WhatsApp Automation')) {
                      toggleService('Email & WhatsApp Automation');
                      setEmailGeneralInquiry(false);
                    }
                  }}
                  className={`text-left p-5 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 space-y-2.5 cursor-pointer flex flex-col justify-between ${
                    picked
                      ? 'bg-white text-black border-white shadow-2xl'
                      : 'bg-[#0B101B] text-white border-white/12 hover:border-violet-400/45'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            picked ? 'text-zinc-700' : 'text-emerald-400'
                          }`}
                        >
                          {block.badge}
                        </span>
                        <h4 className="text-base font-black">{block.title}</h4>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-lg font-mono font-extrabold text-xs shrink-0 ${
                          picked ? 'bg-black text-white' : 'bg-white text-black'
                        }`}
                      >
                        {block.priceRange}
                      </span>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        picked ? 'text-zinc-700' : 'text-zinc-400'
                      }`}
                    >
                      {block.summary}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {block.features.map((f) => (
                        <li
                          key={f}
                          className={`flex items-start space-x-2 text-xs ${
                            picked ? 'text-zinc-800' : 'text-zinc-300'
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              picked ? 'text-black' : 'text-emerald-400'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-3 pt-2.5 border-t text-xs font-bold flex items-center justify-between ${
                      picked ? 'border-zinc-200 text-black' : 'border-white/10 text-violet-300'
                    }`}
                  >
                    <span>{picked ? '✓ Selected for Inquiry' : 'Tap to Select Package'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPlanObj &&
            PERFORMANCE_PLANS.some((p) => p.id === selectedPlanObj.id) &&
            renderSelectedPlanBar(`Open WhatsApp With ${selectedPlanObj.name} ↗`)}

          {/* Requirement Selection Bar */}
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

      {/* SECTION 4: HOW WE WORK (4-STEP DELIVERY) & AUTOMATION ARCHITECTURE */}
      <section
        id="process"
        className="border-y border-white/8 bg-[#0D121F] py-12 sm:py-16"
      >
        <div className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
              How We Work
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              From First Requirement to Live Production Launch
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DELIVERY_PROCESS_STEPS.map((st) => (
              <div
                key={st.step}
                className="p-5 rounded-2xl bg-[#101624] border border-white/10 space-y-2.5"
              >
                <span className="inline-block font-mono text-xs font-black px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300">
                  Step {st.step}
                </span>
                <h3 className="text-sm font-black text-white">{st.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{st.detail}</p>
              </div>
            ))}
          </div>

          {/* Interactive Technical Automation Pillars */}
          <div id="automation-architecture" className="space-y-5 pt-4 border-t border-white/8">
            <h3 className="text-lg sm:text-xl font-black text-white">
              How Gmail, Direct Email Routing &amp; Any Business Tool Connect
            </h3>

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

            <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5 text-sky-400" />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-black text-white">{activeArch.title}</h4>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                    {activeArch.summary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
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
        </div>
      </section>

      {/* SECTION 5: SELECTED WORK & CASE IMPLEMENTATIONS */}
      <section id="work" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        <div className="reveal-section space-y-2 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 inline-flex items-center space-x-1.5">
            <Award className="w-3.5 h-3.5" />
            <span>Implementation Architectures &amp; Outcomes</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            How Businesses Deploy GrowthPulse Systems
          </h2>
        </div>

        <div className="reveal-section grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_CASE_STUDIES.map((cs) => (
            <article
              key={cs.clientType}
              className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-500/12 border border-emerald-400/25 text-[10px] font-bold text-emerald-300">
                  {cs.tag}
                </span>
                <h3 className="text-base font-black text-white">{cs.clientType}</h3>
                <div className="text-xs text-zinc-400">
                  <strong className="text-zinc-200">Challenge:</strong> {cs.challenge}
                </div>
                <div className="text-xs text-zinc-400">
                  <strong className="text-zinc-200">Built:</strong> {cs.solutionDelivered}
                </div>
              </div>

              <div className="pt-3 border-t border-white/8 text-xs font-semibold text-emerald-300">
                Outcome: {cs.outcome}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 6: CLIENT REVIEWS & NEUTRAL HONEST FEEDBACK FORM */}
      <section id="reviews" className="border-t border-white/8 bg-[#0C111D] py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="reveal-section flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                Client Reviews &amp; Honest Feedback
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Verified Client Experiences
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

          {/* Continuous Marquee Reviews — never stops on click or hover */}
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

          {/* Neutral Unbiased 2-3 Line Feedback Form */}
          <form
            onSubmit={handleFeedbackSubmit}
            className="reveal-section rounded-2xl bg-[#101624] border border-white/14 p-6 space-y-4 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Share Honest Feedback — Receive a 1–2% Loyalty Credit
                </h3>
                <p className="text-xs text-zinc-400">
                  Positive or constructive feedback counts equally regardless of rating. Enter your full name and 2–3 genuine lines so our team can improve quality and apply your credit.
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            </div>

            <div className="space-y-1.5">
              <textarea
                rows={3}
                required
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                placeholder="Write 2–3 genuine sentences sharing what worked well or what we can improve (minimum 18 words required)..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
              />
              <div className="text-[11px]">
                <span
                  className={
                    feedbackCheck.ok ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
                  }
                >
                  {feedbackCheck.ok
                    ? '✓ Meaningful feedback verified — eligible to submit & receive the 1–2% credit.'
                    : `Progress: ${liveWordCount}/18 meaningful words (2–3 clear lines required)`}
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
                  Thank you! Your review is live and your 2% loyalty credit is saved automatically.
                </span>
              </p>
            )}
          </form>
        </div>
      </section>

      {/* SECTION 7: FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="border-t border-white/8 bg-[#090D16] py-12 sm:py-16">
        <div className="reveal-section max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-widest text-sky-400">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Frequently Asked Questions</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Timelines, Ownership &amp; Support Details
            </h2>
          </div>

          <div className="space-y-3">
            {CLIENT_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl bg-[#101624] border border-white/12 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold text-white cursor-pointer hover:bg-white/[0.02]"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: DIRECT WHATSAPP & INSTANT EMAIL CONTACT */}
      <section id="contact" className="border-t border-white/8 bg-[#0D121F] py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
              Start a Conversation
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Message Us on WhatsApp or Email
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Every WhatsApp tap or Email message opens your preferred app cleanly so you can reach us in one click.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* WHATSAPP ONLY CARD */}
            <div className="lg:col-span-5 rounded-2xl bg-[#101624] border border-emerald-500/35 p-6 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Send via WhatsApp</h3>
                  <p className="text-xs text-emerald-400">
                    Opens WhatsApp directly to message us
                  </p>
                </div>
              </div>

              {selectedPlanObj && (
                <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] text-emerald-300 font-semibold flex items-center justify-between gap-2">
                  <span>
                    ✓ Auto-Prepared: <strong>{selectedPlanObj.name} Plan</strong> ({selectedPlanObj.charge})
                  </span>
                  <span className="text-[10px] text-emerald-200/80">Edit or tap Send</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={waName}
                  onChange={(e) => setWaName(e.target.value)}
                  placeholder="Your Name (optional)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
                />
                <input
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="WhatsApp Number (optional)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <textarea
                rows={3}
                value={waNote}
                onChange={(e) => setWaNote(e.target.value)}
                placeholder="Quick note for WhatsApp..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
              />

              {quickWaUrl && (
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void handleWhatsAppLog()}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{waBusy ? 'Opening WhatsApp...' : 'Send via WhatsApp Now'}</span>
                </a>
              )}

              {waStatus && (
                <p
                  className={`text-xs rounded-lg p-3 border ${
                    waStatus.ok
                      ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
                      : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                  }`}
                >
                  {waStatus.msg}
                </p>
              )}
            </div>

            {/* INSTANT EASY EMAIL CARD */}
            <form
              onSubmit={handleDirectEmail}
              className="lg:col-span-7 rounded-2xl bg-[#101624] border border-white/14 p-6 space-y-4"
            >
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Quick Email Contact</h3>
                  <p className="text-xs text-zinc-400">
                    Tap what you need below (typing a note is optional) — we keep your inquiry ready to send cleanly.
                  </p>
                </div>
              </div>

              {(selectedPlan || selectedRequirements.length > 0) && (
                <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300 font-semibold">
                  Auto-selected:{' '}
                  {[
                    selectedPlan ? `${selectedPlan.toUpperCase()} Plan` : '',
                    ...selectedRequirements,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Choose Topic / Service (Default: General Inquiry)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEmailGeneralInquiry((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center space-x-1 cursor-pointer ${
                      emailGeneralInquiry && selectedServices.length === 0
                        ? 'bg-sky-400 text-zinc-950 font-bold'
                        : 'bg-[#0B101B] text-zinc-300 border border-white/12'
                    }`}
                  >
                    {emailGeneralInquiry && selectedServices.length === 0 && <Check className="w-3 h-3" />}
                    <span>General Inquiry</span>
                  </button>

                  {CORE_SERVICES.map((svc) => {
                    const picked = selectedServices.includes(svc.title);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => {
                          toggleService(svc.title);
                          setEmailGeneralInquiry(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center space-x-1 cursor-pointer ${
                          picked
                            ? 'bg-emerald-500 text-zinc-950 font-bold'
                            : 'bg-[#0B101B] text-zinc-300 border border-white/12'
                        }`}
                      >
                        {picked && <Check className="w-3 h-3" />}
                        <span>{svc.title}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setEmailComplaint((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center space-x-1 cursor-pointer ${
                      emailComplaint
                        ? 'bg-amber-400 text-zinc-950 font-bold'
                        : 'bg-[#0B101B] text-zinc-300 border border-white/12'
                    }`}
                  >
                    {emailComplaint && <Check className="w-3 h-3" />}
                    <span>Support / Complaint</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={emailName}
                  onChange={(e) => setEmailName(e.target.value)}
                  placeholder="Your Name (optional)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                />
                <input
                  type="tel"
                  value={emailPhone}
                  onChange={(e) => setEmailPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (optional)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white"
                />
              </div>

              <textarea
                rows={2}
                value={emailNote}
                onChange={(e) => setEmailNote(e.target.value)}
                placeholder="Any extra note (optional — you can click Send Email right away)"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B101B] border border-white/12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white resize-none"
              />

              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={emailBusy}
                  className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-60 text-black font-black text-xs sm:text-sm inline-flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{emailBusy ? 'Opening Email...' : 'Send Email'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void launchContactEmail('mailto')}
                  className="w-full text-center text-[11px] text-zinc-400 hover:text-white underline cursor-pointer"
                >
                  Gmail not opening? Click here to use Phone / Default Mail App
                </button>
              </div>

              {emailStatus && (
                <p
                  className={`text-xs rounded-lg p-3 border ${
                    emailStatus.ok
                      ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25'
                      : 'text-amber-200 bg-amber-500/15 border-amber-500/35'
                  }`}
                >
                  {emailStatus.msg}
                </p>
              )}
            </form>
          </div>

          {unsyncedDrafts.length > 0 && (
            <div className="rounded-2xl bg-[#19140E] border border-amber-500/40 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-black text-amber-300 inline-flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Pending Saved Messages ({unsyncedDrafts.length})</span>
                </span>
              </div>
              <div className="space-y-2">
                {unsyncedDrafts.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl bg-[#0B101B] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-white">
                        {d.name || 'Visitor'} ·{' '}
                        <span className="text-amber-300 font-mono">PENDING</span>
                      </div>
                      <div className="text-zinc-400 line-clamp-1">{d.notes}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await retryUnsyncedDraft(d.id);
                          if (r.ok) {
                            setEmailStatus({
                              ok: true,
                              msg: 'Message sent & confirmed cleanly!',
                            });
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Resend Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => discardUnsyncedDraft(d.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* INFORMATION & WEBSITE GUIDE VIDEO + BOTTOM SPONSORED AD SLOT + CUSTOM TIMER POP-UP */}
      <WebsiteGuideSection />
      <GrowthPulseAdSlot placement="bottom" />
      <AdFollowUpPopup />
    </div>
  );
};
