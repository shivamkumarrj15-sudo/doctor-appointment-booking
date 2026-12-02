import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { FC, ReactNode } from 'react';
import {
  DEFAULT_ADMIN_CONFIG,
  DEFAULT_DEPARTMENTS,
  SEED_ADS,
  SEED_REVIEWS,
} from '../config/siteData';
import {
  DEFAULT_ADMIN_PASSCODE,
  DEFAULT_DNS_RECORDS,
} from '../config/adminDefaults';
import type {
  AdminConfig,
  ClientReview,
  CrmLead,
  CrmTelemetry,
  DomainDnsRecord,
  EmailAutomationLog,
  ManagementActivityLog,
  PublicSubdomainKey,
  SeoKeywordCounts,
  TeamNotificationItem,
  WebsiteAd,
} from '../types/platform';
import { computeReviewAnalytics } from '../utils/analytics';
import type { ReviewAnalytics } from '../utils/analytics';
import { exportCrmToExcelWorkbook } from '../utils/excelExport';
import {
  dispatchBackendEvent,
  fetchSheetReviews,
  hasRemoteAutomationEndpoint,
} from '../utils/integrations';
import { INITIAL_SEO_KEYWORD_COUNTS } from '../utils/seoAnalyzer';
import { BROADCAST_CHANNEL_NAME, STORAGE_KEYS } from '../utils/storageKeys';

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

interface GenerateAiAdInput {
  topic: string;
  businessDetails: string;
  adGoal: string;
}

interface GenerateAiAdResult {
  ok: boolean;
  imageDataUrl?: string;
  suggestedHeadline?: string;
  suggestedOverlay?: string;
  error?: string;
}

