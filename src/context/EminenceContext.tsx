import { createContext, useContext, useState, useEffect } from 'react';
import type { FC, ReactNode } from 'react';
import { SEED_FEEDBACKS } from '../config/eminenceData';
import type { ClientFeedback } from '../config/eminenceData';
import { computeFeedbackMetrics } from '../utils/feedbackMetrics';
import type { FeedbackMetrics } from '../utils/feedbackMetrics';

interface SelectedScope {
  name: string;
  priceTag: string;
}

interface EminenceContextType {
  selectedServices: string[];
  toggleService: (title: string) => void;
  setSelectedServices: (services: string[]) => void;
  selectedScope: SelectedScope | null;
  setSelectedScope: (scope: SelectedScope | null) => void;
  selectedProblemId: string;
  setSelectedProblemId: (id: string) => void;
  isQuickModalOpen: boolean;
  modalMode: 'inquiry' | 'support';
  openQuickModal: (mode?: 'inquiry' | 'support') => void;
  closeQuickModal: () => void;
  clearSelections: () => void;

  // Dynamic Client Feedback State
  feedbacks: ClientFeedback[];
  feedbackMetrics: FeedbackMetrics;
  isFeedbackModalOpen: boolean;
  feedbackTriggerReason: 'returning' | 'duration' | 'manual';
  feedbackInitialRating: number;
  openFeedbackModal: (reason?: 'returning' | 'duration' | 'manual', initialRating?: number) => void;
  closeFeedbackModal: () => void;
  submitFeedback: (input: {
    name: string;
    brandOrRole?: string;
    rating: number;
    recommend: boolean;
    serviceTag?: string;
    message: string;
  }) => ClientFeedback;
  lastAddedFeedbackId: string | null;
}

const FEEDBACK_STORAGE_KEY = 'eminence_client_feedbacks_v1';
const VISIT_COUNT_KEY = 'eminence_visit_count_v1';
const FEEDBACK_SUBMITTED_KEY = 'eminence_feedback_submitted_v1';
const SESSION_ACTIVE_KEY = 'eminence_session_active_v1';

const EminenceContext = createContext<EminenceContextType | undefined>(undefined);

function loadStoredFeedbacks(): ClientFeedback[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed feedbacks
  }
  return SEED_FEEDBACKS;
}

