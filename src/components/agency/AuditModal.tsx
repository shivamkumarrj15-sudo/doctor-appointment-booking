import React, { useState } from 'react';
import { X, Sparkles, MessageCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import {
  buildAgencyWhatsAppUrl,
  generateAuditRequestMessage,
} from '../../utils/agencyWhatsApp';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({ isOpen, onClose }) => {
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [clientName, setClientName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim() || !clientName.trim()) return;

    const message = generateAuditRequestMessage(websiteUrl, clientName);
    const whatsappUrl = buildAgencyWhatsAppUrl(message);

    window.open(whatsappUrl, '_blank');
    setIsSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>100% Free • No Obligation</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900">
            Request A Free 10-Minute Website Audit
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Is your website slow, mobile-broken, or not ranking on Google? Share your link, and Shivam will analyze it and send an actionable audit video/report straight to your WhatsApp.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <label htmlFor="auditClientName" className="text-xs font-bold text-slate-700 block">
                Your Name *
              </label>
              <input
                id="auditClientName"
                type="text"
                required
                placeholder="e.g. Vikram Singh"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="auditWebsiteUrl" className="text-xs font-bold text-slate-700 block">
                Your Website URL *
              </label>
              <input
                id="auditWebsiteUrl"
                type="text"
                required
                placeholder="e.g. www.mybusiness.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-98 transition-all mt-4"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Send To Shivam On WhatsApp (+91 8005844014)</span>
            </button>
          </form>

          {isSubmitted && (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 mt-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                WhatsApp opened! We will review your website and reply on WhatsApp.
              </span>
            </div>
          )}

          <div className="pt-2 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Zero spam. Direct 1-on-1 WhatsApp consultation only.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
