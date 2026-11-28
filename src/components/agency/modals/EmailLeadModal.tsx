import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { Mail, CheckCircle, X, ShieldAlert, Phone } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES, AGENCY_PACKAGES } from '../../../config/agencyData';

interface EmailLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  defaultPackage?: string;
}

export const EmailLeadModal: FC<EmailLeadModalProps> = ({
  isOpen,
  onClose,
  defaultService,
  defaultPackage,
}) => {
  const { createEmailLead } = useAgencyData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(defaultService || AGENCY_SERVICES[0].name);
  const [pkg, setPkg] = useState(defaultPackage || AGENCY_PACKAGES[1].name);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);
  const [submittedMailto, setSubmittedMailto] = useState<string | null>(null);

  useEffect(() => {
    if (defaultService) setService(defaultService);
    if (defaultPackage) setPkg(defaultPackage);
  }, [defaultService, defaultPackage, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !phone.trim()) {
      setError('ईमेल पर विस्तृत कोटेशन व संपर्क के लिए ईमेल और मोबाइल नंबर दोनों आवश्यक हैं।');
      return;
    }
    setError('');

    const res = createEmailLead({
      name: name.trim() || 'Unknown',
      email: email.trim(),
      phone: phone.trim(),
      service,
      pkg,
      message: message.trim(),
    });

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const subject = encodeURIComponent(`[NEW PROPOSAL ORDER] ${service} - Ref: ${res.enquiryId}`);
    const body = encodeURIComponent(
      `👋 Namaste Shivam Web Agency / Apex Growth,\n\n` +
      `I want to order and request a customized marketing proposal:\n\n` +
      `👤 Client Name: ${name.trim() || 'Unknown'}\n` +
      `🆔 Smart Reference Code: ${res.enquiryId}\n` +
      `📅 Date & Time: ${nowFormatted}\n` +
      `📱 Mobile / WhatsApp: ${phone.trim()}\n` +
      `✉️ Client Email: ${email.trim()}\n` +
      `🎯 Selected Service: ${service}\n` +
      `📦 Package Plan: ${pkg || 'Custom Plan'}\n` +
      `📝 Requirements / Brief:\n${message.trim() || 'Please share detailed scope, pricing proposal, and onboarding timeline.'}\n\n` +
      `Please connect with me as soon as possible.`
    );

    const generatedMailto = `mailto:shivamkumarrj15@gmail.com?subject=${subject}&body=${body}`;
    setSubmittedMailto(generatedMailto);
    setSubmittedEnquiryId(res.enquiryId);

    // Auto-trigger mail forward
    setTimeout(() => {
      window.location.href = generatedMailto;
    }, 400);
  };

  const handleResetAndClose = () => {
    setSubmittedEnquiryId(null);
    setSubmittedMailto(null);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-stone-900 via-blue-950 to-indigo-950 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center backdrop-blur-md">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">ईमेल पर प्रपोजल व ऑडिट मंगाएं</h3>
              <p className="text-xs text-blue-200">विस्तृत कोटेशन और काम की पूरी लिस्ट</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
            title="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {submittedEnquiryId ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-stone-900">प्रपोजल रिक्वेस्ट प्राप्त हुई!</h4>
              <p className="text-xs sm:text-sm text-stone-600">
                आपकी इन्क्वायरी सफलतापूर्वक दर्ज हो चुकी है। आपकी Enquiry ID है:
              </p>
              <div className="inline-block px-4 py-2 bg-blue-50 border border-blue-200 rounded-2xl font-mono font-bold text-blue-700 text-base">
                {submittedEnquiryId}
              </div>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                आपकी इन्क्वायरी का ईमेल <strong className="text-stone-700">shivamkumarrj15@gmail.com</strong> पर ऑटो-फॉरवर्ड हो चुका है।
              </p>
              
              {submittedMailto && (
                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <a
                    href={submittedMailto}
                    className="flex-1 py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Gmail / ईमेल ऐप में दोबारा खोलें</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="py-3 px-4 rounded-2xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-colors"
                  >
                    वेबसाइट पर लौटें
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Notice */}
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 text-xs text-stone-600">
                नाम भरना वैकल्पिक है, लेकिन <strong>ईमेल</strong> और <strong>मोबाइल नंबर</strong> अनिवार्य हैं ताकि हम आपको कोटेशन भेज सकें।
              </div>

              {/* Name (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  आपका नाम (ऐच्छिक / Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="उदा. डॉ. वर्मा / शेखावत (खाली भी छोड़ सकते हैं)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Live Smart Name ID & Auto-Date Preview */}
              <div className="bg-slate-900 text-white rounded-2xl p-3 border border-slate-800 text-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-blue-400 font-bold block uppercase tracking-wider">
                    स्मार्ट यूजर रेफरेंस कोड
                  </span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-white">
                    {name.trim() 
                      ? `${name.trim().split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'GUEST'}-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`
                      : `GUEST-${new Date().getDate()}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][new Date().getMonth()]}-XX`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">तारीख व समय</span>
                  <span className="font-semibold text-slate-200 text-xs">
                    {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    ईमेल आईडी <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@business.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    WhatsApp / फोन नंबर <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98290 12345"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Service & Package Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">चयनित सेवा</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {AGENCY_SERVICES.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">चयनित पैकेज</label>
                  <select
                    value={pkg}
                    onChange={(e) => setPkg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {AGENCY_PACKAGES.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.priceMonthly > 0 ? `₹${p.priceMonthly}/माह` : 'कस्टम'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  अपने काम या लक्ष्य के बारे में संक्षिप्त में बताएं
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="उदा. हम श्रीगंगानगर में नए डेंटल क्लिनिक के लिए गूगल सर्च ऐड्स और मैप्स पर रैंकिंग चाहते हैं..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm shadow-md transition-all"
              >
                ईमेल प्रपोजल सबमिट करें
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
