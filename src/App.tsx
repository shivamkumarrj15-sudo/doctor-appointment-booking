import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { AgencyDataProvider } from './context/AgencyDataContext';
import { ThemeLanguageProvider, useThemeLanguage } from './context/ThemeLanguageContext';
import type { Lead, Client } from './types/agency';
import { getInitialPortal, setPortalUrl } from './utils/portalRouting';
import type { PortalType } from './utils/portalRouting';

// Public Components (Clean, High-Trust, Psychology-Backed)
import { PublicNavbar } from './components/agency/public/PublicNavbar';
import { PublicHero } from './components/agency/public/PublicHero';
import { PublicServices } from './components/agency/public/PublicServices';
import { PublicPricing } from './components/agency/public/PublicPricing';
import { PublicReviews } from './components/agency/public/PublicReviews';
import { PublicFooter } from './components/agency/public/PublicFooter';
import { CommunicationHub } from './components/agency/public/CommunicationHub';
import { MarqueeTicker } from './components/agency/public/MarqueeTicker';
import { AiSeoScanner } from './components/agency/public/AiSeoScanner';
import { BentoShowcase } from './components/agency/public/BentoShowcase';
import { PublicFaq } from './components/agency/public/PublicFaq';

// Customer Support Subdomain Portal
import { SupportPortal } from './components/agency/support/SupportPortal';

// Admin Operations Desk (PIN-Protected & Isolated CRM)
import { AdminNavbar } from './components/agency/admin/AdminNavbar';
import type { AdminTab } from './components/agency/admin/AdminNavbar';
import { AdminOverview } from './components/agency/admin/AdminOverview';
import { CRM1Leads } from './components/agency/admin/CRM1Leads';
import { CRM2Clients } from './components/agency/admin/CRM2Clients';
import { CRM3Team } from './components/agency/admin/CRM3Team';
import { CRMAppointments } from './components/agency/admin/CRMAppointments';
import { SupportDesk } from './components/agency/admin/SupportDesk';
import { BillingTracker } from './components/agency/admin/BillingTracker';
import { FeedbackManager } from './components/agency/admin/FeedbackManager';
import { IntegrationsHub } from './components/agency/admin/IntegrationsHub';
import { AdminAuthGate } from './components/agency/admin/AdminAuthGate';

// Modals
import { WhatsAppLeadModal } from './components/agency/modals/WhatsAppLeadModal';
import { EmailLeadModal } from './components/agency/modals/EmailLeadModal';
import { SubmitReviewModal } from './components/agency/modals/SubmitReviewModal';
import { CommercialApprovalModal } from './components/agency/modals/CommercialApprovalModal';
import { RecordPaymentModal } from './components/agency/modals/RecordPaymentModal';
import { FreeAuditPopup } from './components/agency/modals/FreeAuditPopup';
import { AppointmentModal } from './components/agency/modals/AppointmentModal';
import { CallBackModal } from './components/agency/modals/CallBackModal';
import { VerticalStickyDock } from './components/agency/public/VerticalStickyDock';
import { SubdomainSwitcher } from './components/agency/public/SubdomainSwitcher';
import { MessageSquare } from 'lucide-react';

