import type { FC } from 'react';
import { AgencyDataProvider } from './context/AgencyDataContext';
import { ThemeLanguageProvider } from './context/ThemeLanguageContext';
import { SupportPortal } from './components/agency/support/SupportPortal';

const SupportAppContent: FC = () => {
  const handleBackToMain = () => {
    window.location.href = './';
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-white font-sans selection:bg-amber-500 selection:text-black">
      <SupportPortal onBackToMain={handleBackToMain} />
    </div>
  );
};

export function SupportApp() {
  return (
    <ThemeLanguageProvider>
      <AgencyDataProvider>
        <SupportAppContent />
      </AgencyDataProvider>
    </ThemeLanguageProvider>
  );
}

export default SupportApp;
