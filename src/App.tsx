import { useState } from 'react';
import { AgencyNavbar } from './components/agency/AgencyNavbar';
import type { SimplePageId } from './components/agency/AgencyNavbar';
import { BookPlanPage } from './components/agency/pages/BookPlanPage';
import { LocationPage } from './components/agency/pages/LocationPage';
import { AgencyFooter } from './components/agency/AgencyFooter';
import { FloatingWhatsAppCTA } from './components/agency/FloatingWhatsAppCTA';

export function App() {
  const [activePage, setActivePage] = useState<SimplePageId>('book');
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'growth' | 'ecommerce'>('growth');

  const handleNavigate = (page: SimplePageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* 1. Header & Navigation (2 Tabs + WhatsApp CTA) */}
      <AgencyNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      {/* 2. Main Page Render */}
      <main className="flex-1">
        {activePage === 'book' && (
          <BookPlanPage
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
            onNavigateToLocation={() => handleNavigate('location')}
          />
        )}
        {activePage === 'location' && (
          <LocationPage onBackToBooking={() => handleNavigate('book')} />
        )}
      </main>

      {/* 3. Footer */}
      <AgencyFooter onNavigate={handleNavigate} />

      {/* 4. Floating WhatsApp CTA Badge */}
      <FloatingWhatsAppCTA />
    </div>
  );
}

export default App;
