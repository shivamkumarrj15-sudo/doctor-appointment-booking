import type { FC } from 'react';
import { Calendar, PhoneCall, MessageSquare } from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface VerticalStickyDockProps {
  onOpenAppointment: () => void;
  onOpenCallBack: () => void;
  onOpenWhatsApp: () => void;
}

export const VerticalStickyDock: FC<VerticalStickyDockProps> = ({
  onOpenAppointment,
  onOpenCallBack,
  onOpenWhatsApp,
}) => {
  const { language, t } = useThemeLanguage();

  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col rounded-l-2xl bg-slate-950/95 backdrop-blur-md border-y border-l border-amber-500/30 shadow-2xl overflow-hidden divide-y divide-slate-800">
      
      {/* 1. Appointment Button */}
      <button
        onClick={onOpenAppointment}
        className="group p-3 flex flex-col items-center justify-center text-slate-300 hover:text-white hover:bg-amber-600 transition-all cursor-pointer w-20 space-y-1"
        title={language === 'hi' ? '1-on-1 अपॉइंटमेंट बुक करें' : 'Book 1-on-1 Consultation'}
      >
        <Calendar className="w-5 h-5 text-amber-400 group-hover:scale-110 group-hover:text-white transition-transform" />
        <span className="text-[10px] font-bold tracking-tight text-center leading-tight">
          {t('dock.appointment')}
        </span>
      </button>

      {/* 2. Request a Call Back */}
      <button
        onClick={onOpenCallBack}
        className="group p-3 flex flex-col items-center justify-center text-slate-300 hover:text-white hover:bg-orange-600 transition-all cursor-pointer w-20 space-y-1"
        title={language === 'hi' ? 'फ़ोन पर तुरंत कॉल बैक पाएं' : 'Request a Phone Callback'}
      >
        <PhoneCall className="w-5 h-5 text-orange-400 group-hover:scale-110 group-hover:text-white transition-transform" />
        <span className="text-[10px] font-bold tracking-tight text-center leading-tight">
          {t('dock.request_call')}
        </span>
      </button>

      {/* 3. WhatsApp Direct Chat */}
      <button
        onClick={onOpenWhatsApp}
        className="group p-3 flex flex-col items-center justify-center text-emerald-300 hover:text-white hover:bg-emerald-600 transition-all cursor-pointer w-20 space-y-1"
        title={language === 'hi' ? 'WhatsApp पर तुरंत चैट करें' : 'Instant WhatsApp Chat'}
      >
        <MessageSquare className="w-5 h-5 fill-emerald-400/30 group-hover:fill-white group-hover:scale-110 transition-transform" />
        <span className="text-[10px] font-bold tracking-tight text-center leading-tight">
          {t('dock.whatsapp')}
        </span>
      </button>

    </div>
  );
};
