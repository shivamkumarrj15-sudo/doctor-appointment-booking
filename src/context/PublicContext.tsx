import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { FC, ReactNode } from 'react';
import {
  DEFAULT_ADMIN_CONFIG,
  SEED_ADS,
  SEED_REVIEWS,
} from '../config/siteData';
import type {
  AdminConfig,
  ClientReview,
  CrmLead,
  CrmTelemetry,
  EmailAutomationLog,
  ManagementActivityLog,
  PlanTierId,
  PublicSubdomainKey,
  SeoKeywordCounts,
  TeamNotificationItem,
  WebsiteAd,
} from '../types/platform';
import { computeReviewAnalytics } from '../utils/analytics';
import type { ReviewAnalytics } from '../utils/analytics';
import {
  dispatchBackendEvent,
  fetchSheetReviews,
  hasRemoteAutomationEndpoint,
} from '../utils/integrations';
import {
  analyzeSeoKeywords,
  INITIAL_SEO_KEYWORD_COUNTS,
  mergeKeywordCounts,
} from '../utils/seoAnalyzer';
import { BROADCAST_CHANNEL_NAME, STORAGE_KEYS } from '../utils/storageKeys';
import { validateFeedbackQuality } from '../utils/feedbackValidator';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function computeMissingFields(input: {
  assignedHandlerEmail?: string;
  clientRequirement?: string;
  solutionProvided?: string;
}): string[] {
  const missing: string[] = [];
  if (!input.assignedHandlerEmail?.trim()) missing.push('Handler Email');
  if (!input.clientRequirement?.trim()) missing.push('Client Requirement');
  if (!input.solutionProvided?.trim()) missing.push('Solution Provided');
  return missing;
}

export type InquiryModalMode = 'email' | 'whatsapp' | null;

interface SubmitInquiryInput {
  name?: string;
  email?: string;
  channel: CrmLead['channel'];
  isComplaint?: boolean;
  notes: string;
}

interface TeamCaseUpdateInput {
  id?: string;
  userName?: string;
  userEmail?: string;
  channel?: CrmLead['channel'];
  isComplaint?: boolean;
  assignedHandlerEmail: string;
  clientRequirement: string;
  solutionProvided: string;
  feedbackGiven?: string;
  resolved: boolean;
  saveAsPartial?: boolean;
}

interface PublicContextValue {
  subdomain: PublicSubdomainKey;
  brandName: string;
  primaryDomain: string;
  departmentEmail: string;
  departmentWhatsApp: string;
  contactTeamEmails: [string, string, string];
  customerSupportEmail: string;
  hasLiveWebhook: boolean;
  timeSpentSec: number;
  selectedServices: string[];
  toggleService: (title: string) => void;
  selectedRequirements: string[];
  toggleRequirement: (req: string) => void;
  activeServiceId: string | null;
  setActiveServiceId: (id: string | null) => void;
  selectedPlan: PlanTierId | null;
  setSelectedPlan: (plan: PlanTierId | null) => void;
  inquiryModalMode: InquiryModalMode;
  openEmailInquiry: () => void;
  openWhatsAppInquiry: () => void;
  closeInquiry: () => void;
  reviews: ClientReview[];
  reviewAnalytics: ReviewAnalytics;
  activeAds: WebsiteAd[];
  oneMinutePopupShown: boolean;
  markOneMinutePopupShown: () => void;
  teamNotifications: TeamNotificationItem[];
  updateTeamCase: (input: TeamCaseUpdateInput) => { ok: boolean; error?: string; missingFields?: string[] };
  submitFeedback: (input: {
    name: string;
    role?: string;
    email?: string;
    rating: number;
    recommend: boolean;
    serviceTag?: string;
    message: string;
  }) => Promise<{ ok: boolean; review?: ClientReview; error?: string }>;
  submitInquiry: (input: SubmitInquiryInput) => Promise<{
    leadId: string;
    mode: 'webhook' | 'local';
    autoReplyNote: string;
  }>;
  trackAdImpression: (adId: string) => void;
  trackAdClick: (adId: string) => void;
}

const PublicContext = createContext<PublicContextValue | undefined>(undefined);

