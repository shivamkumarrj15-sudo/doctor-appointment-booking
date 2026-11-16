/**
 * Central Configuration for Shivam Web Agency
 * Sri Ganganagar, Rajasthan
 * WhatsApp: 8005844014
 */

export interface ServiceItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  priceStartingAt: number;
  deliveryTime: string;
  popular?: boolean;
  features: string[];
  whatsappMessage: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  clientType: string;
  category: 'business' | 'ecommerce' | 'healthcare' | 'landing';
  description: string;
  impactMetric: string;
  tags: string[];
  gradient: string;
  demoUrl?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  price: number;
  originalPrice: number;
  description: string;
  popular?: boolean;
  deliveryTime: string;
  features: string[];
  notIncluded?: string[];
  whatsappMessage: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export const agencyConfig = {
  name: 'Shivam Web Agency',
  tagline: 'High-Converting Websites That Turn Visitors Into Paying Clients',
  shortBio:
    'Sri Ganganagar’s premier web development agency. We craft lightning-fast, mobile-first websites with automated WhatsApp lead capture designed for real business growth.',
  
  contact: {
    phone: '8005844014',
    phoneFormatted: '+91 80058 44014',
    whatsapp: '8005844014',
    whatsappInternational: '918005844014',
    email: 'contact@shivamwebagency.com',
    location: {
      address: 'Kedar Chowk, Purani Abadi',
      city: 'Sri Ganganagar',
      state: 'Rajasthan',
      country: 'India',
      pincode: '335001',
      fullAddress: 'Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan 335001, India',
      mapQuery: 'Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Kedar+Chowk,+Purani+Abadi,+Sri+Ganganagar,+Rajasthan&t=&z=15&ie=UTF8&iwloc=&output=embed',
    },
    workingHours: 'Mon - Sat: 9:00 AM - 8:30 PM (IST)',
    sundayStatus: 'Sunday: Emergency WhatsApp Support Available',
  },

  trustBadges: [
    { title: '⚡ Fast 48-72h Delivery', desc: 'No weeks of waiting. Get your website live fast.' },
    { title: '📱 100% WhatsApp Lead Ready', desc: 'Every visitor can contact you in 1 tap on WhatsApp.' },
    { title: '🚀 99+ Google PageSpeed', desc: 'Ultra-fast loading keeps users engaged without bounce.' },
    { title: '📍 Local Sri Ganganagar Team', desc: 'Direct face-to-face or WhatsApp support whenever you need.' },
  ],

  stats: [
    { value: '140+', label: 'Websites Built' },
    { value: '3.4x', label: 'Average Lead Increase' },
    { value: '48h', label: 'Fastest Delivery' },
    { value: '99.8%', label: 'Client Satisfaction' },
  ],

  services: [
    {
      id: 'business-website',
      title: 'Business & Brand Websites',
      tagline: 'Establish unshakeable local authority & trust',
      description:
        'Custom-designed websites tailored for clinics, real estate, manufacturers, coaching centers, and service professionals in Sri Ganganagar and beyond.',
      icon: 'Briefcase',
      priceStartingAt: 4999,
      deliveryTime: '3 - 5 Days',
      popular: true,
      features: [
        '100% Responsive on Mobile, Tablet & Desktop',
        'Direct 1-Tap WhatsApp Lead Capture Button',
        'Google Business & Local SEO Optimization',
        'High-Speed CDN & Free SSL Certificate',
        'Contact Form with Instant Email/WhatsApp Alerts',
        'Easy to update content & contact numbers',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I want to get a Business Website made for my company. Please share packages and consultation details.',
    },
    {
      id: 'ecommerce-store',
      title: 'E-Commerce & Online Stores',
      tagline: 'Sell products 24/7 with zero hassle',
      description:
        'Sell clothing, electronics, groceries, or specialized goods online with automated WhatsApp order alerts and online UPI / card payments.',
      icon: 'ShoppingBag',
      priceStartingAt: 14999,
      deliveryTime: '7 - 10 Days',
      popular: false,
      features: [
        'Product Catalog with Categories & Filters',
        'Razorpay, PhonePe, Paytm & UPI Integration',
        'Direct "Order on WhatsApp" Button for Every Product',
        'Order Tracking & Customer Notification System',
        'Inventory & Stock Management Panel',
        'Coupon Codes & Festive Discount Banners',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I am interested in building an E-Commerce Online Store. Please guide me on timeline and pricing.',
    },
    {
      id: 'high-converting-landing-page',
      title: 'High-Converting Landing Pages',
      tagline: 'Maximize Google & Instagram Ads ROI',
      description:
        'Hyper-focused landing pages engineered with conversion psychology to capture leads, sell specific services, or launch new offers with high ROI.',
      icon: 'Target',
      priceStartingAt: 3999,
      deliveryTime: '48 Hours',
      popular: false,
      features: [
        'Conversion-Optimized Sales Copy Structure',
        'Frictionless Lead Capture Form & WhatsApp Direct Link',
        'Sub-second Loading Speed for Low Ad CPC',
        'Sticky Bottom Mobile Call & WhatsApp Bar',
        'A/B Testing Ready Architecture',
        'Meta Pixel & Google Analytics Pre-configured',
      ],
      whatsappMessage:
        'Hello! I need a High-Converting Landing Page for my ad campaigns. Please let me know how quickly we can get started.',
    },
    {
      id: 'appointment-booking-portal',
      title: 'Doctor & Clinic Booking Portals',
      tagline: 'Automate patient appointments with zero queues',
      description:
        'Clean, privacy-first healthcare and clinic websites with patient appointment drafts sent straight to your clinic WhatsApp.',
      icon: 'CalendarCheck',
      priceStartingAt: 6999,
      deliveryTime: '4 - 6 Days',
      popular: true,
      features: [
        'Doctor Profiles, OPD Timings & Department Showcase',
        'WhatsApp-Linked Patient Booking Form',
        'Google Maps Clinic Direction & Landmark Embed',
        'Genuine Patient Review & Rating Showcase',
        'Emergency Clinic Hotline Quick-Call Banner',
        'Mobile-friendly OPD schedule table',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I need an Appointment Booking Website for our clinic/hospital. Please share details.',
    },
    {
      id: 'website-redesign-speed',
      title: 'Website Redesign & Speed Fix',
      tagline: 'Turn your slow, outdated website into a lead machine',
      description:
        'Is your current website slow, old-looking, or not generating inquiries? We redesign it with modern aesthetics and sub-second loading speeds.',
      icon: 'Zap',
      priceStartingAt: 3499,
      deliveryTime: '2 - 4 Days',
      popular: false,
      features: [
        'Complete Modern Visual & Mobile Overhaul',
        'Boost Google PageSpeed Score to 95+',
        'Fix Broken Links, Mobile Overflows & Slow Images',
        'Add WhatsApp Quick-Inquiry Funnel',
        'SEO Metadata & Google Re-indexing',
        'Zero Downtime Migration Guarantee',
      ],
      whatsappMessage:
        'Hello! I already have a website but it needs redesigning and speed optimization. Can you review it?',
    },
  ] as ServiceItem[],

  pricingPlans: [
    {
      id: 'starter',
      name: 'Starter Business',
      badge: 'Best for New Businesses',
      price: 4999,
      originalPrice: 7999,
      description:
        'Perfect for local shops, small firms, and professionals who need an impressive, mobile-friendly online presence quickly.',
      deliveryTime: '3 Days',
      popular: false,
      features: [
        'Up to 3 Custom Designed Pages',
        '100% Responsive on All Mobile Devices',
        'Direct WhatsApp Lead Capture Button',
        'Click-to-Call Phone Integration',
        'Google Map Location Embed (Sri Ganganagar)',
        'Basic On-Page Local SEO Setup',
        'Free SSL Certificate & 1 Year Domain Assistance',
        '15 Days Free Maintenance & Edits',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I want to book the Starter Business Website package (₹4,999). Please tell me the next steps.',
    },
    {
      id: 'growth-pro',
      name: 'Growth Pro',
      badge: 'Most Popular • 70% Choose This',
      price: 9999,
      originalPrice: 14999,
      description:
        'Comprehensive multi-page website engineered to dominate your competition, rank on Google, and convert visitors into consistent inquiries.',
      deliveryTime: '5 Days',
      popular: true,
      features: [
        'Up to 7 High-Converting Pages',
        'Psychology-Driven Custom UI/UX Design',
        'Automated WhatsApp Inquiry Routing & Pre-filled Drafts',
        'Interactive Cost Calculator or Appointment Form',
        'Complete Google Business & Local SEO Optimization',
        'Ultra-Fast CDN Hosting & 95+ PageSpeed',
        'Social Media Links & Floating WhatsApp Bar',
        'Google Analytics & Anonymous Visitor Lead Tracking',
        '30 Days Free Priority Support & Updates',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I want to choose the Growth Pro Package (₹9,999). Let us discuss my business requirements.',
    },
    {
      id: 'ecommerce-scale',
      name: 'E-Commerce & Scale',
      badge: 'Full Online Store',
      price: 18999,
      originalPrice: 27999,
      description:
        'A full-fledged digital storefront with online payments, product catalog, inventory tracking, and automated customer order notifications.',
      deliveryTime: '8 - 10 Days',
      popular: false,
      features: [
        'Full E-Commerce Store (Up to 100 Products Setup)',
        'Razorpay, PhonePe & UPI Payment Gateway Integration',
        'Direct "Buy via WhatsApp" Quick Checkout Option',
        'User Cart, Wishlist & Order Confirmation System',
        'Admin Dashboard to Add/Edit Products Easily',
        'Automated WhatsApp & Email Order Receipts',
        'Coupons, Discount Banners & Abandoned Cart Hook',
        'Comprehensive Training on Managing Your Store',
        '60 Days Extended Technical Support',
      ],
      whatsappMessage:
        'Hello Shivam Web Agency! I want to get an E-Commerce Website built under the E-Commerce & Scale package (₹18,999). Please connect with me.',
    },
  ] as PricingPlan[],

  portfolio: [
    {
      id: 'p1',
      title: 'Dr. Sharma Healthcare Clinic',
      clientType: 'Doctor & Patient Appointment Portal',
      category: 'healthcare',
      description:
        'Engineered a clean, zero-friction medical appointment portal with direct WhatsApp consultation drafts and live clinic directions in Rajasthan.',
      impactMetric: '+320% WhatsApp Patient Bookings',
      tags: ['Healthcare', 'WhatsApp Booking', 'Local SEO'],
      gradient: 'from-teal-600 to-cyan-800',
    },
    {
      id: 'p2',
      title: 'Marwar Heritage Handlooms',
      clientType: 'Ethnic Apparel E-Commerce Store',
      category: 'ecommerce',
      description:
        'Traditional Rajasthani apparel brand transformed into a high-growth D2C store with UPI integration and instant WhatsApp order notifications.',
      impactMetric: '₹4.2 Lakhs First Month Sales',
      tags: ['E-Commerce', 'Razorpay', 'Catalog'],
      gradient: 'from-amber-600 to-rose-700',
    },
    {
      id: 'p3',
      title: 'Ganganagar Agro Traders',
      clientType: 'B2B Agricultural Equipment & Supplies',
      category: 'business',
      description:
        'High-authority B2B catalog website showcasing grain storage, machinery, and wholesale rates with instant WhatsApp RFQ (Request for Quote).',
      impactMetric: '45+ Monthly Bulk Inquiries',
      tags: ['B2B Business', 'RFQ Forms', 'Fast Load'],
      gradient: 'from-emerald-700 to-sky-800',
    },
    {
      id: 'p4',
      title: 'Apex Fitness Club & Gym',
      clientType: 'Fitness Studio & Membership Funnel',
      category: 'landing',
      description:
        'High-energy single-page conversion funnel with 3-tier membership comparison, trial pass registration, and automated WhatsApp onboarding.',
      impactMetric: '85 New Member Signups in 14 Days',
      tags: ['Landing Page', 'High Conversion', 'Ad Funnel'],
      gradient: 'from-indigo-600 to-purple-800',
    },
  ] as PortfolioItem[],

  faqs: [
    {
      question: 'Website banne mein kitna time lagta hai?',
      answer:
        'Hum standard business websites sirf 3 se 5 dino mein completely live kar dete hain. Agar landing page ho toh 48 hours mein deliver ho jata hai, aur full e-commerce store 7-10 dino mein live ho jata hai.',
    },
    {
      question: 'Kya website mobile phone par acchi chalegi?',
      answer:
        'Haan, 100%! Hum "Mobile-First" approach use karte hain. Aaj kal 85%+ log mobile se search karte hain, isliye hamari banayi websites phone par super-fast load hoti hain aur unka design bilkul app jaisa smooth lagta hai.',
    },
    {
      question: 'WhatsApp Lead System kaise kaam karta hai?',
      answer:
        'Website par jab bhi koi visitor inquiry form bharega ya "WhatsApp Enquiry" button par click karega, uska naam, service choice aur inquiry message auto-format hokar sidha aapke WhatsApp (+91 8005844014) par chala jayega. Aapko customer se instantly baat karne ka mauka milta hai bina kisi delay ke.',
    },
    {
      question: 'Kya domain aur hosting ka alag se payment karna hoga?',
      answer:
        'Hamare sabhi packages mein domain guidance, free cloud hosting setup, aur lifetime free SSL security certificate include rehta hai. Koi hidden charges nahi hote!',
    },
    {
      question: 'Website banne ke baad agar mujhe koi photo ya number change karna ho toh?',
      answer:
        'Hum sabhi packages ke saath 15 se 60 dinon ka Free Support provide karte hain. Aap bas humein WhatsApp par message karenge aur hamari team turant update kar degi.',
    },
    {
      question: 'Aapka office kahan hai? Kya hum mil kar baat kar sakte hain?',
      answer:
        'Bilkul! Hamara office Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan mein sthit hai. Aap humein +91 8005844014 par call ya WhatsApp karke meeting schedule kar sakte hain.',
    },
  ] as FAQItem[],
};
