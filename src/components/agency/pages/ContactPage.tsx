import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  MessageCircle,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { agencyConfig } from '../../../config/agencyConfig';
import {
  buildAgencyWhatsAppUrl,
  generateConsultationMessage,
} from '../../../utils/agencyWhatsApp';
import type { ConsultationFormData } from '../../../utils/agencyWhatsApp';

export const ContactPage: FC = () => {
  const [formData, setFormData] = useState<ConsultationFormData>({
    name: '',
    phone: '',
    businessName: '',
    serviceId: 'business-website',
    budgetRange: '₹5,000 - ₹10,000',
    message: '',
  });

  const [formSubmitted, setFormSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    // Generate formatted message
    const formattedMsg = generateConsultationMessage(formData);
    const whatsappUrl = buildAgencyWhatsAppUrl(formattedMsg);

    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');
    setFormSubmitted(true);
  };

  const directWhatsAppUrl = buildAgencyWhatsAppUrl(
    'Hello Shivam Web Agency! I want to get in touch regarding a website for my business.'
  );

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* 1. Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
          <span>Direct WhatsApp & Local Office</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Let’s Build Something{' '}
          <span className="bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
            Great Together
          </span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Skip slow emails and formal ticket systems. Contact Shivam directly on WhatsApp or visit our office at Kedar Chowk, Sri Ganganagar.
        </p>
      </section>

      {/* 2. Form & Contact Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct WhatsApp Consultation Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs">
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Instant Inquiry
                </span>
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Online • Avg Reply: 5 Mins</span>
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Send Project Details to Shivam on WhatsApp
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Fill this quick form and click "Start WhatsApp Chat". It will auto-format your message so we can begin immediately.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1">
                  <label htmlFor="contactFullName" className="text-xs font-bold text-slate-700 block">
                    Your Name *
                  </label>
                  <input
                    id="contactFullName"
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label htmlFor="contactPhone" className="text-xs font-bold text-slate-700 block">
                    Your Phone Number
                  </label>
                  <input
                    id="contactPhone"
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                  />
                </div>
              </div>

              {/* Business Name */}
              <div className="space-y-1">
                <label htmlFor="contactBizName" className="text-xs font-bold text-slate-700 block">
                  Business or Clinic Name
                </label>
                <input
                  id="contactBizName"
                  type="text"
                  placeholder="e.g. Sharma Dental Clinic / Apex Hardware"
                  value={formData.businessName}
                  onChange={(e) =>
                    setFormData({ ...formData, businessName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              {/* Service Required */}
              <div className="space-y-1">
                <label htmlFor="contactServiceId" className="text-xs font-bold text-slate-700 block">
                  Which Service Do You Need?
                </label>
                <select
                  id="contactServiceId"
                  value={formData.serviceId}
                  onChange={(e) =>
                    setFormData({ ...formData, serviceId: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white"
                >
                  {agencyConfig.services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.title} (Starting ₹
                      {svc.priceStartingAt.toLocaleString('en-IN')})
                    </option>
                  ))}
                  <option value="custom">Other / Custom Requirement</option>
                </select>
              </div>

              {/* Budget Range */}
              <div className="space-y-1">
                <label htmlFor="contactBudget" className="text-xs font-bold text-slate-700 block">
                  Expected Budget Range
                </label>
                <select
                  id="contactBudget"
                  value={formData.budgetRange}
                  onChange={(e) =>
                    setFormData({ ...formData, budgetRange: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white"
                >
                  <option value="₹4,999 - ₹7,999">
                    ₹4,999 - ₹7,999 (Starter Business)
                  </option>
                  <option value="₹8,000 - ₹12,000">
                    ₹8,000 - ₹12,000 (Growth Pro)
                  </option>
                  <option value="₹15,000 - ₹25,000+">
                    ₹15,000 - ₹25,000+ (E-Commerce / Enterprise)
                  </option>
                  <option value="Not sure yet, need advice">
                    Not sure yet, need advice
                  </option>
                </select>
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label htmlFor="contactMessage" className="text-xs font-bold text-slate-700 block">
                  Any Specific Requirements or Reference Website?
                </label>
                <textarea
                  id="contactMessage"
                  rows={3}
                  placeholder="Tell us what you want on the website, or paste links of websites you like..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all mt-4 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Start WhatsApp Chat with Shivam</span>
              </button>

              {formSubmitted && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    WhatsApp opened in a new tab! If it didn't open, please click the direct WhatsApp button on screen.
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* Right Column: Direct Info & Location Badges (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Contact Card */}
            <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white space-y-6 shadow-md">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Direct Line
                </span>
                <h3 className="text-xl font-bold text-white">
                  Get In Touch Instantly
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                {/* Phone */}
                <a
                  href={`tel:+91${agencyConfig.contact.phone}`}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Call Us Directly:
                    </span>
                    <span className="font-bold text-white text-sm">
                      {agencyConfig.contact.phoneFormatted}
                    </span>
                  </div>
                </a>

                {/* WhatsApp */}
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4 fill-emerald-400" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      WhatsApp Quick Chat:
                    </span>
                    <span className="font-bold text-white text-sm">
                      +91 8005844014 (Instant Reply)
                    </span>
                  </div>
                </a>

                {/* Office Location */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Physical Office:
                    </span>
                    <span className="font-bold text-white text-xs sm:text-sm">
                      Kedar Chowk, Purani Abadi
                    </span>
                    <span className="block text-slate-300 text-xs">
                      Sri Ganganagar, Rajasthan 335001
                    </span>
                  </div>
                </div>

                {/* Timings */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Working Hours:
                    </span>
                    <span className="font-bold text-white text-xs">
                      {agencyConfig.contact.workingHours}
                    </span>
                    <span className="block text-slate-400 text-[11px] mt-0.5">
                      {agencyConfig.contact.sundayStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Local Trust Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-2">
              <div className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Local Sri Ganganagar Client Support</span>
              </div>
              <p className="text-xs text-blue-800 leading-relaxed">
                We are physically based in Purani Abadi, Sri Ganganagar. You get direct access to our development team without third-party middlemen or delays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Embedded Google Map for Kedar Chowk, Sri Ganganagar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>Office Location Map — Kedar Chowk, Purani Abadi</span>
            </h2>
            <p className="text-xs text-slate-500">
              Sri Ganganagar, Rajasthan, India (Pin Code: 335001)
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=Kedar+Chowk,+Purani+Abadi,+Sri+Ganganagar,+Rajasthan"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
          >
            <span>Open in Google Maps App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Responsive Map Container */}
        <div className="w-full h-80 sm:h-96 rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative bg-slate-100">
          <iframe
            title="Shivam Web Agency Location - Kedar Chowk Sri Ganganagar"
            src={agencyConfig.contact.location.mapEmbedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
};
