import { useState } from 'react';
import type { FC } from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import { buildAgencyWhatsAppUrl } from '../../../utils/agencyWhatsApp';

interface LocationPageProps {
  onBackToBooking: () => void;
}

export const LocationPage: FC<LocationPageProps> = ({ onBackToBooking }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const defaultWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I want to visit your office / contact you for a website.'
  );

  return (
    <div className="space-y-12 py-8 sm:py-12">
      {/* Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5 text-blue-600" />
          <span>Local Office • Sri Ganganagar</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Office Location & Google Map
        </h1>
        <p className="text-xs sm:text-base text-slate-600 max-w-xl mx-auto">
          हमारा ऑफिस केदार चौक, पुरानी आबादी, श्रीगंगानगर (राजस्थान) में स्थित है। आप हमसे ऑनलाइन या ऑफिस में मिलकर भी बात कर सकते हैं।
        </p>

        <div className="pt-2">
          <button
            onClick={onBackToBooking}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>वापस जाएं — वेबसाइट प्लान चुनें</span>
          </button>
        </div>
      </section>

      {/* Info & Map Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Details Card (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block">
                Headquarters
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-1">
                Shivam Web Agency
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan 335001
              </p>
            </div>

            <div className="space-y-4 text-xs sm:text-sm border-t border-slate-100 pt-4">
              {/* Phone */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold">
                    फोन कॉल:
                  </span>
                  <a
                    href={`tel:+91${agencyConfig.contact.phone}`}
                    className="font-bold text-slate-900 hover:text-blue-600 text-sm"
                  >
                    +91 {agencyConfig.contact.phone}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 fill-emerald-600" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold">
                    सीधा WhatsApp:
                  </span>
                  <a
                    href={defaultWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-600 hover:text-emerald-700 text-sm"
                  >
                    +91 8005844014 (Instant Reply)
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold">
                    ऑफिस का पूरा पता:
                  </span>
                  <span className="font-semibold text-slate-800">
                    केदार चौक, पुरानी आबादी, श्रीगंगानगर (राज.) 335001
                  </span>
                </div>
              </div>

              {/* Timings */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold">
                    समय:
                  </span>
                  <span className="font-semibold text-slate-800">
                    {agencyConfig.contact.workingHours}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {agencyConfig.contact.sundayStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Actions */}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
              <a
                href={defaultWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp पर संपर्क करें (+91 8005844014)</span>
              </a>
              <a
                href={`tel:+91${agencyConfig.contact.phone}`}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>कॉल करें (Call Now)</span>
              </a>
            </div>
          </div>

          {/* Map (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-3 sm:p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Live Google Map — Kedar Chowk Sri Ganganagar</span>
              </span>
              <a
                href="https://maps.google.com/?q=Kedar+Chowk,+Purani+Abadi,+Sri+Ganganagar,+Rajasthan"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
              >
                <span>Google Maps App में खोलें</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <iframe
                title="Shivam Web Agency - Kedar Chowk Sri Ganganagar"
                src={agencyConfig.contact.location.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 pt-6">
        <div className="text-center space-y-1">
          <h3 className="text-xl font-bold text-slate-900">
            अक्सर पूछे जाने वाले सवाल (FAQs)
          </h3>
          <p className="text-xs text-slate-500">
            वेबसाइट बनवाने से जुड़े कुछ सामान्य सवाल:
          </p>
        </div>

        <div className="space-y-2.5">
          {agencyConfig.faqs.slice(0, 4).map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="border border-slate-200 rounded-2xl bg-white overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
