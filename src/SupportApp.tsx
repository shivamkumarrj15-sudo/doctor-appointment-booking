import type { FC } from 'react';
import { EminenceProvider } from './context/EminenceContext';
import { EminenceSupportPortal } from './components/eminence/EminenceSupportPortal';

const SupportAppContent: FC = () => {
  const handleBackToMain = () => {
    window.location.href = './';
  };

  return <EminenceSupportPortal onBackToMain={handleBackToMain} />;
};

export function SupportApp() {
  return (
    <EminenceProvider>
      <SupportAppContent />
    </EminenceProvider>
  );
}

export default SupportApp;
