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
  ArrowLeft,
  Search,
  CheckCircle2,
  Send
} from 'lucide-react';
import type { TicketCategory } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { SUPPORT_CATEGORIES, AGENCY_CONFIG } from '../../../config/agencyData';

interface SupportPortalProps {
  onBackToMain: () => void;
}

export const SupportPortal: FC<SupportPortalProps> = ({ onBackToMain }) => {
  const { submitSupportTicket, tickets } = useAgencyData();

  const [activeTab, setActiveTab] = useState<'create' | 'track'>('create');

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [contactMethod, setContactMethod] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [customerType, setCustomerType] = useState<'active_client' | 'prospect' | 'past_client'>('active_client');
  const [issueCategory, setIssueCategory] = useState<TicketCategory>(SUPPORT_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [generatedTicketId, setGeneratedTicketId] = useState<string | null>(null);
  const [supportMailto, setSupportMailto] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Track State
  const [trackId, setTrackId] = useState('');
  const [trackedTicket, setTrackedTicket] = useState<any | null>(null);
  const [trackSearched, setTrackSearched] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) {
      setError(`कृपया अपना ${contactMethod === 'whatsapp' ? 'WhatsApp नंबर' : 'ईमेल पता'} दर्ज करें।`);
      return;
    }
    if (!description.trim()) {
      setError('कृपया अपनी समस्या का संक्षिप्त विवरण लिखें।');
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

    const catObj = SUPPORT_CATEGORIES.find((c) => c.id === issueCategory);
    const subject = encodeURIComponent(`[URGENT SUPPORT TICKET: ${res.ticketId}] ${catObj?.label || 'Marketing Issue'}`);
    const body = encodeURIComponent(
      `Hello Support Team,\n\n` +
      `A new support ticket has been registered on the portal:\n\n` +
      `🎫 Ticket ID: ${res.ticketId}\n` +
      `👤 Customer Name: ${customerName.trim() || 'Anonymous Client'}\n` +
      `📱 Contact (${contactMethod}): ${contactValue.trim()}\n` +
      `⚠️ Category: ${catObj?.label || 'General Marketing Issue'}\n` +
      `📝 Problem Description:\n${description.trim()}\n\n` +
      `Please investigate and resolve under 24-hour SLA.`
    );
    const mailto = `mailto:shivamkumarrj15@gmail.com?subject=${subject}&body=${body}`;
    setSupportMailto(mailto);
    setGeneratedTicketId(res.ticketId);

    // Auto-trigger email forward
    setTimeout(() => {
      window.location.href = mailto;
    }, 400);
  };

  const handleTrackSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!trackId.trim()) return;

    const found = tickets.find(
      (t) => t.ticketId.toLowerCase() === trackId.trim().toLowerCase()
    );
    setTrackedTicket(found || null);
    setTrackSearched(true);
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans">
      {/* Support Subdomain Top Bar */}
      <header className="bg-stone-900 text-white border-b border-stone-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBackToMain}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors flex items-center space-x-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>मुख्य वेबसाइट पर लौटें</span>
            </button>
            <div className="h-5 w-[1px] bg-stone-700 hidden sm:block" />
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
                S
              </div>
              <div>
                <span className="font-bold text-sm block leading-none">क्लाइंट सपोर्ट पोर्टल</span>
                <span className="text-[10px] text-stone-400">support.shivamweb.agency</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href={`https://wa.me/${AGENCY_CONFIG.supportWhatsappIntl}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>सपोर्ट WhatsApp</span>
            </a>
            <a
              href={`tel:${AGENCY_CONFIG.supportPhone}`}
              className="flex items-center space-x-1.5 text-xs text-stone-300 hover:text-white font-mono font-bold"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">हेल्पलाइन:</span>
              <span>{AGENCY_CONFIG.supportPhoneFormatted}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Support Workspace */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
        {/* Support Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Dedicated Client Care & Resolution Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
            कस्टमर सपोर्ट व शिकायत निवारण पोर्टल
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm max-w-xl mx-auto">
            Google Ads, Meta अकाउंट, वेबसाइट डाउनटाइम या नए बदलावों के लिए सीधे टिकट दर्ज करें या अपने पुराने टिकट का स्टेटस चेक करें।
          </p>
        </div>

        {/* Tab Switcher: Raise Ticket vs Track Ticket */}
        <div className="flex items-center justify-center space-x-2 border-b border-stone-200 pb-2">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'create'
                ? 'bg-stone-900 text-white shadow-sm'
                : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            1. नया सपोर्ट टिकट दर्ज करें
          </button>

          <button
            onClick={() => setActiveTab('track')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'track'
                ? 'bg-stone-900 text-white shadow-sm'
                : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            2. टिकट का स्टेटस ट्रैक करें
          </button>
        </div>

        {/* Tab 1: Raise Ticket Form */}
        {activeTab === 'create' && (
          <div className="bg-white rounded-3xl border border-stone-200 shadow-md p-6 sm:p-8 space-y-5">
            {generatedTicketId ? (
              <div className="py-8 text-center space-y-4 animate-fadeIn">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-bold text-stone-900">सपोर्ट टिकट सफलतापूर्वक दर्ज!</h3>
                <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
                  आपकी शिकायत हमारे टेक्निकल सपोर्ट डेस्क पर दर्ज हो गई है। संबंधित स्पेशलिस्ट को तुरंत सूचित कर दिया गया है।
                </p>

                <div className="inline-block px-5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-2xl font-mono text-xl font-bold text-emerald-800 shadow-xs">
                  {generatedTicketId}
                </div>

                <div className="text-xs text-stone-500 max-w-sm mx-auto">
                  कृपया भविष्य में कॉल या मैसेज करते समय इस टिकट आईडी का संदर्भ दें।
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/${AGENCY_CONFIG.supportWhatsappIntl}?text=${encodeURIComponent(`नमस्ते, मैंने सपोर्ट टिकट दर्ज किया है: ${generatedTicketId}। कृपया इसका निवारण अपडेट करें।`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-xs"
                  >
                    <MessageSquare className="w-4 h-4 fill-white" />
                    <span>WhatsApp पर टिकट भेजें</span>
                  </a>

                  {supportMailto && (
                    <a
                      href={supportMailto}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-xs"
                    >
                      <Mail className="w-4 h-4" />
                      <span>ईमेल पर टिकट भेजें</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedTicketId(null);
                      setSupportMailto(null);
                      setCustomerName('');
                      setContactValue('');
                      setDescription('');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-xs"
                  >
                    एक और टिकट दर्ज करें
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Name & Customer Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      आपका नाम या बिजनेस का नाम
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="उदा. डॉ. पारीक / शेखावत स्टोन"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      आपकी सदस्यता स्थिति
                    </label>
                    <select
                      value={customerType}
                      onChange={(e) => setCustomerType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active_client">एक्टिव मंथली क्लाइंट (Active Retainer)</option>
                      <option value="prospect">वेबसाइट क्लाइंट (Website Maintenance)</option>
                      <option value="past_client">अन्य पूर्व ग्राहक</option>
                    </select>
                  </div>
                </div>

                {/* Contact Method */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    आपको समाधान अपडेट कैसे दिया जाए?
                  </label>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <button
                      type="button"
                      onClick={() => setContactMethod('whatsapp')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border transition-all ${
                        contactMethod === 'whatsapp'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp नंबर</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setContactMethod('email')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border transition-all ${
                        contactMethod === 'email'
                          ? 'bg-blue-50 border-blue-500 text-blue-800'
                          : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>ईमेल आईडी</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={contactValue}
                    onChange={(e) => setContactValue(e.target.value)}
                    placeholder={
                      contactMethod === 'whatsapp'
                        ? '10-अंकों का WhatsApp नंबर दर्ज करें (उदा. 98290 12345)'
                        : 'अपना ईमेल आईडी दर्ज करें (उदा. contact@clinic.com)'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* 20 Categories Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    समस्या की श्रेणी (20 Categories) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value as TicketCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    समस्या का पूरा विवरण लिखें <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="कृपया विस्तार से बताएं (उदा. फेसबुक विज्ञापन कल शाम से नहीं चल रहा, या वेबसाइट के कॉन्टैक्ट फॉर्म में एरर आ रहा है...)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>सपोर्ट टिकट दर्ज करें (Generate Ticket)</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Track Ticket Status */}
        {activeTab === 'track' && (
          <div className="bg-white rounded-3xl border border-stone-200 shadow-md p-6 sm:p-8 space-y-6">
            <form onSubmit={handleTrackSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="अपना टिकट नंबर डालें (उदा. SUP-2026-000101)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shrink-0"
              >
                स्थिति जांचें
              </button>
            </form>

            {trackSearched && (
              <div className="pt-4 border-t border-stone-100">
                {trackedTicket ? (
                  <div className="p-5 rounded-2xl border border-stone-200 bg-stone-50 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-blue-700 text-base">
                        {trackedTicket.ticketId}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        trackedTicket.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : trackedTicket.status === 'in_progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {trackedTicket.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-bold">समस्या</span>
                      <span className="font-bold text-stone-900">{trackedTicket.categoryLabel}</span>
                    </div>

                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-bold">ग्राहक</span>
                      <span className="text-stone-700">{trackedTicket.customerName}</span>
                    </div>

                    {trackedTicket.resolutionNotes && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                        <div className="flex items-center space-x-1 font-bold mb-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>निवारण नोट (Resolution):</span>
                        </div>
                        <p>{trackedTicket.resolutionNotes}</p>
                      </div>
                    )}

                    <div className="text-[10px] text-stone-400 flex items-center space-x-1 pt-1">
                      <Clock className="w-3 h-3" />
                      <span>दर्ज तिथि: {new Date(trackedTicket.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-stone-500 text-xs">
                    कोई टिकट नहीं मिला। कृपया सही Ticket ID (उदा. SUP-2026-000101) डालें।
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
