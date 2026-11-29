import type { FC } from 'react';
import { Mail, LifeBuoy } from 'lucide-react';
import { EminenceProvider, useEminence } from './context/EminenceContext';
import { EminenceNavbar } from './components/eminence/EminenceNavbar';
import { EminenceHero } from './components/eminence/EminenceHero';
import { EminenceServices } from './components/eminence/EminenceServices';
import { EminenceBrands } from './components/eminence/EminenceBrands';
import { EminenceAbout } from './components/eminence/EminenceAbout';
import { EminenceScopes } from './components/eminence/EminenceScopes';
import { EminenceFeedback } from './components/eminence/EminenceFeedback';
import { EminenceFaq } from './components/eminence/EminenceFaq';
import { EminenceContactSection } from './components/eminence/EminenceContactSection';
import { EminenceFooter } from './components/eminence/EminenceFooter';
import { EminenceQuickModal } from './components/eminence/EminenceQuickModal';
import { EminenceFeedbackModal } from './components/eminence/EminenceFeedbackModal';
import { EminenceSupportPortal } from './components/eminence/EminenceSupportPortal';
import { getInitialPortal } from './utils/portalRouting';

const EminenceMainContent: FC = () => {
  const { openQuickModal, selectedServices } = useEminence();
  const initialPortal = getInitialPortal();

  if (initialPortal === 'support') {
    return (
      <EminenceSupportPortal
        onBackToMain={() => {
          window.location.href = './';
        }}
      />
    );
  }

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050507] text-white font-sans selection:bg-white selection:text-black">
      <EminenceNavbar onNavigateSection={handleScrollTo} />

      <main className="flex-1 pb-20 sm:pb-0">
        <EminenceHero onScrollTo={handleScrollTo} />
        <EminenceServices />
        <EminenceBrands />
        <EminenceAbout />
        <EminenceScopes />
        <EminenceFeedback />
        <EminenceFaq />
        <EminenceContactSection />
      </main>

      <EminenceFooter onNavigateSection={handleScrollTo} />

      <EminenceQuickModal />
      <EminenceFeedbackModal />

      {/* Mobile Sticky Bottom Quick Action Bar (Easy Access) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 px-3 py-2.5 bg-zinc-950/95 backdrop-blur-xl border-t border-white/15 flex items-center gap-2">
        <button
          type="button"
          onClick={() => openQuickModal('inquiry')}
          className="flex-1 py-2.5 px-3 rounded-full bg-white text-black font-black text-xs flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>
            {selectedServices.length > 0
              ? `Gmail (${selectedServices.length})`
              : 'Send Gmail'}
          </span>
        </button>

        <a
          href="./support.html"
          className="py-2.5 px-4 rounded-full bg-zinc-900 border border-white/15 text-white font-bold text-xs flex items-center justify-center space-x-1.5"
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>Support</span>
        </a>
      </div>
    </div>
  );
};

export function App() {
  return (
    <EminenceProvider>
      <EminenceMainContent />
    </EminenceProvider>
  );
}

export default App;
