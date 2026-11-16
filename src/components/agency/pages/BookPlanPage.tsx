import type { FC } from 'react';
import {
  Clock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { PlanSelector } from '../PlanSelector';
import { QuickWhatsAppBookingForm } from '../QuickWhatsAppBookingForm';
import { agencyConfig } from '../../../config/agencyConfig';

interface BookPlanPageProps {
  selectedPlan: 'starter' | 'growth' | 'ecommerce';
  onSelectPlan: (plan: 'starter' | 'growth' | 'ecommerce') => void;
  onNavigateToLocation: () => void;
}

export const BookPlanPage: FC<BookPlanPageProps> = ({
  selectedPlan,
  onSelectPlan,
  onNavigateToLocation,
}) => {
  return (
    <div className="space-y-0">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs sm:text-sm font-bold shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>श्रीगंगानगर की अपनी वेब एजेंसी • केदार चौक, पुरानी आबादी</span>
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
            वेबसाइट प्लान चुनें और{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              1-क्लिक में WhatsApp
            </span>{' '}
            पर बुक करें
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            निचे अपनी पसंद का प्लान चुनें, अपना नाम लिखें और WhatsApp बटन दबाएं। आपके प्लान की पूरी जानकारी आटोमेटिक हमारे पास आ जाएगी!
          </p>

          {/* Quick Stats Pill Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span className="font-bold text-slate-800">3-5 दिन में डिलीवरी</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-slate-800">100% मोबाइल रेस्पॉन्सिव</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span className="font-bold text-slate-800">फ्री SSL व डोमेन सपोर्ट</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Step 1: Plan Selector */}
      <PlanSelector
        selectedPlan={selectedPlan}
        onSelectPlan={onSelectPlan}
      />

      {/* 3. Step 2: Instant Name Input & WhatsApp Booking Form */}
      <QuickWhatsAppBookingForm
        selectedPlan={selectedPlan}
        onPlanChange={onSelectPlan}
      />

      {/* 4. Recent Proof / Portfolio Showcase */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Verified Regional Work
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              हमारे हाल ही में बनाए गए लाइव प्रोजेक्ट्स
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              देखें कैसे हमारे क्लाइंट्स को सीधे WhatsApp से नए ग्राहक मिल रहे हैं:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {agencyConfig.portfolio.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between text-xs font-bold text-blue-600">
                  <span>{item.clientType}</span>
                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Verified
                  </span>
                </div>
                <h3 className="font-black text-base text-slate-900">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-700">
                    {item.impactMetric}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={onNavigateToLocation}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 underline underline-offset-4 cursor-pointer"
            >
              <span>हमारा ऑफिस देखें व Google Map पर लोकेशन चेक करें →</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
