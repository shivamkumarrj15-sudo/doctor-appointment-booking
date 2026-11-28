import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { PhoneCall, X, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';
import { AGENCY_SERVICES } from '../../../config/agencyData';

interface CallBackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CallBackModal: FC<CallBackModalProps> = ({ isOpen, onClose }) => {
  const { createWhatsAppLead } = useAgencyData();
  const { language, theme } = useThemeLanguage();
  const isHi = language === 'hi';
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(AGENCY_SERVICES[0].name);
  const [callTime, setCallTime] = useState('15_mins');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [callRefId, setCallRefId] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;

    const cleanName = name.trim() || (isHi ? 'क्लाइंट' : 'Client');
    const urgencyLabel =
      callTime === '15_mins'
        ? (isHi ? 'तुरंत (15 मिनट में)' : 'Urgent (Within 15 Mins)')
        : callTime === 'afternoon'
        ? (isHi ? 'दोपहर (2-5 PM)' : 'Today Afternoon (2-5 PM)')
        : callTime === 'evening'
        ? (isHi ? 'शाम (6-9 PM)' : 'Today Evening (6-9 PM)')
        : (isHi ? 'कल सुबह (10 AM)' : 'Tomorrow Morning');

    const { enquiryId, whatsappUrl } = createWhatsAppLead(
      cleanName,
      `Request Call Back: ${service}`,
      `Urgency: ${urgencyLabel} | Phone: ${phone.trim()}`
    );

    setCallRefId(enquiryId);
    setIsSubmitted(true);

    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 600);
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setName('');
    setPhone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 border shadow-2xl overflow-hidden transition-colors ${
          isDark
            ? 'bg-[#0B0F17] text-white border-zinc-800'
            : 'bg-white text-zinc-900 border-zinc-200'
        }`}
      >
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Header */}
        <div className={`flex items-center justify-between border-b pb-4 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-lg font-black ${isDark ? 'text-white' : 'text-zinc-950'}`}>
                {isHi ? 'फ़ोन पर तुरंत कॉल बैक' : 'Request a Callback'}
              </h3>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {isHi
                  ? 'हमारा सीनियर ग्रोथ कंसल्टेंट आपको सीधे कॉल करेगा'
                  : 'Speak directly with our senior growth consultant'}
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-600 hover:text-black hover:bg-zinc-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-zinc-950'}`}>
              {isHi ? 'कॉल बैक अनुरोध दर्ज हो गया!' : 'Callback Request Received!'}
            </h4>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              {isHi ? 'रेफरेंस आईडी: ' : 'Reference ID: '}
              <span className="font-mono font-bold text-amber-500">{callRefId}</span>
            </p>
            <div
              className={`p-3 rounded-2xl border text-xs space-y-1 ${
                isDark ? 'bg-zinc-950 border-zinc-800 text-zinc-400' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
              }`}
            >
              <div>{isHi ? 'नंबर: ' : 'Phone: '}<strong className={isDark ? 'text-white' : 'text-zinc-950'}>{phone}</strong></div>
              <div>{isHi ? 'सेवा: ' : 'Service: '}<strong className="text-amber-500">{service}</strong></div>
              <div>
                {isHi ? 'समय: ' : 'Time: '}
                <strong className={isDark ? 'text-white' : 'text-zinc-950'}>
                  {callTime === '15_mins'
                    ? (isHi ? 'अगले 15 मिनट में' : 'Within 15 minutes')
                    : (isHi ? 'आज शाम / कल सुबह' : 'Today / Tomorrow morning')}
                </strong>
              </div>
            </div>
            <p className={`text-[11px] ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
              {isHi
                ? 'WhatsApp पर भी आपका अनुरोध दर्ज कर दिया गया है।'
                : 'A confirmation has also been dispatched via WhatsApp for rapid response.'}
            </p>
            <button
              onClick={handleResetAndClose}
              className={`mt-4 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-700 text-white' : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900'
              }`}
            >
              {isHi ? 'वेबसाइट पर लौटें' : 'Return to Website'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {isHi ? 'आपका नाम ' : 'Your Name '}
                <span className="text-zinc-400 font-normal">({isHi ? 'वैकल्पिक' : 'optional'})</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isHi ? 'उदा. राहुल शर्मा या कंपनी नाम' : 'e.g. Rahul Sharma or Brand Name'}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                    : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {isHi ? 'मोबाइल नंबर ' : 'Mobile Number '}
                <span className="text-amber-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none focus:border-amber-500 ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                    : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {isHi ? 'आपकी आवश्यकता / मुख्य रुचि' : 'Service of Interest'}
              </label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer focus:outline-none focus:border-amber-500 ${
                  isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-300 text-zinc-900'
                }`}
              >
                {AGENCY_SERVICES.map((s) => (
                  <option key={s.id} value={s.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 flex items-center space-x-1.5 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>{isHi ? 'कब कॉल करें?' : 'Preferred Callback Time'}</span>
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setCallTime('15_mins')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    callTime === '15_mins'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  ⚡ {isHi ? 'अगले 15 मिनट में (तुरंत)' : 'Within 15 mins (Urgent)'}
                </button>
                <button
                  type="button"
                  onClick={() => setCallTime('afternoon')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    callTime === 'afternoon'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  ☀️ {isHi ? 'दोपहर 2 - 5 PM' : 'Afternoon 2 - 5 PM'}
                </button>
                <button
                  type="button"
                  onClick={() => setCallTime('evening')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    callTime === 'evening'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  🌙 {isHi ? 'शाम 6 - 9 PM' : 'Evening 6 - 9 PM'}
                </button>
                <button
                  type="button"
                  onClick={() => setCallTime('tomorrow')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    callTime === 'tomorrow'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  📅 {isHi ? 'कल सुबह 10 AM बाद' : 'Tomorrow Morning'}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-black text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center space-x-2 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <span>{isHi ? 'कॉल बैक का अनुरोध भेजें' : 'Request Callback Now'}</span>
                <Sparkles className="w-4 h-4" />
              </button>
              <p className={`text-[10px] text-center mt-2 ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
                {isHi
                  ? 'बिना किसी स्पैम या ज़बरदस्ती बिक्री कॉल के। सीधा समाधान और सही राय।'
                  : 'Zero pushy sales calls or spam. Honest consultation tailored to your growth.'}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
