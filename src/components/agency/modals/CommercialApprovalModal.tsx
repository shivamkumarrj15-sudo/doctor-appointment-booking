import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { CheckCircle, X, ShieldAlert, DollarSign, UserCheck, FileText } from 'lucide-react';
import type { Lead, CommercialQuotation } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';

interface CommercialApprovalModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CommercialApprovalModal: FC<CommercialApprovalModalProps> = ({
  lead,
  isOpen,
  onClose,
}) => {
  const { approveCommercialDeal, rejectLead, team } = useAgencyData();

  const [quotedAmount, setQuotedAmount] = useState<number>(19999);
  const [negotiatedAmount, setNegotiatedAmount] = useState<number>(19999);
  const [billingFrequency, setBillingFrequency] = useState<'one_time' | 'monthly' | 'milestone'>('monthly');
  const [accountManager, setAccountManager] = useState<string>(team[1]?.name || 'Neha Sharma (Account Lead)');
  const [additionalScope, setAdditionalScope] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  if (!isOpen || !lead) return null;

  const handleApprove = (e: FormEvent) => {
    e.preventDefault();
    const quotation: CommercialQuotation = {
      leadId: lead.id,
      service: lead.service,
      package: lead.package || 'Custom Retainer',
      publishedPrice: quotedAmount,
      clientStatedBudget: lead.statedBudget,
      quotedAmount,
      negotiatedAmount,
      billingFrequency,
      additionalScope: additionalScope.trim(),
      decision: 'approved',
    };

    approveCommercialDeal(quotation, accountManager);
    onClose();
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      alert('Please specify a rejection or disqualification reason.');
      return;
    }
    rejectLead(lead.id, rejectionReason.trim());
    setIsRejecting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                {lead.enquiryId}
              </span>
              <h3 className="text-lg font-bold">Commercial Review & Conversion Gate</h3>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Admin Contract Authorization • Converts Lead to CRM 2 Active Client
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Lead Summary Pill */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Lead Name</span>
              <span className="font-semibold text-slate-800">{lead.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Source</span>
              <span className="font-semibold text-indigo-600 capitalize">{lead.source.replace('_', ' ')}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Stated Budget</span>
              <span className="font-semibold text-emerald-700">{lead.statedBudget || 'Not specified'}</span>
            </div>
            <div className="col-span-2 sm:col-span-3">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Service & Plan</span>
              <span className="font-medium text-slate-700">{lead.service} • {lead.package || 'Standard'}</span>
            </div>
          </div>

          {!isRejecting ? (
            <form onSubmit={handleApprove} className="space-y-4">
              {/* Financial Quotation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>Official Quoted Amount (₹)</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={quotedAmount}
                    onChange={(e) => setQuotedAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Final Agreed Contract (₹)</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={negotiatedAmount}
                    onChange={(e) => setNegotiatedAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-sm font-bold text-emerald-800 bg-emerald-50/30 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Billing Frequency & Assigned Account Manager */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Frequency</label>
                  <select
                    value={billingFrequency}
                    onChange={(e) => setBillingFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="monthly">Monthly Retainer</option>
                    <option value="one_time">One-Time Project Fee</option>
                    <option value="milestone">Milestone / Deliverable Based</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Assigned Account Manager</span>
                  </label>
                  <select
                    value={accountManager}
                    onChange={(e) => setAccountManager(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {team.map((m) => (
                      <option key={m.id} value={`${m.name} (${m.role.replace('_', ' ')})`}>
                        {m.name} — {m.department}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Special SLA or Scope notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Agreed Scope / Milestone Terms</span>
                </label>
                <textarea
                  rows={2}
                  value={additionalScope}
                  onChange={(e) => setAdditionalScope(e.target.value)}
                  placeholder="e.g. Includes 14 reels, weekly reporting, initial token payment ₹10,000 upfront..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Dual Action Gate */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsRejecting(true)}
                  className="py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                >
                  Reject / Disqualify Lead
                </button>

                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Authorize & Convert to Client</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 p-4 bg-rose-50/70 border border-rose-200 rounded-xl">
              <div className="flex items-center space-x-2 text-rose-800 text-xs font-bold">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Specify Reason for Disqualification / Rejection:</span>
              </div>
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Low budget mismatch, out of service geography, competitor enquiry, or unresponsive after 3 attempts..."
                className="w-full px-3 py-2 rounded-xl border border-rose-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-600 text-xs hover:bg-slate-200"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                >
                  Confirm Lead Rejection
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