export const PublicProvider: FC<{
  subdomain: PublicSubdomainKey;
  children: ReactNode;
}> = ({ subdomain, children }) => {
  const [config, setConfig] = useState<AdminConfig>(() =>
    readJson<AdminConfig>(STORAGE_KEYS.config, DEFAULT_ADMIN_CONFIG)
  );
  const [telemetry, setTelemetry] = useState<CrmTelemetry>(() =>
    readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, {
      totalVisitors: 142,
      uniqueSessions: 108,
      totalFeedbacks: SEED_REVIEWS.length,
      totalLeads: 0,
      autoRepliesSent: 0,
      totalTimeSpentSec: 12400,
      avgTimeSpentSec: 87,
      lastVisitorAt: new Date().toISOString(),
    })
  );
  const [reviews, setReviews] = useState<ClientReview[]>(() =>
    readJson<ClientReview[]>(STORAGE_KEYS.reviews, SEED_REVIEWS)
  );
  const [ads, setAds] = useState<WebsiteAd[]>(() =>
    readJson<WebsiteAd[]>(STORAGE_KEYS.ads, SEED_ADS)
  );
  const [teamNotifications, setTeamNotifications] = useState<TeamNotificationItem[]>(() =>
    readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, [])
  );
  const [oneMinutePopupShown, setOneMinutePopupShown] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.adPopupShown) === '1';
    } catch {
      return false;
    }
  });

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId | null>(null);
  const [inquiryModalMode, setInquiryModalMode] = useState<InquiryModalMode>(null);
  const [timeSpentSec, setTimeSpentSec] = useState<number>(0);

  const sessionStartRef = useRef<number>(Date.now());
  const lastFlushedSecRef = useRef<number>(0);

  const notifySync = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.postMessage({ type: 'sync' });
        bc.close();
      }
    } catch {
      // Ignore broadcast channel errors
    }
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    bc.onmessage = () => {
      setConfig(readJson<AdminConfig>(STORAGE_KEYS.config, DEFAULT_ADMIN_CONFIG));
      setReviews(readJson<ClientReview[]>(STORAGE_KEYS.reviews, SEED_REVIEWS));
      setAds(readJson<WebsiteAd[]>(STORAGE_KEYS.ads, SEED_ADS));
      setTeamNotifications(
        readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, [])
      );
    };
    return () => bc.close();
  }, []);

  // Track visit + accumulate time spent on site accurately
  useEffect(() => {
    try {
      const existingStart = Number(sessionStorage.getItem(STORAGE_KEYS.sessionStart) || 0);
      const startMs = existingStart > 0 ? existingStart : Date.now();
      sessionStartRef.current = startMs;
      sessionStorage.setItem(STORAGE_KEYS.sessionStart, String(startMs));

      const alreadyVisited = sessionStorage.getItem(STORAGE_KEYS.sessionVisit) === '1';
      if (!alreadyVisited) {
        sessionStorage.setItem(STORAGE_KEYS.sessionVisit, '1');
        const returning = localStorage.getItem(STORAGE_KEYS.knownVisitor) === '1';
        localStorage.setItem(STORAGE_KEYS.knownVisitor, '1');

        const current = readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, {
          totalVisitors: 142,
          uniqueSessions: 108,
          totalFeedbacks: reviews.length,
          totalLeads: 0,
          autoRepliesSent: 0,
          totalTimeSpentSec: 12400,
          avgTimeSpentSec: 87,
          lastVisitorAt: new Date().toISOString(),
        });

        const nextTotal = current.totalVisitors + 1;
        const next: CrmTelemetry = {
          ...current,
          totalVisitors: nextTotal,
          uniqueSessions: returning ? current.uniqueSessions : current.uniqueSessions + 1,
          avgTimeSpentSec: Math.round((current.totalTimeSpentSec || 0) / Math.max(1, nextTotal)),
          lastVisitorAt: new Date().toISOString(),
        };
        writeJson(STORAGE_KEYS.telemetry, next);
        setTelemetry(next);
        void dispatchBackendEvent(config, 'visit', { subdomain, returning });
        notifySync();
      }
    } catch {
      // Ignore sessionStorage errors
    }

    const flushTime = () => {
      const elapsed = Math.max(0, Math.round((Date.now() - sessionStartRef.current) / 1000));
      setTimeSpentSec(elapsed);
      const delta = Math.max(0, elapsed - lastFlushedSecRef.current);
      if (delta >= 5) {
        lastFlushedSecRef.current = elapsed;
        const cur = readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, {
          totalVisitors: 142,
          uniqueSessions: 108,
          totalFeedbacks: SEED_REVIEWS.length,
          totalLeads: 0,
          autoRepliesSent: 0,
          totalTimeSpentSec: 12400,
          avgTimeSpentSec: 87,
          lastVisitorAt: new Date().toISOString(),
        });
        const newSum = (cur.totalTimeSpentSec || 0) + delta;
        const avg = Math.round(newSum / Math.max(1, cur.totalVisitors || 1));
        const nextTel: CrmTelemetry = {
          ...cur,
          totalTimeSpentSec: newSum,
          avgTimeSpentSec: avg,
        };
        writeJson(STORAGE_KEYS.telemetry, nextTel);
        setTelemetry(nextTel);
      }
    };

    const timer = setInterval(flushTime, 10000);
    window.addEventListener('pagehide', flushTime);
    return () => {
      flushTime();
      clearInterval(timer);
      window.removeEventListener('pagehide', flushTime);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    void fetchSheetReviews(config).then((remote) => {
      if (!active || !remote?.reviews?.length) return;
      setReviews(remote.reviews);
      writeJson(STORAGE_KEYS.reviews, remote.reviews);
    });
    return () => {
      active = false;
    };
  }, [config]);

  const toggleService = useCallback((title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  }, []);

  const toggleRequirement = useCallback((req: string) => {
    setSelectedRequirements((prev) =>
      prev.includes(req) ? prev.filter((item) => item !== req) : [...prev, req]
    );
  }, []);

  const openEmailInquiry = useCallback(() => setInquiryModalMode('email'), []);
  const openWhatsAppInquiry = useCallback(() => setInquiryModalMode('whatsapp'), []);
  const closeInquiry = useCallback(() => setInquiryModalMode(null), []);

  const markOneMinutePopupShown = useCallback(() => {
    setOneMinutePopupShown(true);
    try {
      localStorage.setItem(STORAGE_KEYS.adPopupShown, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const submitFeedback = useCallback(
    async (input: {
      name: string;
      role?: string;
      email?: string;
      rating: number;
      recommend: boolean;
      serviceTag?: string;
      message: string;
    }) => {
      const check = validateFeedbackQuality(input.name || '', input.message || '');
      if (!check.ok) {
        return { ok: false, error: check.reason };
      }

      const id = `REV-${Math.floor(200 + Math.random() * 899)}`;
      const createdAt = new Date().toISOString();
      const safeName = input.name.trim();
      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - sessionStartRef.current) / 1000)
      );

      const res = await dispatchBackendEvent(config, 'feedback', {
        reviewId: id,
        name: safeName,
        role: input.role?.trim() || 'Client',
        email: input.email?.trim() || '',
        rating: input.rating,
        recommend: input.recommend,
        serviceTag: input.serviceTag || 'Digital Services',
        message: input.message.trim(),
        timeSpentOnSiteSec: elapsedSec,
        autoRewardPercent: 2,
      });

      const newReview: ClientReview = {
        id,
        name: safeName,
        role: input.role?.trim() || 'Client',
        rating: input.rating,
        recommend: input.recommend,
        serviceTag: input.serviceTag || 'Digital Services',
        message: input.message.trim(),
        timeSpentOnSiteSec: elapsedSec,
        autoRewardPercent: 2,
        rewardStatus: 'Auto-Credited 2%',
        verified: true,
        syncedToSheet: res.mode === 'webhook' && res.ok,
        createdAt,
      };

      const nextReviews = [newReview, ...reviews];
      setReviews(nextReviews);
      writeJson(STORAGE_KEYS.reviews, nextReviews);

      const seoAnalysis = analyzeSeoKeywords(input.message, [newReview.serviceTag]);
      const currentKeywords = readJson<SeoKeywordCounts>(
        STORAGE_KEYS.seoKeywordIndex,
        INITIAL_SEO_KEYWORD_COUNTS
      );
      writeJson(
        STORAGE_KEYS.seoKeywordIndex,
        mergeKeywordCounts(currentKeywords, seoAnalysis)
      );

      const curTelemetry = readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, telemetry);
      const nextTelemetry: CrmTelemetry = {
        ...curTelemetry,
        totalFeedbacks: nextReviews.length,
      };
      writeJson(STORAGE_KEYS.telemetry, nextTelemetry);
      setTelemetry(nextTelemetry);

      notifySync();
      return { ok: true, review: newReview };
    },
    [config, notifySync, reviews, telemetry]
  );

  const submitInquiry = useCallback(
    async (input: SubmitInquiryInput) => {
      const leadId = `LD-${Math.floor(1000 + Math.random() * 8999)}`;
      const createdAt = new Date().toISOString();
      const cleanName = input.name?.trim() || 'unknown';
      const cleanEmail = input.email?.trim() || '';
      const planLabel = selectedPlan ? selectedPlan.toUpperCase() : 'Not Selected';
      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - sessionStartRef.current) / 1000)
      );

      const reqText = [
        selectedServices.length > 0 ? selectedServices.join(', ') : '',
        selectedRequirements.length > 0 ? `Requirements: ${selectedRequirements.join(', ')}` : '',
        selectedPlan ? `Plan: ${planLabel}` : '',
        input.notes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      const seoAnalysis = analyzeSeoKeywords(
        `${input.notes} ${selectedRequirements.join(' ')}`,
        selectedServices,
        selectedPlan
      );

      const currentKeywords = readJson<SeoKeywordCounts>(
        STORAGE_KEYS.seoKeywordIndex,
        INITIAL_SEO_KEYWORD_COUNTS
      );
      writeJson(
        STORAGE_KEYS.seoKeywordIndex,
        mergeKeywordCounts(currentKeywords, seoAnalysis)
      );

      const initialMissing = computeMissingFields({
        assignedHandlerEmail: undefined,
        clientRequirement: reqText,
        solutionProvided: undefined,
      });

      const res = await dispatchBackendEvent(config, 'lead', {
        leadId,
        name: cleanName,
        email: cleanEmail,
        channel: input.channel,
        isComplaint: Boolean(input.isComplaint),
        selectedServices,
        selectedPlan: planLabel,
        requirements: selectedRequirements,
        clientRequirement: reqText || `${input.channel} inquiry`,
        notes: input.notes.trim(),
        timeSpentOnSiteSec: elapsedSec,
        isPartial: true,
        missingFields: initialMissing,
        simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
        aiSeoKeywords: seoAnalysis.aiSeoKeywords,
      });

      const autoReplyTriggered = Boolean(cleanEmail && config.autoResponderEnabled);
      const lead: CrmLead = {
        id: leadId,
        name: cleanName,
        email: cleanEmail || undefined,
        channel: input.channel,
        isComplaint: Boolean(input.isComplaint),
        selectedServices:
          selectedServices.length > 0 ? selectedServices : ['General Inquiry'],
        selectedPlan: planLabel,
        requirements: selectedRequirements,
        notes: input.notes.trim() || `${input.channel} inquiry`,
        timeSpentOnSiteSec: elapsedSec,
        simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
        aiSeoKeywords: seoAnalysis.aiSeoKeywords,
        teamNotified: true,
        clientRequirement: reqText || `${input.channel} inquiry`,
        feedbackGiven: 'None Yet',
        isPartial: true,
        missingFields: initialMissing,
        status: autoReplyTriggered ? 'Auto-Replied' : 'New',
        autoReplySent: autoReplyTriggered,
        syncedToSheet: res.mode === 'webhook' && res.ok,
        createdAt,
      };

      const existingLeads = readJson<CrmLead[]>(STORAGE_KEYS.leads, []);
      writeJson(STORAGE_KEYS.leads, [lead, ...existingLeads]);

      const notification: TeamNotificationItem = {
        id: `NTF-${Math.floor(1000 + Math.random() * 8999)}`,
        leadId,
        userName: cleanName,
        userEmail: cleanEmail || undefined,
        channel: input.channel,
        isComplaint: Boolean(input.isComplaint),
        timeSpentOnSiteSec: elapsedSec,
        summary: reqText || `Client arrived via ${input.channel}`,
        simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
        aiSeoKeywords: seoAnalysis.aiSeoKeywords,
        clientRequirement: reqText || `${input.channel} inquiry`,
        feedbackGiven: 'None Yet',
        isPartial: true,
        missingFields: initialMissing,
        status: 'Pending Team Action',
        createdAt,
      };
      const nextNotifs = [
        notification,
        ...readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, []),
      ];
      writeJson(STORAGE_KEYS.teamNotifications, nextNotifs);
      setTeamNotifications(nextNotifs);

      const activityLogs = readJson<ManagementActivityLog[]>(
        STORAGE_KEYS.activityLogs,
        []
      );
      writeJson(STORAGE_KEYS.activityLogs, [
        {
          id: `ACT-${Math.floor(1000 + Math.random() * 8999)}`,
          desk: 'Contact & Support Team',
          actor: cleanName,
          action: `Client arrived via ${input.channel} (${elapsedSec}s on site). Awaiting team handler & solution.`,
          targetId: leadId,
          createdAt,
        },
        ...activityLogs,
      ]);

      const curTel = readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, telemetry);
      writeJson(STORAGE_KEYS.telemetry, {
        ...curTel,
        totalLeads: curTel.totalLeads + 1,
        autoRepliesSent: autoReplyTriggered
          ? curTel.autoRepliesSent + 1
          : curTel.autoRepliesSent,
      });

      const logs = readJson<EmailAutomationLog[]>(STORAGE_KEYS.emailLogs, []);
      const addedLogs: EmailAutomationLog[] = [
        {
          id: `EML-${Math.floor(1000 + Math.random() * 8999)}`,
          direction: 'Team Notification',
          recipientEmail: config.contactTeamEmails.filter(Boolean).join(', ') || config.departments.contact.email,
          subject: `[Team Alert] ${cleanName} arrived via ${input.channel} [${leadId}]`,
          status: res.mode === 'webhook' && res.ok ? 'Delivered via Webhook' : 'Queued (Local Store)',
          createdAt,
        },
      ];
      if (autoReplyTriggered && cleanEmail) {
        addedLogs.unshift({
          id: `EML-${Math.floor(1000 + Math.random() * 8999)}`,
          direction: 'Auto-Reply',
          recipientEmail: cleanEmail,
          subject: `${config.autoReplySubject} [${leadId}]`,
          status: res.mode === 'webhook' && res.ok ? 'Delivered via Webhook' : 'Queued (Local Store)',
          createdAt,
        });
      }
      writeJson(STORAGE_KEYS.emailLogs, [...addedLogs, ...logs]);

      notifySync();
      return {
        leadId,
        mode: res.mode,
        autoReplyNote: res.note,
      };
    },
    [config, notifySync, selectedPlan, selectedRequirements, selectedServices, telemetry]
  );

  // Strict Accountability Updater / Prior Discussion Logger in Contact Team Portal
  const updateTeamCase = useCallback(
    (input: TeamCaseUpdateInput): { ok: boolean; error?: string; missingFields?: string[] } => {
      const missingFields = computeMissingFields({
        assignedHandlerEmail: input.assignedHandlerEmail,
        clientRequirement: input.clientRequirement,
        solutionProvided: input.solutionProvided,
      });

      // Block complete submission when mandatory handler / requirement / solution details are omitted!
      if (!input.saveAsPartial && missingFields.length > 0) {
        return {
          ok: false,
          missingFields,
          error: `Submission blocked: Contact Team must fill ${missingFields.join(', ')} (or explicitly log as Partial Info).`,
        };
      }

      const isPartial = missingFields.length > 0;
      const now = new Date().toISOString();
      const safeName = input.userName?.trim() || 'unknown';
      const channel = input.channel || 'Prior Email Discussion';
      const nextStatus: TeamNotificationItem['status'] = isPartial
        ? 'Partial Info'
        : input.resolved
        ? 'Resolved'
        : 'Reported to Admin';

      const nextLeadStatus: CrmLead['status'] = isPartial
        ? 'Partial Info'
        : input.resolved
        ? 'Resolved'
        : 'Team Checking';

      const currentNotifs = readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, []);
      const existing = input.id ? currentNotifs.find((n) => n.id === input.id) : undefined;

      if (existing) {
        const updatedNotifs = currentNotifs.map((item) =>
          item.id === existing.id
            ? {
                ...item,
                assignedHandlerEmail: input.assignedHandlerEmail.trim() || undefined,
                clientRequirement: input.clientRequirement.trim() || item.clientRequirement,
                solutionProvided: input.solutionProvided.trim() || undefined,
                feedbackGiven: input.feedbackGiven?.trim() || 'None Yet',
                isPartial,
                missingFields,
                adminRequestedFollowUp: isPartial ? item.adminRequestedFollowUp : false,
                status: nextStatus,
                teamNote: input.solutionProvided.trim() || 'Partial update saved',
              }
            : item
        );
        writeJson(STORAGE_KEYS.teamNotifications, updatedNotifs);
        setTeamNotifications(updatedNotifs);

        const leads = readJson<CrmLead[]>(STORAGE_KEYS.leads, []);
        writeJson(
          STORAGE_KEYS.leads,
          leads.map((l) =>
            l.id === existing.leadId
              ? {
                  ...l,
                  assignedHandlerEmail: input.assignedHandlerEmail.trim() || undefined,
                  clientRequirement: input.clientRequirement.trim() || l.clientRequirement,
                  solutionProvided: input.solutionProvided.trim() || undefined,
                  feedbackGiven: input.feedbackGiven?.trim() || 'None Yet',
                  isPartial,
                  missingFields,
                  adminRequestedFollowUp: isPartial ? l.adminRequestedFollowUp : false,
                  contactTeamReplyNote: input.solutionProvided.trim() || l.contactTeamReplyNote,
                  status: nextLeadStatus,
                }
              : l
          )
        );

        const logs = readJson<ManagementActivityLog[]>(STORAGE_KEYS.activityLogs, []);
        writeJson(STORAGE_KEYS.activityLogs, [
          {
            id: `ACT-${Math.floor(1000 + Math.random() * 8999)}`,
            desk: 'Contact & Support Team',
            actor: input.assignedHandlerEmail.trim() || 'Unassigned Team Member',
            action: `${nextStatus} (${existing.userName}) — ${
              isPartial
                ? `Missing: ${missingFields.join(', ')}`
                : `Resolved/Reported: ${input.solutionProvided.trim()}`
            }`,
            targetId: existing.leadId,
            createdAt: now,
          },
          ...logs,
        ]);

        void dispatchBackendEvent(config, 'team_status', {
          leadId: existing.leadId,
          userName: existing.userName,
          channel: existing.channel,
          assignedHandlerEmail: input.assignedHandlerEmail.trim(),
          clientRequirement: input.clientRequirement.trim(),
          solutionProvided: input.solutionProvided.trim(),
          missingFields,
          status: nextStatus,
        });
      } else {
        // Creating a new Prior Email Discussion / Direct Team Log client
        const leadId = `LD-${Math.floor(1000 + Math.random() * 8999)}`;
        const notifId = `NTF-${Math.floor(1000 + Math.random() * 8999)}`;
        const seoAnalysis = analyzeSeoKeywords(
          `${input.clientRequirement} ${input.solutionProvided}`,
          []
        );

        const newNotif: TeamNotificationItem = {
          id: notifId,
          leadId,
          userName: safeName,
          userEmail: input.userEmail?.trim() || undefined,
          channel,
          isComplaint: Boolean(input.isComplaint),
          timeSpentOnSiteSec: 0,
          summary: input.clientRequirement.trim() || `Client logged via ${channel}`,
          simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
          aiSeoKeywords: seoAnalysis.aiSeoKeywords,
          assignedHandlerEmail: input.assignedHandlerEmail.trim() || undefined,
          clientRequirement: input.clientRequirement.trim() || undefined,
          solutionProvided: input.solutionProvided.trim() || undefined,
          feedbackGiven: input.feedbackGiven?.trim() || 'None Yet',
          isPartial,
          missingFields,
          status: nextStatus,
          teamNote: input.solutionProvided.trim() || undefined,
          createdAt: now,
        };
        const updatedNotifs = [newNotif, ...currentNotifs];
        writeJson(STORAGE_KEYS.teamNotifications, updatedNotifs);
        setTeamNotifications(updatedNotifs);

        const newLead: CrmLead = {
          id: leadId,
          name: safeName,
          email: input.userEmail?.trim() || undefined,
          channel,
          isComplaint: Boolean(input.isComplaint),
          selectedServices: ['Team Logged Discussion'],
          notes: input.clientRequirement.trim() || `Arrived via ${channel}`,
          timeSpentOnSiteSec: 0,
          simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
          aiSeoKeywords: seoAnalysis.aiSeoKeywords,
          teamNotified: true,
          assignedHandlerEmail: input.assignedHandlerEmail.trim() || undefined,
          clientRequirement: input.clientRequirement.trim() || undefined,
          solutionProvided: input.solutionProvided.trim() || undefined,
          feedbackGiven: input.feedbackGiven?.trim() || 'None Yet',
          isPartial,
          missingFields,
          contactTeamReplyNote: input.solutionProvided.trim() || undefined,
          status: nextLeadStatus,
          autoReplySent: false,
          syncedToSheet: false,
          createdAt: now,
        };
        const leads = readJson<CrmLead[]>(STORAGE_KEYS.leads, []);
        writeJson(STORAGE_KEYS.leads, [newLead, ...leads]);

        const curTel = readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, telemetry);
        writeJson(STORAGE_KEYS.telemetry, {
          ...curTel,
          totalLeads: curTel.totalLeads + 1,
        });

        const logs = readJson<ManagementActivityLog[]>(STORAGE_KEYS.activityLogs, []);
        writeJson(STORAGE_KEYS.activityLogs, [
          {
            id: `ACT-${Math.floor(1000 + Math.random() * 8999)}`,
            desk: 'Contact & Support Team',
            actor: input.assignedHandlerEmail.trim() || 'Contact Team',
            action: `Logged arrived client "${safeName}" via ${channel} (${nextStatus})`,
            targetId: leadId,
            createdAt: now,
          },
          ...logs,
        ]);

        void dispatchBackendEvent(config, 'lead', {
          leadId,
          name: safeName,
          email: input.userEmail?.trim() || '',
          channel,
          isComplaint: Boolean(input.isComplaint),
          clientRequirement: input.clientRequirement.trim(),
          solutionProvided: input.solutionProvided.trim(),
          assignedHandlerEmail: input.assignedHandlerEmail.trim(),
          feedbackGiven: input.feedbackGiven?.trim() || 'None Yet',
          isPartial,
          missingFields,
          simpleSeoKeywords: seoAnalysis.simpleSeoKeywords,
          aiSeoKeywords: seoAnalysis.aiSeoKeywords,
        });
      }

      notifySync();
      return { ok: true, missingFields };
    },
    [config, notifySync, telemetry]
  );

  const trackAdImpression = useCallback(
    (adId: string) => {
      setAds((prev) => {
        const updated = prev.map((a) =>
          a.id === adId ? { ...a, impressions: a.impressions + 1 } : a
        );
        writeJson(STORAGE_KEYS.ads, updated);
        return updated;
      });
      void dispatchBackendEvent(config, 'ad_impression', { adId });
    },
    [config]
  );

  const trackAdClick = useCallback(
    (adId: string) => {
      setAds((prev) => {
        const updated = prev.map((a) =>
          a.id === adId ? { ...a, clicks: a.clicks + 1 } : a
        );
        writeJson(STORAGE_KEYS.ads, updated);
        return updated;
      });
      void dispatchBackendEvent(config, 'ad_click', { adId });
    },
    [config]
  );

  const department = config.departments[subdomain] || config.departments.main;
  const effectiveWhatsApp =
    department.whatsappNumber.trim() || config.personalWhatsAppNumber.trim();
  const effectiveEmail = department.email.trim() || config.personalRoutingEmail;

  const activeAds = useMemo(() => ads.filter((a) => a.active), [ads]);
  const reviewAnalytics = useMemo(
    () => computeReviewAnalytics(reviews, telemetry),
    [reviews, telemetry]
  );

  const hasLiveWebhook = useMemo(() => hasRemoteAutomationEndpoint(config), [config]);

  const value: PublicContextValue = {
    subdomain,
    brandName: config.brandName,
    primaryDomain: config.primaryDomain,
    departmentEmail: effectiveEmail,
    departmentWhatsApp: effectiveWhatsApp,
    contactTeamEmails: config.contactTeamEmails || DEFAULT_ADMIN_CONFIG.contactTeamEmails,
    customerSupportEmail: config.customerSupportEmail || DEFAULT_ADMIN_CONFIG.customerSupportEmail,
    hasLiveWebhook,
    timeSpentSec,
    selectedServices,
    toggleService,
    selectedRequirements,
    toggleRequirement,
    activeServiceId,
    setActiveServiceId,
    selectedPlan,
    setSelectedPlan,
    inquiryModalMode,
    openEmailInquiry,
    openWhatsAppInquiry,
    closeInquiry,
    reviews,
    reviewAnalytics,
    activeAds,
    oneMinutePopupShown,
    markOneMinutePopupShown,
    teamNotifications,
    updateTeamCase,
    submitFeedback,
    submitInquiry,
    trackAdImpression,
    trackAdClick,
  };

  return <PublicContext.Provider value={value}>{children}</PublicContext.Provider>;
};

export function usePublic(): PublicContextValue {
  const ctx = useContext(PublicContext);
  if (!ctx) throw new Error('usePublic must be used inside PublicProvider');
  return ctx;
}
