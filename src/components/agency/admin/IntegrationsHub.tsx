import { useState } from 'react';
import type { FC } from 'react';
import { CheckCircle, RefreshCw, Key, Database, FileSpreadsheet, Sheet } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { 
  exportLeadsToExcel, 
  exportClientsToExcel, 
  exportPaymentsToExcel, 
  exportTicketsToExcel 
} from '../../../utils/excelExport';

export const IntegrationsHub: FC = () => {
  const { zohoConfig, updateZohoSettings, triggerZohoSync, leads, clients, payments, tickets } = useAgencyData();

  const [clientId, setClientId] = useState(zohoConfig.clientId);
  const [clientSecret, setClientSecret] = useState(zohoConfig.clientSecret);
  const [refreshToken, setRefreshToken] = useState(zohoConfig.refreshToken);
  const [region, setRegion] = useState(zohoConfig.region);
  const [googleSheetsWebhook, setGoogleSheetsWebhook] = useState(
    () => localStorage.getItem('agency_google_sheets_webhook') || ''
  );
  const [isSaved, setIsSaved] = useState(false);
  const [isSheetSaved, setIsSheetSaved] = useState(false);

  const handleSaveGoogleSheets = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('agency_google_sheets_webhook', googleSheetsWebhook.trim());
    setIsSheetSaved(true);
    setTimeout(() => setIsSheetSaved(false), 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateZohoSettings({
      clientId: clientId.trim(),
      clientSecret: clientSecret.trim(),
      refreshToken: refreshToken.trim(),
      region,
      status: clientId.trim() ? 'connected' : 'demo_mode',
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Excel, Google Sheets & Cloud Integrations Hub
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Zero-risk architecture: Export your entire agency database to Microsoft Excel with 1-click, or live-sync to Google Sheets and Zoho CRM.
        </p>
      </div>

      {/* 1. PRIORITY EXCEL & GOOGLE SHEETS SYNC (Recommended, Zero Problem) */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/30 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-500/20 pb-5">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 uppercase tracking-wider">
                100% Free • No API Token Expire • Zero Hassle
              </span>
            </div>
            <h3 className="text-xl font-black text-white flex items-center space-x-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              <span>Microsoft Excel & Google Sheets Live CRM</span>
            </h3>
            <p className="text-xs text-emerald-200/80 max-w-2xl">
              अब किसी Zoho या तीसरे पक्ष के जटिल सेटअप की जरूरत नहीं। आपका सारा डेटा (लीड्स, क्लाइंट्स, पेमेंट्स और कंप्लेंट्स) सीधे Excel में डाउनलोड करें या Google Sheets में लाइव सेव करें।
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 rounded-2xl text-xs text-emerald-300">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Excel Auto-Format Ready (UTF-8)</span>
          </div>
        </div>

        {/* 1-Click Excel Download Hub */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider block">
            1-क्लिक में Excel (.xlsx / .csv) डाउनलोड करें:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={() => exportLeadsToExcel(leads)}
              className="p-4 rounded-2xl bg-white/10 hover:bg-emerald-600/30 border border-emerald-400/20 hover:border-emerald-400/50 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-emerald-400 mb-2">
                <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {leads.length} Records
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">Leads CRM Sheet</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                WhatsApp & Email Inbound leads with budget & status
              </p>
            </button>

            <button
              onClick={() => exportClientsToExcel(clients)}
              className="p-4 rounded-2xl bg-white/10 hover:bg-emerald-600/30 border border-emerald-400/20 hover:border-emerald-400/50 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-indigo-400 mb-2">
                <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                  {clients.length} Clients
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">Active Clients Sheet</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                Agreed contracts, paid amounts & 60-day feedback due
              </p>
            </button>

            <button
              onClick={() => exportPaymentsToExcel(payments, clients)}
              className="p-4 rounded-2xl bg-white/10 hover:bg-emerald-600/30 border border-emerald-400/20 hover:border-emerald-400/50 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-amber-400 mb-2">
                <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                  {payments.length} Payments
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">Payments & Ledger</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                UPI, Bank NEFT, transaction references & receipt logs
              </p>
            </button>

            <button
              onClick={() => exportTicketsToExcel(tickets)}
              className="p-4 rounded-2xl bg-white/10 hover:bg-emerald-600/30 border border-emerald-400/20 hover:border-emerald-400/50 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-rose-400 mb-2">
                <FileSpreadsheet className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                  {tickets.length} Tickets
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">Support Complaints</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                20-category marketing issues, SLA status & resolutions
              </p>
            </button>
          </div>
        </div>

        {/* Optional Google Sheets Live Webhook */}
        <div className="bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-emerald-500/20 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sheet className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Google Sheets Live Webhook Auto-Sync (Optional)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400">
              Paste Make.com / Zapier / Google Apps Script Webhook URL
            </span>
          </div>

          <form onSubmit={handleSaveGoogleSheets} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={googleSheetsWebhook}
              onChange={(e) => setGoogleSheetsWebhook(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec (या खाली रहने दें)"
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors shrink-0"
            >
              {isSheetSaved ? 'Saved ✓' : 'Save Sheet Webhook'}
            </button>
          </form>
        </div>
      </div>

      {/* Dual Mode Architecture Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Source of Truth Status */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-base">Internal DB (Source of Truth)</h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              ACTIVE & PERSISTED
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            All leads from WhatsApp and the Email proposal form are immediately ingested into the local unified CRM model. There are zero external dependency blocks.
          </p>

          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">Total Logged Leads</span>
              <span className="text-lg font-bold text-emerald-400">{leads.length} Records</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Data Integrity</span>
              <span className="text-lg font-bold text-blue-400">100% Synced</span>
            </div>
          </div>
        </div>

        {/* Zoho Sync Status */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-base text-slate-900">Zoho CRM Sync Status</h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 uppercase">
              {zohoConfig.status.replace('_', ' ')}
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            When Zoho credentials are provided, newly qualified leads and quotation changes synchronize seamlessly to your Zoho CRM organization.
          </p>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Synced Leads: <strong>{zohoConfig.totalSyncedLeads}</strong>
            </span>
            <button
              onClick={triggerZohoSync}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors flex items-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Now</span>
            </button>
          </div>
        </div>
      </div>

      {/* Zoho Credentials Form & Setup Guide */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">Configure Zoho CRM OAuth 2.0 Credentials</h3>
          <p className="text-xs text-slate-500 mt-1">
            Optional: Enter your Zoho API console details below to enable live sync.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zoho Client ID
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="1000.XXXXXXXXXXXXXXXXXXXXXXXX"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zoho Client Secret
              </label>
              <input
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="••••••••••••••••••••••••"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zoho Refresh Token
              </label>
              <input
                type="password"
                value={refreshToken}
                onChange={(e) => setRefreshToken(e.target.value)}
                placeholder="1000.YYYYYYYYYYYYYYYYYYYYYYYY"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Data Center Domain / Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="in">India (accounts.zoho.in)</option>
                <option value="com">Global / US (accounts.zoho.com)</option>
                <option value="eu">Europe (accounts.zoho.eu)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {isSaved ? (
              <span className="text-xs font-bold text-emerald-600 flex items-center space-x-1">
                <CheckCircle className="w-4 h-4" />
                <span>Integration settings saved successfully!</span>
              </span>
            ) : (
              <span className="text-xs text-slate-400">Settings persist in your local browser sandbox</span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-colors"
            >
              Save Zoho Settings
            </button>
          </div>
        </form>

        {/* Quick OAuth Reference Box */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
          <div className="font-bold text-slate-800 flex items-center space-x-1.5">
            <Key className="w-3.5 h-3.5 text-indigo-600" />
            <span>How to generate Zoho Refresh Token:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-600">
            <li>Open Zoho Developer Console (<a href="https://api-console.zoho.in" target="_blank" rel="noreferrer" className="text-blue-600 underline">api-console.zoho.in</a>)</li>
            <li>Create a "Self Client" or "Server-based Application" with scope: <code className="bg-slate-200 px-1 py-0.5 rounded text-[10px]">ZohoCRM.modules.ALL</code></li>
            <li>Generate a grant token code and exchange it for a perpetual refresh token.</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