export const EminenceProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedScope, setSelectedScope] = useState<SelectedScope | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string>('general-info');
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'inquiry' | 'support'>('inquiry');

  const [feedbacks, setFeedbacks] = useState<ClientFeedback[]>(loadStoredFeedbacks);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackTriggerReason, setFeedbackTriggerReason] = useState<
    'returning' | 'duration' | 'manual'
  >('manual');
  const [feedbackInitialRating, setFeedbackInitialRating] = useState<number>(5);
  const [lastAddedFeedbackId, setLastAddedFeedbackId] = useState<string | null>(null);

  const feedbackMetrics = computeFeedbackMetrics(feedbacks);

  // Sync feedbacks to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbacks));
    } catch {
      // Ignore storage quota errors
    }
  }, [feedbacks]);

  // Smart Feedback Trigger: Returning Visitor (8s) OR 90-Second (1.5 Min) Active Hold
  useEffect(() => {
    try {
      const alreadySubmitted = localStorage.getItem(FEEDBACK_SUBMITTED_KEY) === 'true';
      if (alreadySubmitted) return undefined;

      const win = window as unknown as {
        __eminenceBootChecked?: boolean;
        __eminenceIsReturning?: boolean;
      };

      if (!win.__eminenceBootChecked) {
        win.__eminenceBootChecked = true;
        const hasSession = sessionStorage.getItem(SESSION_ACTIVE_KEY) === 'true';
        let visitCount = Number(localStorage.getItem(VISIT_COUNT_KEY) || '0');
        win.__eminenceIsReturning = !hasSession && visitCount >= 1;

        if (!hasSession) {
          visitCount += 1;
          localStorage.setItem(VISIT_COUNT_KEY, String(visitCount));
          sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
        }
      }

      let returnTimer: ReturnType<typeof setTimeout> | undefined;
      if (win.__eminenceIsReturning) {
        returnTimer = setTimeout(() => {
          setFeedbackTriggerReason('returning');
          setFeedbackInitialRating(5);
          setIsFeedbackModalOpen(true);
        }, 8000);
      }

      // 1-2 minute hold auto-trigger: 90 seconds (90,000 ms)
      const stayTimer = setTimeout(() => {
        setFeedbackTriggerReason('duration');
        setFeedbackInitialRating(5);
        setIsFeedbackModalOpen(true);
      }, 90 * 1000);

      return () => {
        if (returnTimer) clearTimeout(returnTimer);
        clearTimeout(stayTimer);
      };
    } catch {
      return undefined;
    }
  }, []);

  const toggleService = (title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
    if (selectedProblemId === 'general-info') {
      setSelectedProblemId('new-project');
    }
  };

  const openQuickModal = (mode: 'inquiry' | 'support' = 'inquiry') => {
    setModalMode(mode);
    if (
      mode === 'support' &&
      (selectedProblemId === 'general-info' || selectedProblemId === 'new-project')
    ) {
      setSelectedProblemId('thumbnail-ctr');
    }
    setIsQuickModalOpen(true);
  };

  const closeQuickModal = () => {
    setIsQuickModalOpen(false);
  };

  const clearSelections = () => {
    setSelectedServices([]);
    setSelectedScope(null);
    setSelectedProblemId('general-info');
  };

  const openFeedbackModal = (
    reason: 'returning' | 'duration' | 'manual' = 'manual',
    initialRating = 5
  ) => {
    setFeedbackTriggerReason(reason);
    setFeedbackInitialRating(initialRating);
    setIsFeedbackModalOpen(true);
  };

  const closeFeedbackModal = () => {
    setIsFeedbackModalOpen(false);
  };

  const submitFeedback = (input: {
    name: string;
    brandOrRole?: string;
    rating: number;
    recommend: boolean;
    serviceTag?: string;
    message: string;
  }): ClientFeedback => {
    const newEntry: ClientFeedback = {
      id: `FB-EM-${Math.floor(100 + Math.random() * 900)}`,
      name: input.name.trim() || 'Verified Creator',
      brandOrRole: input.brandOrRole?.trim() || 'Partner Client',
      rating: Math.min(5, Math.max(1, input.rating)),
      recommend: input.recommend,
      serviceTag:
        input.serviceTag?.trim() ||
        (selectedServices.length > 0 ? selectedServices.join(', ') : 'Eminence Agency'),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      isNew: true,
    };

    setFeedbacks((prev) => [newEntry, ...prev]);
    setLastAddedFeedbackId(newEntry.id);
    try {
      localStorage.setItem(FEEDBACK_SUBMITTED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }

    return newEntry;
  };

  return (
    <EminenceContext.Provider
      value={{
        selectedServices,
        toggleService,
        setSelectedServices,
        selectedScope,
        setSelectedScope,
        selectedProblemId,
        setSelectedProblemId,
        isQuickModalOpen,
        modalMode,
        openQuickModal,
        closeQuickModal,
        clearSelections,
        feedbacks,
        feedbackMetrics,
        isFeedbackModalOpen,
        feedbackTriggerReason,
        feedbackInitialRating,
        openFeedbackModal,
        closeFeedbackModal,
        submitFeedback,
        lastAddedFeedbackId,
      }}
    >
      {children}
    </EminenceContext.Provider>
  );
};

export const useEminence = () => {
  const ctx = useContext(EminenceContext);
  if (!ctx) {
    throw new Error('useEminence must be used within EminenceProvider');
  }
  return ctx;
};
