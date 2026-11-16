import type { FC } from 'react';
import { Check, Star, Zap, ShoppingBag, ArrowRight } from 'lucide-react';

export interface WebPlan {
  id: 'starter' | 'growth' | 'ecommerce';
  name: string;
  tagline: string;
  price: number;
  originalPrice: number;
  deliveryTime: string;
  badge?: string;
  recommended?: boolean;
  features: string[];
}

export const WEB_PLANS: WebPlan[] = [
  {
    id: 'starter',
    name: 'Starter Website',
    tagline: 'Local shops, small firms & personal branding',
    price: 4999,
    originalPrice: 7999,
    deliveryTime: '3 Days',
    features: [
      'Up to 3 Custom Mobile-Friendly Pages',
      'Direct 1-Tap WhatsApp Lead Button',
      'Free SSL Security Certificate',
      'Click-to-Call Phone Integration',
      'Google Maps Location Embed (Sri Ganganagar)',
      '15 Days Free Technical Support',
    ],
  },
  {
    id: 'growth',
    name: 'Growth Pro Website',
    tagline: 'Clinics, schools, brands & growing businesses',
    price: 9999,
    originalPrice: 14999,
    deliveryTime: '5 Days',
    badge: 'Sabse Zyada Pasandida (Most Popular)',
    recommended: true,
    features: [
      'Up to 7 High-Converting Pages',
      'Custom UI/UX Psychology Design',
      'Direct WhatsApp Lead Capture Automation',
      'Google Business & Local SEO Optimization',
      '99+ Google PageSpeed Optimization',
      'Social Media & Map Location Integration',
      '30 Days Free Priority Support & Updates',
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Online Store',
    tagline: 'Products selling with online UPI / card payments',
    price: 18999,
    originalPrice: 27999,
    deliveryTime: '8 - 10 Days',
    badge: 'Full Online Store',
    features: [
      'Full Store Setup (Up to 100 Products)',
      'Razorpay, PhonePe, Paytm & UPI Integration',
      'Direct "Order on WhatsApp" Button for Products',
      'Cart, Wishlist & Customer Orders System',
      'Admin Panel to Add/Edit Products Easily',
      '60 Days Extended Technical Support',
    ],
  },
];

interface PlanSelectorProps {
  selectedPlan: 'starter' | 'growth' | 'ecommerce';
  onSelectPlan: (planId: 'starter' | 'growth' | 'ecommerce') => void;
}

export const PlanSelector: FC<PlanSelectorProps> = ({
  selectedPlan,
  onSelectPlan,
}) => {
  const handleCardClick = (planId: 'starter' | 'growth' | 'ecommerce') => {
    onSelectPlan(planId);
    const formElement = document.getElementById('quick-booking-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="select-plan" className="py-12 sm:py-16 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span>Step 1: Apna Website Plan Select Karein</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Apni Pasand Ka Plan Select Karein
          </h2>
          <p className="text-xs sm:text-base text-slate-600">
            Kissi bhi plan par click karein. Plan select ho jayega aur niche bas apna <strong>Naam</strong> likhkar WhatsApp par bhej dijiye!
          </p>
        </div>

        {/* The 3 Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch pt-2">
          {WEB_PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            const isGrowth = plan.id === 'growth';

            return (
              <div
                key={plan.id}
                onClick={() => handleCardClick(plan.id)}
                className={`relative rounded-3xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'ring-3 ring-blue-600 shadow-2xl bg-blue-50/30 scale-[1.02] z-10'
                    : isGrowth
                    ? 'bg-white border-2 border-blue-500/50 shadow-lg hover:shadow-xl'
                    : 'bg-white border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-md'
                }`}
              >
                {/* Badge if present */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black tracking-wide uppercase shadow-sm ${
                        isGrowth
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                          : 'bg-slate-900 text-white'
                      }`}
                    >
                      {isGrowth ? (
                        <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                      ) : (
                        <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
                      )}
                      <span>{plan.badge}</span>
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Plan Title & Selected Indicator */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                      {plan.name}
                    </h3>
                    {isSelected ? (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white flex items-center gap-1 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Selected</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        Click to Select
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {plan.tagline}
                  </p>

                  {/* Pricing */}
                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-slate-900">
                        ₹{plan.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        ₹{plan.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 block mt-1">
                      ⚡ Delivery in {plan.deliveryTime}
                    </span>
                  </div>

                  {/* Features List */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Kya-kya Milega:
                    </span>
                    {plan.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-700 flex items-start gap-2"
                      >
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="pt-6 mt-6 border-t border-slate-100">
                  <button
                    type="button"
                    className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <span>
                      {isSelected ? '✓ Plan Selected — Niche Naam Likhein' : 'Yeh Plan Chunein'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
