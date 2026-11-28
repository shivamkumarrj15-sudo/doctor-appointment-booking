import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { Calendar, X, CheckCircle2, Video, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { AGENCY_SERVICES } from '../../../config/agencyData';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  defaultPackage?: string;
}

export const AppointmentModal: FC<AppointmentModalProps> = ({ 
  isOpen, 
  onClose,
  defaultService,
  defaultPackage
}) => {
  const { createAppointment } = useAgencyData();
  const { theme } = useThemeLanguage();
  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(defaultService || AGENCY_SERVICES[0].name);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 01:00 PM (Morning)');
  const [consultMode, setConsultMode] = useState<'whatsapp_call' | 'google_meet' | 'office_visit'>('whatsapp_call');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingId, setBookingId] = useState('');

  useEffect(() => {
    if (defaultService) setService(defaultService);
  }, [defaultService, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;

    const cleanName = name.trim() || 'Client';

    const { appointmentId, whatsappUrl } = createAppointment({
      clientName: cleanName,
      phone: phone.trim(),
      service: defaultPackage ? `${service} (${defaultPackage})` : service,
      date: preferredDate,
      timeSlot,
      consultMode,
      discussionNotes: `Scheduled 1-on-1 strategy session for ${service}. Interested Plan: ${defaultPackage || 'General'}`,
    });

    setBookingId(appointmentId);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-8 border-2 shadow-2xl transition-all ${
        isDark 
          ? 'bg-[#0B0F17] text-white border-amber-500/40 shadow-amber-500/20' 
          : 'bg-white text-slate-900 border-amber-500/40 shadow-2xl shadow-amber-500/15'
      }`}>
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-zinc-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black">Book 1-on-1 Strategy Consultation</h3>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                30-minute tailored growth roadmap with our Senior Director
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-2xl font-black">Strategy Session Confirmed!</h4>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              Your strategic consultation ID is:{' '}
              <span className="font-mono font-bold text-amber-500">{bookingId}</span>
            </p>
            <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
              isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div>
                Date: <strong className="text-amber-500">{preferredDate}</strong>
              </div>
              <div>
                Time Slot: <strong>{timeSlot}</strong>
              </div>
              <div>
                Mode: <strong>{consultMode.replace('_', ' ').toUpperCase()}</strong>
              </div>
              {defaultPackage && (
                <div>
                  Selected Plan: <strong className="text-amber-500">{defaultPackage}</strong>
                </div>
              )}
            </div>
            <button
              onClick={handleResetAndClose}
              className={`mt-4 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              Return to Website
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            
            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none transition-colors ${
                    isDark 
                      ? 'bg-zinc-950 border-zinc-700 text-white focus:border-amber-500' 
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  Mobile / WhatsApp <span className="text-amber-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98290 12345"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none transition-colors ${
                    isDark 
                      ? 'bg-zinc-950 border-zinc-700 text-white focus:border-amber-500' 
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                  }`}
                />
              </div>
            </div>

            {/* Service Selection (Auto-filled) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold opacity-80">Primary Growth Requirement</label>
                {defaultPackage && (
                  <span className="text-[10px] text-amber-500 font-bold">
                    Plan: {defaultPackage}
                  </span>
                )}
              </div>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:outline-none transition-colors cursor-pointer ${
                  isDark 
                    ? 'bg-zinc-950 border-zinc-700 text-white focus:border-amber-500' 
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                }`}
              >
                {AGENCY_SERVICES.map((s) => (
                  <option key={s.id} value={s.name} className={isDark ? 'bg-zinc-900' : 'bg-white'}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Preferred Consultation Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:outline-none transition-colors ${
                    isDark 
                      ? 'bg-zinc-950 border-zinc-700 text-white focus:border-amber-500' 
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Time Slot</label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:outline-none transition-colors cursor-pointer ${
                    isDark 
                      ? 'bg-zinc-950 border-zinc-700 text-white focus:border-amber-500' 
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                  }`}
                >
                  <option value="11:00 AM - 01:00 PM (Morning)">11:00 AM - 01:00 PM (Morning)</option>
                  <option value="02:00 PM - 04:00 PM (Afternoon)">02:00 PM - 04:00 PM (Afternoon)</option>
                  <option value="05:00 PM - 07:00 PM (Evening)">05:00 PM - 07:00 PM (Evening)</option>
                  <option value="08:00 PM - 09:30 PM (Late Slot)">08:00 PM - 09:30 PM (Late Slot)</option>
                </select>
              </div>
            </div>

            {/* Mode of Consultation */}
            <div>
              <label className="block text-xs font-semibold mb-1.5 opacity-80">
                Mode of Strategy Consultation
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setConsultMode('whatsapp_call')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center space-y-1 cursor-pointer ${
                    consultMode === 'whatsapp_call'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span className="text-[11px] leading-tight">WhatsApp Audio/Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConsultMode('google_meet')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center space-y-1 cursor-pointer ${
                    consultMode === 'google_meet'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Video className="w-4 h-4 text-blue-500" />
                  <span className="text-[11px] leading-tight">Google Meet Deck</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConsultMode('office_visit')}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center space-y-1 cursor-pointer ${
                    consultMode === 'office_visit'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500 font-bold'
                      : isDark
                      ? 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <span className="text-[11px] leading-tight">Office In-Person</span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-black text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-2 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <span>Confirm Consultation & Sync to WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-zinc-500 text-center mt-2">
                Automatically routes pre-filled agenda directly to our calendar desk.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
