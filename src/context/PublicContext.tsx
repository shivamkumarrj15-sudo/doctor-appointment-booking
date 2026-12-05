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
import {
  invokePublicEdgeFunction,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';
import type {
  ClientReview,
  PlanTierId,
  PublicSubdomainKey,
  UnsyncedPublicDraft,
  WebsiteAd,
} from '../types/platform';
import { computeReviewAnalytics } from '../utils/analytics';
import type { ReviewAnalytics } from '../utils/analytics';
import { validateFeedbackQuality } from '../utils/feedbackValidator';
import { STORAGE_KEYS } from '../utils/storageKeys';

function readDrafts(): UnsyncedPublicDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.unsyncedDrafts);
    return raw ? (JSON.parse(raw) as UnsyncedPublicDraft[]) : [];
  } catch {
    return [];
  }
}

function writeDrafts(drafts: UnsyncedPublicDraft[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.unsyncedDrafts, JSON.stringify(drafts));
  } catch {
    // Non-critical UI draft storage
  }
}

export type InquiryModalMode = 'email' | 'whatsapp' | null;

export interface SubmitInquiryInput {
  name?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  channel: 'WEBSITE_EMAIL' | 'WEBSITE_WHATSAPP';
  isComplaint?: boolean;
  notes: string;
  privacyConsentAccepted?: boolean;
  turnstileToken?: string;
  honeypot?: string;
}

export interface SubmitInquiryResponse {
  ok: boolean;
  ticketNumber?: string;
  ticketId?: string;
  acknowledgementStatus?: 'SENT' | 'ACCEPTED' | 'FAILED' | 'NOT_CONFIGURED' | 'NOT_REQUESTED';
  acknowledgementError?: string;
  error?: string;
  draftSavedId?: string;
}

