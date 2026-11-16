import { useState, useEffect } from 'react';
import { AgencyNavbar } from './components/agency/AgencyNavbar';
import type { PageId } from './components/agency/AgencyNavbar';
import { HomePage } from './components/agency/pages/HomePage';
import { ServicesPage } from './components/agency/pages/ServicesPage';
import { PortfolioPage } from './components/agency/pages/PortfolioPage';
import { PricingPage } from './components/agency/pages/PricingPage';
import { ContactPage } from './components/agency/pages/ContactPage';
import { AgencyFooter } from './components/agency/AgencyFooter';
import { FloatingWhatsAppCTA } from './components/agency/FloatingWhatsAppCTA';
import { AuditModal } from './components/agency/AuditModal';
import { recordEvent, getOrCreateSessionId } from './services/analytics';

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [auditModalOpen, setAuditModalOpen] = useState<boolean>(false);

  // Initialize analytics session once
  useEffect(() => {
    try {
      getOrCreateSessionId();
      recordEvent('page_view', {
        source_page: activePage,
      });
    } catch {
      // Graceful fallback
    }
  }, [activePage]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* 1. Header & Navigation */}
      <AgencyNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenAuditModal={() => setAuditModalOpen(true)}
      />

      {/* 2. Main Page Render */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenAuditModal={() => setAuditModalOpen(true)}
          />
        )}
        {activePage === 'services' && (
          <ServicesPage
            onNavigate={handleNavigate}
            onOpenAuditModal={() => setAuditModalOpen(true)}
          />
        )}
        {activePage === 'portfolio' && (
          <PortfolioPage onNavigate={handleNavigate} />
        )}
        {activePage === 'pricing' && (
          <PricingPage
            onNavigate={handleNavigate}
            onOpenAuditModal={() => setAuditModalOpen(true)}
          />
        )}
        {activePage === 'contact' && <ContactPage />}
      </main>

      {/* 3. Footer */}
      <AgencyFooter
        onNavigate={handleNavigate}
        onOpenAuditModal={() => setAuditModalOpen(true)}
      />

      {/* 4. Floating WhatsApp CTA Badge */}
      <FloatingWhatsAppCTA />

      {/* 5. Free 10-Minute Audit Modal */}
      <AuditModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
      />
    </div>
  );
}

export default App;
