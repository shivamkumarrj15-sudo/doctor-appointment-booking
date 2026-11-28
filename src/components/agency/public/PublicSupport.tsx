import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { 
  LifeBuoy, 
  CheckCircle, 
  Phone, 
  Clock, 
  AlertCircle, 
  MessageSquare, 
  Mail, 
  ShieldCheck,
  Send
} from 'lucide-react';
import type { TicketCategory } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { SUPPORT_CATEGORIES, AGENCY_CONFIG } from '../../../config/agencyData';

export const PublicSupport: FC = () => {
  const { submitSupportTicket } = useAgencyData();

  const [customerName, setCustomerName] = useState('');
  const [contactMethod, setContactMethod] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [customerType, setCustomerType] = useState<'active_client' | 'prospect' | 'past_client'>('active_client');
  const [issueCategory, setIssueCategory] = useState<TicketCategory>(SUPPORT_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [generatedTicketId, setGeneratedTicketId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) {
      setError(`Please provide your ${contactMethod === 'whatsapp' ? 'WhatsApp phone number' : 'email address'}.`);
      return;
    }
    if (!description.trim()) {
      setError('Please provide a brief description of the issue or request.');
      return;
    }
    setError('');

    const res = submitSupportTicket({
      customerName: customerName.trim() || 'Anonymous Client',
      contactMethod,
      contactValue: contactValue.trim(),
      customerType,
      issueCategory,
      description: description.trim(),
    });

    setGeneratedTicketId(res.ticketId);
  };

  const handleReset = () => {
    setGeneratedTicketId(null);
    setCustomerName('');
    setContactValue('');
    setDescription('');
    setError('');
  };

  return (
    <section id="support" className="py-16 sm:py-24 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Dedicated Customer Care & Issue Resolution</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Client Support Desk & Ticket Intake
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Having an issue with Google Ads, Meta account review, SEO drop, or website downtime? Raise a prioritized ticket directly into our Admin Support Desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Helplines and SLA Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-xl space-y-5">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Priority Client Helpline</h3>
                  <p className="text-xs text-slate-300">Direct line to Senior Operations Team</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-xs">Direct Call & WhatsApp:</span>
                  <a
                    href={`tel:${AGENCY_CONFIG.phone}`}
                    className="font-mono font-bold text-emerald-400 hover:underline"
                  >
                    {AGENCY_CONFIG.phoneFormatted}
                  </a>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-xs">Support Email:</span>
                  <a
                    href={`mailto:${AGENCY_CONFIG.supportEmail}`}
                    className="font-mono text-xs font-semibold text-blue-300 hover:underline"
                  >
                    {AGENCY_CONFIG.supportEmail}
                  </a>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-400">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span>Support Hours: {AGENCY_CONFIG.workingHours}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Critical Website Down SLA: Response within 30 minutes</span>
                </div>
              </div>
            </div>

            {/* Office Physical Verification Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 text-xs text-slate-700">
              <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <span>Physical Agency Office in Sri Ganganagar</span>
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Clients are always welcome for in-person campaign review sessions at:
                <br />
                <strong className="text-slate-800">{AGENCY_CONFIG.address}</strong>
              </p>
              <div className="text-[11px] text-slate-500">
                Near Kedar Chowk, Purani Abadi Landmark.
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Ticket Generator Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8">
            {generatedTicketId ? (
              <div className="py-8 text-center space-y-4 animate-fadeIn">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">Support Ticket Generated!</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Your ticket has been logged directly into our Agency Support Queue. Our designated technical specialist has been notified.
                </p>

                <div className="inline-block px-5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl font-mono text-lg font-bold text-emerald-800 shadow-xs">
                  {generatedTicketId}
                </div>

                <div className="text-xs text-slate-500 max-w-sm mx-auto">
                  Please mention this Ticket ID whenever you message or call our support line for instant status updates.
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${AGENCY_CONFIG.whatsappIntl}?text=${encodeURIComponent(`Hi Support Team, I just submitted ticket ${generatedTicketId}. Please check my issue.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center space-x-2"
                  >
                    <MessageSquare className="w-4 h-4 fill-white" />
                    <span>Send Ticket to WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs"
                  >
                    Raise Another Issue
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-bold text-slate-900">Raise a Support Ticket</h3>
                  <p className="text-xs text-slate-500">Pick from our 20 specialized issue categories</p>
                </div>

                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Name & Relationship */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Name or Business Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Apex Hospital / Vikram"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Status</label>
                    <select
                      value={customerType}
                      onChange={(e) => setCustomerType(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active_client">Active Retainer Client</option>
                      <option value="prospect">New Prospect / In Negotiation</option>
                      <option value="past_client">Past Client / Website Maintenance</option>
                    </select>
                  </div>
                </div>

                {/* Contact Method Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    How Should We Update You?
                  </label>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <button
                      type="button"
                      onClick={() => setContactMethod('whatsapp')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border transition-all ${
                        contactMethod === 'whatsapp'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Number</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setContactMethod('email')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border transition-all ${
                        contactMethod === 'email'
                          ? 'bg-blue-50 border-blue-500 text-blue-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email Address</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={contactValue}
                    onChange={(e) => setContactValue(e.target.value)}
                    placeholder={
                      contactMethod === 'whatsapp'
                        ? 'Enter 10-digit WhatsApp number (e.g. 98290 12345)'
                        : 'Enter your email (e.g. contact@business.com)'
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* 20 Issue Categories Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Issue Category (20 Pre-configured Categories) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value as TicketCategory)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {SUPPORT_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        [{cat.department}] — {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Explain The Problem / Exact URL / Error Details <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide details (e.g. Meta Ads campaign #3 stopped receiving impressions today, error says ad creative review pending...)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Submit Ticket */}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Generate Support Ticket (SUP-2026-XXXXXX)</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