interface PublicContextValue {
  subdomain: PublicSubdomainKey;
  brandName: string;
  primaryDomain: string;
  departmentEmail: string;
  departmentWhatsApp: string;
  isBackendConfigured: boolean;
  timeSpentSec: number;
  selectedServices: string[];
  toggleService: (title: string) => void;
  selectedRequirements: string[];
  toggleRequirement: (req: string) => void;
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
  unsyncedDrafts: UnsyncedPublicDraft[];
  retryUnsyncedDraft: (draftId: string) => Promise<SubmitInquiryResponse>;
  discardUnsyncedDraft: (draftId: string) => void;
  submitFeedback: (input: {
    name: string;
    role?: string;
    rating: number;
    recommend: boolean;
    serviceTag?: string;
    message: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  submitInquiry: (input: SubmitInquiryInput) => Promise<SubmitInquiryResponse>;
  trackAdImpression: (adId: string) => void;
  trackAdClick: (adId: string) => void;
}

const PublicContext = createContext<PublicContextValue | undefined>(undefined);

export const PublicProvider: FC<{
  subdomain: PublicSubdomainKey;
  children: ReactNode;
}> = ({ subdomain, children }) => {
  const [reviews, setReviews] = useState<ClientReview[]>(SEED_REVIEWS);
  const [ads, setAds] = useState<WebsiteAd[]>(SEED_ADS);
  const [unsyncedDrafts, setUnsyncedDrafts] = useState<UnsyncedPublicDraft[]>(() =>
    readDrafts()
  );
  const [oneMinutePopupShown, setOneMinutePopupShown] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.adPopupShown) === '1';
    } catch {
      return false;
    }
  });

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId | null>(null);
  const [inquiryModalMode, setInquiryModalMode] = useState<InquiryModalMode>(null);
  const [timeSpentSec, setTimeSpentSec] = useState<number>(0);

  const sessionStartRef = useRef<number>(0);
  const sessionIdRef = useRef<string>('sess-init');
  const submittingRef = useRef<boolean>(false);

  // Load verified public reviews & active ads from central Supabase PostgreSQL
  useEffect(() => {
    const sb = supabase;
    if (!sb || !isSupabaseConfigured) return undefined;

    let active = true;
    const loadPublicData = async () => {
      const [revRes, adRes] = await Promise.all([
        sb
          .from('client_reviews')
          .select('*')
          .eq('verified', true)
          .order('created_at', { ascending: false })
          .limit(30),
        sb
          .from('website_ads')
          .select('*')
          .eq('active', true)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

      if (!active) return;

      if (!revRes.error && revRes.data && revRes.data.length > 0) {
        const mapped = (revRes.data as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          name: String(r.name),
          role: String(r.role || 'Client'),
          rating: Number(r.rating),
          recommend: Boolean(r.recommend),
          serviceTag: String(r.service_tag || 'Digital Services'),
          message: String(r.message),
          timeSpentOnSiteSec: Number(r.time_spent_on_site_sec || 0),
          autoRewardPercent: 2 as const,
          rewardStatus: 'Auto-Credited 2%' as const,
          verified: Boolean(r.verified),
          createdAt: String(r.created_at),
        }));
        setReviews(mapped);
      }

      if (!adRes.error && adRes.data) {
        const mappedAds = (adRes.data as Array<Record<string, unknown>>).map((a) => ({
          id: String(a.id),
          adType: (a.ad_type === 'video' ? 'video' : 'photo') as 'photo' | 'video',
          placement: (a.placement === 'bottom' || a.placement === 'guide' ? a.placement : 'front') as
            | 'front'
            | 'bottom'
            | 'guide',
          showOneMinutePopup: Boolean(a.show_one_minute_popup),
          adTopic: a.ad_topic ? String(a.ad_topic) : undefined,
          businessDetails: a.business_details ? String(a.business_details) : undefined,
          generatedByAi: Boolean(a.generated_by_ai),
          headlineText: String(a.headline_text),
          overlayText: String(a.overlay_text),
          ctaLabel: a.cta_label ? String(a.cta_label) : undefined,
          targetUrl: String(a.target_url || '#services'),
          imageDataUrl: a.image_data_url ? String(a.image_data_url) : undefined,
          videoUrl: a.video_url ? String(a.video_url) : undefined,
          videoDurationSec: Number(a.video_duration_sec ?? 0),
          delaySeconds: Number(a.delay_seconds ?? 0),
          autoplay: a.autoplay === undefined ? true : Boolean(a.autoplay),
          active: Boolean(a.active),
          impressions: Number(a.impressions || 0),
          clicks: Number(a.clicks || 0),
          createdAt: String(a.created_at),
        }));
        setAds(mappedAds);
      }
    };

    void loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  // Track dwell time cleanly in-memory & send anonymous VISIT ping if Supabase is configured
  useEffect(() => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID && sessionIdRef.current === 'sess-init') {
      sessionIdRef.current = crypto.randomUUID();
    } else if (sessionIdRef.current === 'sess-init') {
      sessionIdRef.current = `sess-${Date.now()}`;
    }

    try {
      const existingStart = Number(sessionStorage.getItem(STORAGE_KEYS.sessionStart) || 0);
      const startMs = existingStart > 0 ? existingStart : Date.now();
      sessionStartRef.current = startMs;
      sessionStorage.setItem(STORAGE_KEYS.sessionStart, String(startMs));

      const alreadyVisited = sessionStorage.getItem(STORAGE_KEYS.sessionVisit) === '1';
      if (!alreadyVisited && supabase && isSupabaseConfigured) {
        sessionStorage.setItem(STORAGE_KEYS.sessionVisit, '1');
        void supabase.from('site_analytics_events').insert({
          event_type: 'VISIT',
          session_id: sessionIdRef.current,
          subdomain,
          dwell_sec: 0,
        });
      }
    } catch {
      // Ignore sessionStorage restriction errors
    }

    const timer = setInterval(() => {
      setTimeSpentSec(Math.max(0, Math.round((Date.now() - sessionStartRef.current) / 1000)));
    }, 5000);

    return () => clearInterval(timer);
  }, [subdomain]);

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
      sessionStorage.setItem(STORAGE_KEYS.adPopupShown, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const submitFeedback = useCallback(
    async (input: {
      name: string;
      role?: string;
      rating: number;
      recommend: boolean;
      serviceTag?: string;
      message: string;
    }): Promise<{ ok: boolean; error?: string }> => {
      const check = validateFeedbackQuality(input.name || '', input.message || '');
      if (!check.ok) {
        return { ok: false, error: check.reason };
      }

      if (!supabase || !isSupabaseConfigured) {
        return {
          ok: false,
          error: 'Central database is not configured yet. Review could not be saved.',
        };
      }

      const id = `REV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - sessionStartRef.current) / 1000)
      );

      const { error } = await supabase.from('client_reviews').insert({
        id,
        name: input.name.trim(),
        role: input.role?.trim() || 'Client',
        rating: input.rating,
        recommend: input.recommend,
        service_tag: input.serviceTag || 'Digital Services',
        message: input.message.trim(),
        time_spent_on_site_sec: elapsedSec,
        auto_reward_percent: 2,
        reward_status: 'Auto-Credited 2%',
        verified: false,
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      return { ok: true };
    },
    []
  );

  const submitInquiry = useCallback(
    async (input: SubmitInquiryInput): Promise<SubmitInquiryResponse> => {
      if (submittingRef.current) {
        return { ok: false, error: 'Submission already in progress. Please wait.' };
      }
      submittingRef.current = true;

      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - sessionStartRef.current) / 1000)
      );
      const planLabel = selectedPlan ? selectedPlan.toUpperCase() : null;

      try {
        const res = await invokePublicEdgeFunction<{
          ok?: boolean;
          ticketId?: string;
          ticketNumber?: string;
          acknowledgementStatus?: SubmitInquiryResponse['acknowledgementStatus'];
          acknowledgementError?: string;
          error?: string;
        }>('public-intake', {
          name: input.name?.trim() || undefined,
          email: input.email?.trim() || undefined,
          phone: input.phone?.trim() || undefined,
          companyName: input.companyName?.trim() || undefined,
          selectedServices,
          selectedPlan: planLabel,
          requirements: selectedRequirements,
          category: selectedServices[0] || 'General Inquiry',
          isComplaint: Boolean(input.isComplaint),
          channel: input.channel,
          notes: input.notes.trim(),
          timeSpentOnSiteSec: elapsedSec,
          privacyConsentAccepted: Boolean(input.privacyConsentAccepted),
          turnstileToken: input.turnstileToken,
          honeypot: input.honeypot,
        });

        if (!res.ok || !res.data?.ok || !res.data.ticketNumber) {
          const errMsg = res.error || res.data?.error || 'Failed saving inquiry to central CRM.';
          const draftId = `DRAFT-${Date.now()}`;
          const draft: UnsyncedPublicDraft = {
            id: draftId,
            name: input.name?.trim() || undefined,
            email: input.email?.trim() || undefined,
            phone: input.phone?.trim() || undefined,
            channel: input.channel,
            isComplaint: Boolean(input.isComplaint),
            selectedServices,
            selectedPlan: planLabel,
            requirements: selectedRequirements,
            notes: input.notes.trim(),
            privacyConsentAccepted: Boolean(input.privacyConsentAccepted),
            timeSpentOnSiteSec: elapsedSec,
            error: errMsg,
            createdAt: new Date().toISOString(),
          };
          const next = [draft, ...unsyncedDrafts].slice(0, 5);
          setUnsyncedDrafts(next);
          writeDrafts(next);
          return { ok: false, error: errMsg, draftSavedId: draftId };
        }

        return {
          ok: true,
          ticketId: res.data.ticketId,
          ticketNumber: res.data.ticketNumber,
          acknowledgementStatus: res.data.acknowledgementStatus,
          acknowledgementError: res.data.acknowledgementError,
        };
      } finally {
        submittingRef.current = false;
      }
    },
    [selectedPlan, selectedRequirements, selectedServices, unsyncedDrafts]
  );

  const retryUnsyncedDraft = useCallback(
    async (draftId: string): Promise<SubmitInquiryResponse> => {
      const draft = unsyncedDrafts.find((d) => d.id === draftId);
      if (!draft) {
        return { ok: false, error: 'Draft not found.' };
      }
      const res = await invokePublicEdgeFunction<{
        ok?: boolean;
        ticketId?: string;
        ticketNumber?: string;
        acknowledgementStatus?: SubmitInquiryResponse['acknowledgementStatus'];
        acknowledgementError?: string;
        error?: string;
      }>('public-intake', {
        name: draft.name,
        email: draft.email,
        phone: draft.phone,
        selectedServices: draft.selectedServices,
        selectedPlan: draft.selectedPlan,
        requirements: draft.requirements,
        isComplaint: draft.isComplaint,
        channel: draft.channel,
        notes: draft.notes,
        privacyConsentAccepted: draft.privacyConsentAccepted,
        timeSpentOnSiteSec: draft.timeSpentOnSiteSec,
      });

      if (res.ok && res.data?.ok && res.data.ticketNumber) {
        const remaining = unsyncedDrafts.filter((d) => d.id !== draftId);
        setUnsyncedDrafts(remaining);
        writeDrafts(remaining);
        return {
          ok: true,
          ticketId: res.data.ticketId,
          ticketNumber: res.data.ticketNumber,
          acknowledgementStatus: res.data.acknowledgementStatus,
          acknowledgementError: res.data.acknowledgementError,
        };
      }

      return {
        ok: false,
        error: res.error || res.data?.error || 'Retry failed.',
      };
    },
    [unsyncedDrafts]
  );

  const discardUnsyncedDraft = useCallback(
    (draftId: string) => {
      const remaining = unsyncedDrafts.filter((d) => d.id !== draftId);
      setUnsyncedDrafts(remaining);
      writeDrafts(remaining);
    },
    [unsyncedDrafts]
  );

  const trackAdImpression = useCallback((adId: string) => {
    if (!supabase || !isSupabaseConfigured) return;
    void supabase.rpc('increment_ad_metric', { p_ad_id: adId, p_kind: 'impression' });
  }, []);

  const trackAdClick = useCallback((adId: string) => {
    if (!supabase || !isSupabaseConfigured) return;
    void supabase.rpc('increment_ad_metric', { p_ad_id: adId, p_kind: 'click' });
  }, []);

  const dept = DEFAULT_ADMIN_CONFIG.departments[subdomain] || DEFAULT_ADMIN_CONFIG.departments.main;

  const reviewAnalytics = useMemo(
    () =>
      computeReviewAnalytics(reviews, {
        totalVisitors: Math.max(reviews.length, 1),
        totalFeedbacks: reviews.length,
        totalLeads: 0,
        autoRepliesSent: 0,
        totalTimeSpentSec: 0,
        avgTimeSpentSec: 0,
        lastVisitorAt: '',
      }),
    [reviews]
  );

  const value: PublicContextValue = {
    subdomain,
    brandName: DEFAULT_ADMIN_CONFIG.brandName,
    primaryDomain: DEFAULT_ADMIN_CONFIG.primaryDomain,
    departmentEmail: dept.email,
    departmentWhatsApp: dept.whatsappNumber,
    isBackendConfigured: isSupabaseConfigured,
    timeSpentSec,
    selectedServices,
    toggleService,
    selectedRequirements,
    toggleRequirement,
    selectedPlan,
    setSelectedPlan,
    inquiryModalMode,
    openEmailInquiry,
    openWhatsAppInquiry,
    closeInquiry,
    reviews,
    reviewAnalytics,
    activeAds: ads,
    oneMinutePopupShown,
    markOneMinutePopupShown,
    unsyncedDrafts,
    retryUnsyncedDraft,
    discardUnsyncedDraft,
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