const AgencyAppContent: FC = () => {
  const { theme } = useThemeLanguage();

  // Portal Routing: 'public' | 'admin' | 'support'
  const [activePortal, setActivePortal] = useState<PortalType>(getInitialPortal());
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('overview');

  // Modals State
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [isCallBackOpen, setIsCallBackOpen] = useState(false);
  const [isSubmitReviewOpen, setIsSubmitReviewOpen] = useState(false);
  const [commercialLead, setCommercialLead] = useState<Lead | null>(null);
  const [paymentClient, setPaymentClient] = useState<Client | null>(null);

  // Auto-captured Service / Package for Modals & Funnels
  const [modalService, setModalService] = useState<string>('Local SEO & Google Business Profile');
  const [modalPackage, setModalPackage] = useState<string>('Growth Performance Pro (₹19,999/mo)');

  // Sync portal changes to URL
  const handleSwitchPortal = (portal: PortalType) => {
    setActivePortal(portal);
    setPortalUrl(portal);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setActivePortal(getInitialPortal());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenWhatsApp = (service?: string, pkg?: string) => {
    if (service) setModalService(service);
    if (pkg) setModalPackage(pkg);
    setIsWhatsAppModalOpen(true);
  };

  const handleOpenEmail = (service?: string, pkg?: string) => {
    if (service) setModalService(service);
    if (pkg) setModalPackage(pkg);
    setIsEmailModalOpen(true);
  };

  const handleScrollToSection = (sectionId: string) => {
    if (activePortal !== 'public') {
      handleSwitchPortal('public');
    }
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-amber-500 selection:text-black transition-colors ${
      theme === 'dark' ? 'bg-[#0A0B0E] text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Demo Subdomain Switcher (Instant 1-Click Access for Client & Operations) */}
      <SubdomainSwitcher
        activePortal={activePortal}
        onSwitchPortal={handleSwitchPortal}
      />

      {/* 1. PUBLIC WEBSITE PORTAL (Clean Client Experience, No Admin Links Exposed) */}
      {activePortal === 'public' && (
        <>
          <PublicNavbar
            onOpenWhatsAppModal={handleOpenWhatsApp}
            onOpenEmailModal={handleOpenEmail}
            onNavigateSection={handleScrollToSection}
          />

          <main className="flex-1 pb-20 sm:pb-0">
            {/* Section 1: Hero & Value Proposition */}
            <div id="hero">
              <PublicHero
                onOpenWhatsAppModal={handleOpenWhatsApp}
                onOpenEmailModal={handleOpenEmail}
              />
            </div>

            {/* Continuous Horizontal Marquee Bar */}
            <MarqueeTicker />

            {/* Section 2: Services Overview */}
            <div id="services">
              <PublicServices
                onOpenWhatsApp={(serviceName) => {
                  setModalService(serviceName);
                  handleOpenWhatsApp(serviceName);
                }}
                onOpenEmail={(serviceName) => {
                  setModalService(serviceName);
                  handleOpenEmail(serviceName);
                }}
              />
            </div>

            {/* Section 3: Pricing Plans & Retainers (Placed at 3rd section as requested) */}
            <div id="packages">
              <PublicPricing
                onOpenWhatsApp={(pkgName) => handleOpenWhatsApp(undefined, pkgName)}
                onOpenEmail={(pkgName) => handleOpenEmail(undefined, pkgName)}
                onSelectPlan={(pkgName) => setModalPackage(pkgName)}
                selectedPackageName={modalPackage}
              />
            </div>

            {/* Section 4: Interactive Live AI SEO & Keyword Audit Scanner */}
            <div id="ai-seo-scanner">
              <AiSeoScanner
                onOpenWhatsAppModal={handleOpenWhatsApp}
              />
            </div>

            {/* Section 5: Bento Grid Infrastructure & Real Client Case Studies */}
            <div id="bento-showcase">
              <BentoShowcase
                onOpenWhatsApp={() => handleOpenWhatsApp()}
              />
            </div>

            {/* Section 6: Verified Client Reviews & Trust */}
            <div id="reviews">
              <PublicReviews
                onOpenSubmitReview={() => setIsSubmitReviewOpen(true)}
              />
            </div>

            {/* Section 7: 4-Way Instant Action Hub (Top 2: Consultations | Bottom 2: Support) */}
            <div id="communication-hub">
              <CommunicationHub
                onOpenWhatsAppOrder={handleOpenWhatsApp}
                onOpenEmailOrder={handleOpenEmail}
                onNavigateToSupportPortal={() => handleSwitchPortal('support')}
              />
            </div>

            {/* Section 8: Agency Builder Mindset & Collapsible FAQ Accordion */}
            <div id="faq">
              <PublicFaq />
            </div>
          </main>

          <PublicFooter
            onNavigatePortal={handleSwitchPortal}
            onNavigateSection={handleScrollToSection}
          />

          {/* 8-Second Automatic Free Website & AI SEO Audit Popup */}
          <FreeAuditPopup />

          {/* Right-Hand Vertical Sticky Dock (Animated Style for WhatsApp, Callback, Appointment) */}
          <VerticalStickyDock
            onOpenAppointment={() => setIsAppointmentOpen(true)}
            onOpenCallBack={() => setIsCallBackOpen(true)}
            onOpenWhatsApp={() => handleOpenWhatsApp()}
          />

          {/* Floating WhatsApp Action Trigger for Visitors */}
          <div className="fixed bottom-6 right-6 z-40 hidden sm:block">
            <button
              onClick={() => handleOpenWhatsApp()}
              className="p-3.5 sm:px-5 sm:py-3.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-black text-xs sm:text-sm shadow-xl shadow-amber-500/30 flex items-center space-x-2 transition-transform hover:scale-105 cursor-pointer relative"
              title="Consult on WhatsApp"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <MessageSquare className="w-5 h-5 fill-black" />
              <span className="hidden sm:inline">WhatsApp Consult</span>
            </button>
          </div>
        </>
      )}

      {/* 2. CUSTOMER SUPPORT SUBDOMAIN PORTAL */}
      {activePortal === 'support' && (
        <SupportPortal onBackToMain={() => handleSwitchPortal('public')} />
      )}

      {/* 3. ADMIN OPERATIONS DESK (PIN-Protected & Isolated CRM Desk) */}
      {activePortal === 'admin' && (
        <AdminAuthGate onBackToPublic={() => handleSwitchPortal('public')}>
          <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
            <AdminNavbar
              activeTab={activeAdminTab}
              onSelectTab={setActiveAdminTab}
              onSwitchToPublic={() => handleSwitchPortal('public')}
            />

            <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
              {activeAdminTab === 'overview' && (
                <AdminOverview
                  onNavigateTab={setActiveAdminTab}
                  onOpenCommercialModal={(lead) => setCommercialLead(lead)}
                />
              )}

              {activeAdminTab === 'crm1_leads' && (
                <CRM1Leads
                  onOpenCommercialModal={(lead) => setCommercialLead(lead)}
                />
              )}

              {activeAdminTab === 'crm2_clients' && (
                <CRM2Clients
                  onOpenPaymentModal={(client) => setPaymentClient(client)}
                />
              )}

              {activeAdminTab === 'crm3_team' && <CRM3Team />}

              {activeAdminTab === 'appointments' && <CRMAppointments />}

              {activeAdminTab === 'support' && <SupportDesk />}

              {activeAdminTab === 'billing' && <BillingTracker />}

              {activeAdminTab === 'feedback' && <FeedbackManager />}

              {activeAdminTab === 'integrations' && <IntegrationsHub />}
            </main>
          </div>
        </AdminAuthGate>
      )}

      {/* Modals Accessible in all contexts with Auto-Captured Service & Package */}
      <WhatsAppLeadModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        defaultService={modalService}
        defaultPackage={modalPackage}
      />

      <EmailLeadModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        defaultService={modalService}
        defaultPackage={modalPackage}
      />

      <SubmitReviewModal
        isOpen={isSubmitReviewOpen}
        onClose={() => setIsSubmitReviewOpen(false)}
      />

      <CommercialApprovalModal
        lead={commercialLead}
        isOpen={!!commercialLead}
        onClose={() => setCommercialLead(null)}
      />

      <RecordPaymentModal
        client={paymentClient}
        isOpen={!!paymentClient}
        onClose={() => setPaymentClient(null)}
      />

      <AppointmentModal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
        defaultService={modalService}
        defaultPackage={modalPackage}
      />

      <CallBackModal
        isOpen={isCallBackOpen}
        onClose={() => setIsCallBackOpen(false)}
        defaultService={modalService}
        defaultPackage={modalPackage}
      />
    </div>
  );
};

export function App() {
  return (
    <ThemeLanguageProvider>
      <AgencyDataProvider>
        <AgencyAppContent />
      </AgencyDataProvider>
    </ThemeLanguageProvider>
  );
}

export default App;