interface AdminContextValue {
  isAuthenticated: boolean;
  authenticate: (passcode: string) => boolean;
  logout: () => void;
  config: AdminConfig;
  updateConfig: (patch: Partial<AdminConfig>) => void;
  updateContactTeamEmails: (emails: [string, string, string], supportEmail: string) => void;
  updateDepartmentChannel: (
    key: PublicSubdomainKey,
    patch: { email?: string; whatsappNumber?: string; host?: string }
  ) => void;
  scrubPersonalInfoOneClick: () => void;
  hasLiveWebhook: boolean;
  sessionGeminiKey: string;
  setSessionGeminiKey: (key: string) => void;
  generateAiAdWithGemini: (input: GenerateAiAdInput) => Promise<GenerateAiAdResult>;
  telemetry: CrmTelemetry;
  reviews: ClientReview[];
  reviewAnalytics: ReviewAnalytics;
  leads: CrmLead[];
  teamNotifications: TeamNotificationItem[];
  emailLogs: EmailAutomationLog[];
  activityLogs: ManagementActivityLog[];
  seoKeywords: SeoKeywordCounts;
  ads: WebsiteAd[];
  dnsRecords: DomainDnsRecord[];
  updateLeadStatus: (leadId: string, status: CrmLead['status']) => void;
  markCaseResolved: (leadId: string, resolved: boolean) => void;
  requestMissingTeamInfo: (leadId: string) => void;
  logManagementNote: (
    desk: ManagementActivityLog['desk'],
    actor: string,
    action: string
  ) => void;
  toggleReviewVerified: (reviewId: string) => void;
  exportAllToExcel: () => void;
  createAd: (ad: Omit<WebsiteAd, 'id' | 'impressions' | 'clicks' | 'createdAt'>) => void;
  toggleAdActive: (adId: string) => void;
  deleteAd: (adId: string) => void;
  addDnsRecord: (rec: Omit<DomainDnsRecord, 'id'>) => void;
  removeDnsRecord: (id: string) => void;
  isSyncing: boolean;
  syncStatusMessage: string;
  syncGoogleSheet: () => Promise<void>;
  sendTestAutoReply: (recipient: string) => Promise<string>;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.adminAuth) === '1';
    } catch {
      return false;
    }
  });

  const [sessionGeminiKey, setSessionGeminiKeyState] = useState<string>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.adminSessionGeminiKey) || '';
    } catch {
      return '';
    }
  });

  const [config, setConfig] = useState<AdminConfig>(() => {
    const stored = readJson<AdminConfig>(STORAGE_KEYS.config, DEFAULT_ADMIN_CONFIG);
    return {
      ...DEFAULT_ADMIN_CONFIG,
      ...stored,
      contactTeamEmails:
        stored.contactTeamEmails?.length === 3
          ? stored.contactTeamEmails
          : DEFAULT_ADMIN_CONFIG.contactTeamEmails,
      customerSupportEmail:
        stored.customerSupportEmail || DEFAULT_ADMIN_CONFIG.customerSupportEmail,
      adminPasscode: stored.adminPasscode || DEFAULT_ADMIN_PASSCODE,
    };
  });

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
  const [leads, setLeads] = useState<CrmLead[]>(() =>
    readJson<CrmLead[]>(STORAGE_KEYS.leads, [])
  );
  const [teamNotifications, setTeamNotifications] = useState<TeamNotificationItem[]>(() =>
    readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, [])
  );
  const [emailLogs, setEmailLogs] = useState<EmailAutomationLog[]>(() =>
    readJson<EmailAutomationLog[]>(STORAGE_KEYS.emailLogs, [])
  );
  const [activityLogs, setActivityLogs] = useState<ManagementActivityLog[]>(() =>
    readJson<ManagementActivityLog[]>(STORAGE_KEYS.activityLogs, [])
  );
  const [seoKeywords, setSeoKeywords] = useState<SeoKeywordCounts>(() =>
    readJson<SeoKeywordCounts>(STORAGE_KEYS.seoKeywordIndex, INITIAL_SEO_KEYWORD_COUNTS)
  );
  const [ads, setAds] = useState<WebsiteAd[]>(() =>
    readJson<WebsiteAd[]>(STORAGE_KEYS.ads, SEED_ADS)
  );
  const [dnsRecords, setDnsRecords] = useState<DomainDnsRecord[]>(() =>
    readJson<DomainDnsRecord[]>(STORAGE_KEYS.dns, DEFAULT_DNS_RECORDS)
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMessage, setSyncStatusMessage] = useState(
    'Executive CRM Active — Client arrival, team accountability, Ads & AI SEO synchronized.'
  );

  const notifySync = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.postMessage({ type: 'sync' });
        bc.close();
      }
    } catch {
      // Ignore errors
    }
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    bc.onmessage = () => {
      setTelemetry((prev) => readJson<CrmTelemetry>(STORAGE_KEYS.telemetry, prev));
      setReviews(readJson<ClientReview[]>(STORAGE_KEYS.reviews, SEED_REVIEWS));
      setLeads(readJson<CrmLead[]>(STORAGE_KEYS.leads, []));
      setTeamNotifications(
        readJson<TeamNotificationItem[]>(STORAGE_KEYS.teamNotifications, [])
      );
      setEmailLogs(readJson<EmailAutomationLog[]>(STORAGE_KEYS.emailLogs, []));
      setActivityLogs(readJson<ManagementActivityLog[]>(STORAGE_KEYS.activityLogs, []));
      setSeoKeywords(
        readJson<SeoKeywordCounts>(STORAGE_KEYS.seoKeywordIndex, INITIAL_SEO_KEYWORD_COUNTS)
      );
      setAds(readJson<WebsiteAd[]>(STORAGE_KEYS.ads, SEED_ADS));
    };
    return () => bc.close();
  }, []);

  const authenticate = useCallback(
    (passcode: string) => {
      if (passcode.trim() === config.adminPasscode) {
        setIsAuthenticated(true);
        try {
          sessionStorage.setItem(STORAGE_KEYS.adminAuth, '1');
        } catch {
          // Ignore storage error
        }
        return true;
      }
      return false;
    },
    [config.adminPasscode]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.adminAuth);
    } catch {
      // Ignore storage error
    }
  }, []);

  const setSessionGeminiKey = useCallback((key: string) => {
    const clean = key.trim();
    setSessionGeminiKeyState(clean);
    try {
      if (clean) sessionStorage.setItem(STORAGE_KEYS.adminSessionGeminiKey, clean);
      else sessionStorage.removeItem(STORAGE_KEYS.adminSessionGeminiKey);
    } catch {
      // Ignore storage error
    }
  }, []);

  const updateConfig = useCallback(
    (patch: Partial<AdminConfig>) => {
      setConfig((prev) => {
        const next = { ...prev, ...patch };
        writeJson(STORAGE_KEYS.config, next);
        return next;
      });
      notifySync();
    },
    [notifySync]
  );

  const updateContactTeamEmails = useCallback(
    (emails: [string, string, string], supportEmail: string) => {
      setConfig((prev) => {
        const next: AdminConfig = {
          ...prev,
          contactTeamEmails: emails,
          customerSupportEmail: supportEmail,
        };
        writeJson(STORAGE_KEYS.config, next);
        return next;
      });
      notifySync();
    },
    [notifySync]
  );

  const updateDepartmentChannel = useCallback(
    (
      key: PublicSubdomainKey,
      patch: { email?: string; whatsappNumber?: string; host?: string }
    ) => {
      setConfig((prev) => {
        const currentDept = prev.departments[key] || DEFAULT_DEPARTMENTS[key];
        const next: AdminConfig = {
          ...prev,
          departments: {
            ...prev.departments,
            [key]: { ...currentDept, ...patch },
          },
        };
        writeJson(STORAGE_KEYS.config, next);
        return next;
      });
      notifySync();
    },
    [notifySync]
  );

  const scrubPersonalInfoOneClick = useCallback(() => {
    setConfig((prev) => {
      const next: AdminConfig = {
        ...prev,
        brandName: 'Predator',
        primaryDomain: 'predator.qzz.io',
        personalRoutingEmail: 'routing@predator.qzz.io',
        personalWhatsAppNumber: '',
        contactTeamEmails: DEFAULT_ADMIN_CONFIG.contactTeamEmails,
        customerSupportEmail: DEFAULT_ADMIN_CONFIG.customerSupportEmail,
        autoReplyFromEmail: 'noreply-desk@predator.qzz.io',
        departments: DEFAULT_DEPARTMENTS,
      };
      writeJson(STORAGE_KEYS.config, next);
      return next;
    });
    notifySync();
  }, [notifySync]);

  const appendActivity = useCallback(
    (
      desk: ManagementActivityLog['desk'],
      actor: string,
      action: string,
      targetId?: string
    ) => {
      const entry: ManagementActivityLog = {
        id: `ACT-${Math.floor(1000 + Math.random() * 8999)}`,
        desk,
        actor: actor.trim() || 'Operator',
        action,
        targetId,
        createdAt: new Date().toISOString(),
      };
      setActivityLogs((prev) => {
        const updated = [entry, ...prev];
        writeJson(STORAGE_KEYS.activityLogs, updated);
        return updated;
      });
    },
    []
  );

  const updateLeadStatus = useCallback(
    (leadId: string, status: CrmLead['status']) => {
      setLeads((prev) => {
        const updated = prev.map((l) => (l.id === leadId ? { ...l, status } : l));
        writeJson(STORAGE_KEYS.leads, updated);
        return updated;
      });
      appendActivity('Management Team', 'Admin', `Lead ${leadId} updated to ${status}`, leadId);
    },
    [appendActivity]
  );

  const markCaseResolved = useCallback(
    (leadId: string, resolved: boolean) => {
      const nextLeadStatus: CrmLead['status'] = resolved ? 'Resolved' : 'Team Checking';
      setLeads((prev) => {
        const updated = prev.map((l) =>
          l.id === leadId ? { ...l, status: nextLeadStatus } : l
        );
        writeJson(STORAGE_KEYS.leads, updated);
        return updated;
      });
      setTeamNotifications((prev) => {
        const updated = prev.map((n) =>
          n.leadId === leadId
            ? {
                ...n,
                status: (resolved ? 'Resolved' : 'Reported to Admin') as TeamNotificationItem['status'],
              }
            : n
        );
        writeJson(STORAGE_KEYS.teamNotifications, updated);
        return updated;
      });
      appendActivity(
        'Management Team',
        'Admin',
        `${resolved ? 'Verified Resolved' : 'Reopened'} client case ${leadId}`,
        leadId
      );
      notifySync();
    },
    [appendActivity, notifySync]
  );

  const requestMissingTeamInfo = useCallback(
    (leadId: string) => {
      setLeads((prev) => {
        const updated = prev.map((l) =>
          l.id === leadId ? { ...l, adminRequestedFollowUp: true } : l
        );
        writeJson(STORAGE_KEYS.leads, updated);
        return updated;
      });
      setTeamNotifications((prev) => {
        const updated = prev.map((n) =>
          n.leadId === leadId ? { ...n, adminRequestedFollowUp: true } : n
        );
        writeJson(STORAGE_KEYS.teamNotifications, updated);
        return updated;
      });
      appendActivity(
        'Management Team',
        'Admin Alert',
        `Requested missing client requirement / solution details from Contact Team for ${leadId}`,
        leadId
      );
      notifySync();
    },
    [appendActivity, notifySync]
  );

  const logManagementNote = useCallback(
    (desk: ManagementActivityLog['desk'], actor: string, action: string) => {
      appendActivity(desk, actor, action);
    },
    [appendActivity]
  );

  const toggleReviewVerified = useCallback(
    (reviewId: string) => {
      setReviews((prev) => {
        const updated = prev.map((r) =>
          r.id === reviewId ? { ...r, verified: !r.verified } : r
        );
        writeJson(STORAGE_KEYS.reviews, updated);
        return updated;
      });
      notifySync();
    },
    [notifySync]
  );

  const exportAllToExcel = useCallback(() => {
    exportCrmToExcelWorkbook({
      brandName: config.brandName,
      telemetry,
      leads,
      teamNotifications,
      reviews,
      activityLogs,
      emailLogs,
      ads,
      seoKeywords,
    });
    appendActivity('Management Team', 'Admin', 'Exported complete executive CRM workbook (.xls)');
  }, [
    activityLogs,
    ads,
    appendActivity,
    config.brandName,
    emailLogs,
    leads,
    reviews,
    seoKeywords,
    teamNotifications,
    telemetry,
  ]);

  const generateAiAdWithGemini = useCallback(
    async (input: GenerateAiAdInput): Promise<GenerateAiAdResult> => {
      const topic = input.topic.trim();
      const businessDetails = input.businessDetails.trim();
      const adGoal = input.adGoal.trim();

      const suggestedHeadline = topic
        ? `${topic} — Built for Rapid Client Results`
        : 'Scale Fast With Predator Digital Systems';
      const suggestedOverlay = adGoal
        ? `${adGoal} · Powered for ${businessDetails || 'modern businesses'}.`
        : `Direct WhatsApp & Email conversion built for ${businessDetails || 'growing brands'}.`;

      // Try Node Backend /api/generate-ad first (uses server-side GEMINI_API_KEY in backend/.env)
      const webhookBase = config.appsScriptWebhookUrl.trim();
      const backendOrigin =
        webhookBase && !webhookBase.includes('script.google.com')
          ? webhookBase.replace(/\/+$/, '')
          : 'http://localhost:8787';

      try {
        const serverRes = await fetch(`${backendOrigin}/api/generate-ad`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic,
            businessDetails,
            adGoal,
            sessionApiKey: sessionGeminiKey || undefined,
          }),
        });
        const serverData = (await serverRes.json()) as {
          ok?: boolean;
          imageDataUrl?: string;
          error?: string;
        };
        if (serverRes.ok && serverData.ok && serverData.imageDataUrl) {
          return {
            ok: true,
            imageDataUrl: serverData.imageDataUrl,
            suggestedHeadline,
            suggestedOverlay,
          };
        }
        // If backend isn't using a key and user provided a direct Session Key in Admin Console, fall through
        if (!sessionGeminiKey && serverData?.error) {
          return { ok: false, error: serverData.error };
        }
      } catch {
        // Backend offline -> if sessionGeminiKey was entered directly in Admin Console, call Gemini REST directly
        if (!sessionGeminiKey) {
          return {
            ok: false,
            error:
              'Backend offline & no Session Gemini API key provided. Enter your Gemini API key above or run backend/server.mjs with GEMINI_API_KEY in backend/.env.',
          };
        }
      }

      if (!sessionGeminiKey) {
        return {
          ok: false,
          error:
            'Add GEMINI_API_KEY to backend/.env or enter your Gemini API key in the session field above to generate AI ad photos.',
        };
      }

      try {
        const prompt = [
          `Create a crisp, modern 16:9 digital marketing banner image for "${topic}".`,
          businessDetails ? `Business context: ${businessDetails}.` : '',
          adGoal ? `Offer focus: ${adGoal}.` : '',
          'Studio lighting, editorial depth, dark left contrast zone for clean UI text overlay, zero distorted text.',
        ]
          .filter(Boolean)
          .join(' ');

        const res = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': sessionGeminiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseModalities: ['TEXT', 'IMAGE'],
                imageConfig: { aspectRatio: '16:9' },
              },
            }),
          }
        );

        const data = (await res.json()) as {
          error?: { message?: string };
          candidates?: Array<{
            content?: {
              parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
            };
          }>;
        };

        if (!res.ok) {
          return {
            ok: false,
            error: data?.error?.message || `Gemini API returned ${res.status}`,
          };
        }

        const parts = data?.candidates?.[0]?.content?.parts || [];
        for (const p of parts) {
          if (p.inlineData?.data) {
            const mime = p.inlineData.mimeType || 'image/png';
            return {
              ok: true,
              imageDataUrl: `data:${mime};base64,${p.inlineData.data}`,
              suggestedHeadline,
              suggestedOverlay,
            };
          }
        }

        return { ok: false, error: 'Gemini returned no image data.' };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed calling Gemini API.',
        };
      }
    },
    [config.appsScriptWebhookUrl, sessionGeminiKey]
  );

  const createAd = useCallback(
    (ad: Omit<WebsiteAd, 'id' | 'impressions' | 'clicks' | 'createdAt'>) => {
      const nextAd: WebsiteAd = {
        ...ad,
        id: `AD-${Math.floor(10 + Math.random() * 89)}`,
        impressions: 0,
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      setAds((prev) => {
        const updated = [nextAd, ...prev];
        writeJson(STORAGE_KEYS.ads, updated);
        return updated;
      });
      appendActivity(
        'Management Team',
        'Ads Studio',
        `Published ${ad.adType} ad "${ad.headlineText}" (${ad.placement} placement)`
      );
      notifySync();
    },
    [appendActivity, notifySync]
  );

  const toggleAdActive = useCallback(
    (adId: string) => {
      setAds((prev) => {
        const updated = prev.map((a) =>
          a.id === adId ? { ...a, active: !a.active } : a
        );
        writeJson(STORAGE_KEYS.ads, updated);
        return updated;
      });
      notifySync();
    },
    [notifySync]
  );

  const deleteAd = useCallback(
    (adId: string) => {
      setAds((prev) => {
        const updated = prev.filter((a) => a.id !== adId);
        writeJson(STORAGE_KEYS.ads, updated);
        return updated;
      });
      notifySync();
    },
    [notifySync]
  );

  const addDnsRecord = useCallback((rec: Omit<DomainDnsRecord, 'id'>) => {
    setDnsRecords((prev) => {
      const updated = [{ ...rec, id: `dns-${Date.now()}` }, ...prev];
      writeJson(STORAGE_KEYS.dns, updated);
      return updated;
    });
  }, []);

  const removeDnsRecord = useCallback((id: string) => {
    setDnsRecords((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      writeJson(STORAGE_KEYS.dns, updated);
      return updated;
    });
  }, []);

  const syncGoogleSheet = useCallback(async () => {
    setIsSyncing(true);
    const remote = await fetchSheetReviews(config);
    if (remote?.reviews?.length) {
      setReviews(remote.reviews);
      writeJson(STORAGE_KEYS.reviews, remote.reviews);
      setTelemetry((prev) => {
        const updated = {
          ...prev,
          totalVisitors: Math.max(prev.totalVisitors, remote.totalVisitors || prev.totalVisitors),
          totalFeedbacks: remote.reviews ? remote.reviews.length : prev.totalFeedbacks,
        };
        writeJson(STORAGE_KEYS.telemetry, updated);
        return updated;
      });
      setSyncStatusMessage(
        `Synced ${remote.reviews.length} reviews & telemetry at ${new Date().toLocaleTimeString()}`
      );
      notifySync();
    } else if (config.appsScriptWebhookUrl.trim()) {
      setSyncStatusMessage(
        'Webhook endpoint checked — ensure Apps Script Web App or backend is reachable.'
      );
    } else {
      setSyncStatusMessage(
        `Local CRM active (${reviews.length} reviews, ${leads.length} clients). Connect Apps Script or Node Backend URL below for cloud Sheet & Gmail sync.`
      );
    }
    setIsSyncing(false);
  }, [config, leads.length, notifySync, reviews.length]);

  const sendTestAutoReply = useCallback(
    async (recipient: string) => {
      const target = recipient.trim() || config.personalRoutingEmail;
      const res = await dispatchBackendEvent(config, 'test_auto_reply', {
        recipientEmail: target,
      });

      const logEntry: EmailAutomationLog = {
        id: `EML-${Math.floor(1000 + Math.random() * 8999)}`,
        direction: 'Auto-Reply',
        recipientEmail: target,
        subject: config.autoReplySubject,
        status:
          res.mode === 'webhook' && res.ok ? 'Delivered via Webhook' : 'Queued (Local Store)',
        createdAt: new Date().toISOString(),
      };
      setEmailLogs((prev) => {
        const updated = [logEntry, ...prev];
        writeJson(STORAGE_KEYS.emailLogs, updated);
        return updated;
      });
      setTelemetry((prev) => {
        const updated = { ...prev, autoRepliesSent: prev.autoRepliesSent + 1 };
        writeJson(STORAGE_KEYS.telemetry, updated);
        return updated;
      });
      return res.note;
    },
    [config]
  );

  const reviewAnalytics = useMemo(
    () => computeReviewAnalytics(reviews, telemetry),
    [reviews, telemetry]
  );

  const hasLiveWebhook = useMemo(() => hasRemoteAutomationEndpoint(config), [config]);

  const value: AdminContextValue = {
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
    updateLeadStatus,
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
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
