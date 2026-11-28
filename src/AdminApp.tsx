import { useState } from 'react';
import type { FC } from 'react';
import { AgencyDataProvider } from './context/AgencyDataContext';
import { ThemeLanguageProvider } from './context/ThemeLanguageContext';
import { AdminAuthGate } from './components/agency/admin/AdminAuthGate';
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
import { CommercialApprovalModal } from './components/agency/modals/CommercialApprovalModal';
import { RecordPaymentModal } from './components/agency/modals/RecordPaymentModal';
import type { Lead, Client } from './types/agency';

const AdminAppContent: FC = () => {
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('overview');
  const [commercialLead, setCommercialLead] = useState<Lead | null>(null);
  const [paymentClient, setPaymentClient] = useState<Client | null>(null);

  const handleReturnToMain = () => {
    window.location.href = './';
  };

  return (
    <AdminAuthGate onBackToPublic={handleReturnToMain}>
      <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900 font-sans">
        <AdminNavbar
          activeTab={activeAdminTab}
          onSelectTab={setActiveAdminTab}
          onSwitchToPublic={handleReturnToMain}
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
      </div>
    </AdminAuthGate>
  );
};

export function AdminApp() {
  return (
    <ThemeLanguageProvider>
      <AgencyDataProvider>
        <AdminAppContent />
      </AgencyDataProvider>
    </ThemeLanguageProvider>
  );
}

export default AdminApp;
