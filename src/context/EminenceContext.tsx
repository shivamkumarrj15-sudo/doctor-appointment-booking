import { createContext, useContext, useState } from 'react';
import type { FC, ReactNode } from 'react';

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
}

const EminenceContext = createContext<EminenceContextType | undefined>(undefined);

export const EminenceProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedScope, setSelectedScope] = useState<SelectedScope | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string>('general-info');
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'inquiry' | 'support'>('inquiry');

  const toggleService = (title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
    // Automatically move problem context to project inquiry if services are chosen
    if (selectedProblemId === 'general-info') {
      setSelectedProblemId('new-project');
    }
  };

  const openQuickModal = (mode: 'inquiry' | 'support' = 'inquiry') => {
    setModalMode(mode);
    if (mode === 'support' && (selectedProblemId === 'general-info' || selectedProblemId === 'new-project')) {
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
