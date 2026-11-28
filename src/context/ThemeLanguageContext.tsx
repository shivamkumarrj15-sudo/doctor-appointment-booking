import { createContext, useContext, useState, useEffect } from 'react';
import type { FC, ReactNode } from 'react';

export type Theme = 'light' | 'dark';
export type Language = 'en' | 'hi';

interface ThemeLanguageContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultText?: string) => string;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

const DICTIONARY: Record<Language, Record<string, string>> = {
  en: {
    // Top Bar & Navbar
    'nav.office_location': 'Sri Ganganagar Local Office: Sukhadia Circle, Rajasthan',
    'nav.mon_sat': 'Mon - Sat (9:30 AM - 8:00 PM IST)',
    'nav.currency': 'INR (India)',
    'nav.helpline': 'Direct Helpline:',
    'nav.services': 'Services',
    'nav.ai_scanner': 'AI SEO Scanner',
    'nav.case_studies': 'Case Studies',
    'nav.pricing': 'Pricing & Plans',
    'nav.contact_hub': 'Contact Hub',
    'nav.faq': 'FAQ',
    'nav.book_consult': 'Book Free Consultation',
    'nav.claim_audit': 'Claim Free Audit',
    'nav.email_proposal': 'Email Proposal',
    'nav.client_support': 'Support Desk',
    'nav.admin_portal': 'Agency Operations',

    // Hero Section
    'hero.badge': '360° Digital Marketing Agency · Rajasthan & Pan-India',
    'hero.title_part1': 'Digital Marketing Agency in India for',
    'hero.title_highlight': 'SEO, Ads, PR, Websites and CRM',
    'hero.we_do': 'We deliver',
    'hero.qualified_leads': 'verified high-intent customers.',
    'hero.subtitle':
      'We build high-converting search engine and AI search optimization (ChatGPT, Perplexity, Gemini), hyper-targeted Google and Meta ads, custom lightning-fast websites, and automated WhatsApp CRM pipelines. Every single rupee spent is measured against verified customer inquiries.',
    'hero.cta_audit': 'Claim Free 48h Audit',
    'hero.cta_call': 'Book 1-on-1 Strategy Call',
    'hero.traffic_growth': 'Organic Traffic +189%',
    'hero.stat_leads': '6,400+ Leads Generated',
    'hero.stat_roas': '4.8x Average ROAS',
    'hero.stat_rev': '₹900+ Lakhs Revenue Added',
    'hero.trust_no_contract': 'Zero Binding Lock-In (Month-to-Month)',
    'hero.trust_reporting': 'Transparent Daily Lead Attribution',
    'hero.trust_billing': '100% Verified Indian GST Billing',
    'hero.select_industry': 'Select your industry to view roadmap:',

    // Sticky Dock
    'dock.appointment': 'Appointment',
    'dock.request_call': 'Request Call',
    'dock.whatsapp': 'WhatsApp',

    // Pricing
    'pricing.badge': 'Honest & Transparent Retainers',
    'pricing.title': 'Three Ways to Start.',
    'pricing.subtitle': 'Clear fees. Defined scope. Measurable ROI. No locking contracts. Review month-to-month and scale with confidence.',
    'pricing.per_month': '/ per month',
    'pricing.selected': 'Selected Plan',
    'pricing.select_this': 'Click to Select This Plan',
    'pricing.get_on_whatsapp': 'Order via WhatsApp',
    'pricing.get_proposal': 'Get Formal Proposal via Email',
    'pricing.custom_toggle': 'Need a custom combination? Click to build custom plan',
    'pricing.custom_title': 'Build a Custom Agency Plan',
    'pricing.custom_subtitle': 'Select exactly the modules your brand needs right now.',
    'pricing.click_hint': '💡 Click any card below to select your desired plan:',

    // Services
    'services.badge': 'High-Impact Capabilities',
    'services.title': 'What We Build For You.',
    'services.subtitle': 'Six specialized growth systems engineered to get customers calling your business directly.',
    'services.deliverables': 'Key Deliverables:',
    'services.timeline': 'Timeline / Delivery:',
    'services.get_quote': 'Order on WhatsApp',
    'services.email_quote': 'Email Inquiry',

    // Bento Grid & Showcase
    'bento.badge': 'End-to-End Infrastructure',
    'bento.title': 'One team. The whole job.',
    'bento.subtitle': 'Websites, PPC ads, AI SEO, and WhatsApp automation — everything handled by one agile team with zero agency bloat.',
    'bento.cases_badge': 'Verified Real-World Case Studies',
    'bento.cases_title': 'Built For Real Businesses.',
    'bento.cases_subtitle': 'See how local clinics, agro exporters, and retail showrooms in Rajasthan generated measurable ROI.',

    // AI SEO Scanner
    'scanner.badge': 'Interactive AI Search Audit',
    'scanner.title': 'Audit Your AI Search & Local Rank in 15 Seconds',
    'scanner.subtitle': 'Enter your business name or website to check visibility across Google 3-Pack, ChatGPT, Perplexity, and Gemini.',
    'scanner.placeholder_web': 'Website URL (e.g. yourbusiness.com)',
    'scanner.placeholder_brand': 'Brand / Clinic / Business Name',
    'scanner.btn_scan': 'Run Instant AI SEO Scan',
    'scanner.btn_scanning': 'Scanning AI Engines & Web Vitals...',

    // 4-Way Contact Hub
    'hub.badge': '4-Way Instant Action Hub • Zero Manual Typing',
    'hub.title_p1': 'Direct Contact.',
    'hub.title_p2': 'Pre-Filled Message.',
    'hub.title_p3': 'Zero Hassle.',
    'hub.subtitle': 'No lengthy forms or waiting days. Select Top 2 options for new orders, and Bottom 2 options for existing client support.',
    'hub.section_a': 'SECTION A (TOP OPTIONS): NEW PROJECT & SERVICE ORDERS',
    'hub.section_b': 'SECTION B (BOTTOM OPTIONS): EXISTING CLIENT SUPPORT & TICKETS',

    // FAQ
    'faq.badge': 'Questions & Answers',
    'faq.title': 'Frequently Asked Questions',
    'faq.subtitle': 'Everything you need to know about our retainers, deliverables, ad budgets, and execution timeline.',
    'faq.founder_badge': 'Direct Access • Zero Bloat',
    'faq.founder_title': "A small agency with a builder's mindset.",
    'faq.founder_desc':
      'At bloated corporate agencies, you get 10 account managers having meetings while an intern runs your ads. We are an agile, founder-led team. When you talk to us, you talk directly to the specialists writing your code, configuring your campaigns, and optimizing your AI SEO.',

    // Reviews
    'reviews.badge': 'Verified Client Testimonials',
    'reviews.title': 'Real Businesses. Verified ROI.',
    'reviews.subtitle': 'All reviews are submitted by verified business owners and audited before publication.',
    'reviews.write_btn': 'Write a Client Review',

    // Free Audit Popup
    'popup.tag': 'WAIT — FREE 2026 AUDIT INSIDE',
    'popup.title': 'Before you go — claim your free website & AI SEO audit',
    'popup.desc':
      'A senior growth strategist will audit your site in 48 hours — what is working, what is broken, and where your advertising budget is leaking. No fluff, no obligation.',
    'popup.placeholder': 'Your website URL or business name (e.g. mybrand.com)',
    'popup.tab_email': 'Receive Report via Email',
    'popup.tab_whatsapp': 'Receive Report via WhatsApp',
    'popup.input_email': 'you@yourbrand.com',
    'popup.input_phone': 'e.g. 98290 12345 (WhatsApp Number)',
    'popup.btn': 'Get My Free Audit Report →',
    'popup.submitted_title': 'Audit Request Confirmed!',
    'popup.submitted_desc': 'Your request has been routed to our senior strategist. Your reference code is:',
    'popup.submitted_eta': 'Your detailed audit report will be dispatched within 48 hours to:',
    'popup.continue_btn': 'Continue Exploring Website',

    // Modals
    'appt.title': 'Book 1-on-1 Growth Consultation',
    'appt.subtitle': '30-minute strategic roadmap session with a senior performance strategist',
    'appt.name': 'Your Full Name (Optional)',
    'appt.phone': 'Mobile / WhatsApp Number *',
    'appt.service': 'Interested Service',
    'appt.date': 'Preferred Date',
    'appt.time': 'Preferred Time Slot',
    'appt.mode': 'Consultation Mode',
    'appt.btn': 'Confirm & Book Strategy Slot',

    'callback.title': 'Request an Instant Phone Call Back',
    'callback.subtitle': 'Our senior consultant will call your number directly',
    'callback.btn': 'Send Call Back Request',
    'callback.urgency': 'When should we call you?',
    'callback.u_15': '⚡ Within 15 Minutes (Urgent)',
    'callback.u_afternoon': '☀️ Afternoon (2 - 5 PM)',
    'callback.u_evening': '🌙 Evening (6 - 9 PM)',
    'callback.u_tomorrow': '📅 Tomorrow Morning (10 AM+)',

    // Footer
    'footer.brand_desc': 'Modern AI SEO, high-ROAS performance ads, and web technology partner for local businesses, clinics, and manufacturers in Rajasthan and across India.',
    'footer.capabilities': 'Capabilities',
    'footer.office_contacts': 'Office Contacts',
    'footer.portals': 'Portals & Support',
    'footer.support_portal': 'Customer Care Portal',
    'footer.admin_portal': 'Staff / Operations CRM',
    'footer.copyright': 'All rights reserved.',
  },
  hi: {
    // Top Bar & Navbar
    'nav.office_location': 'श्रीगंगानगर लोकल ऑफिस: सुखाड़िया सर्किल, राजस्थान',
    'nav.mon_sat': 'सोम - शनि (9:30 AM - 8:00 PM IST)',
    'nav.currency': 'INR (भारत)',
    'nav.helpline': 'हेल्पलाइन नंबर:',
    'nav.services': 'सेवाएं',
    'nav.ai_scanner': 'AI SEO स्कैनर',
    'nav.case_studies': 'केस स्टडीज',
    'nav.pricing': 'प्राइसिंग व प्लान',
    'nav.contact_hub': 'संपर्क केंद्र',
    'nav.faq': 'सवाल-जवाब',
    'nav.book_consult': 'फ्री कंसल्टेशन बुक करें',
    'nav.claim_audit': 'फ्री ऑडिट क्लेम करें',
    'nav.email_proposal': 'ईमेल प्रपोजल',
    'nav.client_support': 'कस्टमर सपोर्ट',
    'nav.admin_portal': 'एजेंसी एडमिन',

    // Hero Section
    'hero.badge': '360° डिजिटल मार्केटिंग एजेंसी · राजस्थान एवं संपूर्ण भारत',
    'hero.title_part1': 'भारत की प्रमुख डिजिटल मार्केटिंग एजेंसी फॉर',
    'hero.title_highlight': 'SEO, Ads, PR, वेबसाइट और CRM',
    'hero.we_do': 'हम लाते हैं',
    'hero.qualified_leads': 'सत्यापित और असली ग्राहक।',
    'hero.subtitle':
      'हम गूगल व मेटा ऐड्स, AI सर्च इंजन विजिबिलिटी (ChatGPT, Perplexity, Gemini), सुपरफास्ट वेबसाइट्स और WhatsApp CRM ऑटोमेशन बनाते हैं। आपका एक-एक रुपया असली ग्राहक पूछताछ और कॉल्स में बदलता है।',
    'hero.cta_audit': 'फ्री 48-घंटे ऑडिट क्लेम करें',
    'hero.cta_call': '1-on-1 स्ट्रैटेजी कॉल बुक करें',
    'hero.traffic_growth': 'ऑर्गेनिक ट्रैफिक +189%',
    'hero.stat_leads': '6,400+ सत्यापित इन्क्वायरी',
    'hero.stat_roas': '4.8x औसत विज्ञापन रिटर्न',
    'hero.stat_rev': '₹900+ लाख का बिजनेस मुनाफा',
    'hero.trust_no_contract': 'ज़ीरो बाइंडिंग कॉन्ट्रैक्ट (Month-to-Month)',
    'hero.trust_reporting': 'पारदर्शी रिपोर्टिंग व डेली लीड्स',
    'hero.trust_billing': '100% भारतीय GST बिलिंग',
    'hero.select_industry': 'अपना व्यवसाय चुनें (तुरंत समाधान देखें):',

    // Sticky Dock
    'dock.appointment': 'अपॉइंटमेंट',
    'dock.request_call': 'कॉल बैक',
    'dock.whatsapp': 'व्हाट्सएप',

    // Pricing
    'pricing.badge': 'स्पष्ट और पारदर्शी फीस',
    'pricing.title': 'शुरुआत करने के 3 स्पष्ट प्लान',
    'pricing.subtitle': 'तय फीस। फिक्स काम। मापने योग्य परिणाम। किसी लंबी बाइंडिंग कॉन्ट्रैक्ट की जरूरत नहीं। हर महीने काम देखें और आगे बढ़ें।',
    'pricing.per_month': '/ प्रति माह',
    'pricing.selected': 'चुना गया प्लान',
    'pricing.select_this': 'यह प्लान चुनने के लिए क्लिक करें',
    'pricing.get_on_whatsapp': 'व्हाट्सएप पर ऑर्डर करें',
    'pricing.get_proposal': 'ईमेल पर प्रस्ताव मंगाएं',
    'pricing.custom_toggle': 'अपनी जरूरत अनुसार पैकेज बनाना चाहते हैं? यहाँ क्लिक करें',
    'pricing.custom_title': 'कस्टम मार्केटिंग पैकेज बनाएं',
    'pricing.custom_subtitle': 'अपनी जरूरत के हिसाब से सिर्फ वही सर्विसेज चुनें जो आपको अभी चाहिए।',
    'pricing.click_hint': '💡 किसी भी कार्ड पर क्लिक करके अपना पसंदीदा प्लान चुनें:',

    // Services
    'services.badge': 'हमारी मुख्य क्षमताएं',
    'services.title': 'हम आपके व्यवसाय के लिए क्या करते हैं?',
    'services.subtitle': '6 ग्रोथ सिस्टम जो ग्राहकों को सीधे आपकी दुकान, क्लिनिक या फोन पर लाते हैं।',
    'services.deliverables': 'प्लान में क्या शामिल है:',
    'services.timeline': 'डिलीवरी समय:',
    'services.get_quote': 'WhatsApp पर ऑर्डर करें',
    'services.email_quote': 'ईमेल पर पूछताछ करें',

    // Bento Grid & Showcase
    'bento.badge': 'संपूर्ण इंफ्रास्ट्रक्चर',
    'bento.title': 'एक टीम। पूरा काम।',
    'bento.subtitle': 'वेबसाइट, ऐड्स, AI SEO और WhatsApp ऑटोमेशन — अलग-अलग एजेंसियों के चक्कर काटने के बजाय एक ही समर्पित टीम से पूरा काम।',
    'bento.cases_badge': 'सत्यापित लोकल केस स्टडीज',
    'bento.cases_title': 'असली व्यवसायों के लिए निर्मित।',
    'bento.cases_subtitle': 'देखें कैसे राजस्थान के स्थानीय क्लीनिकों, एग्रो निर्यातकों और शोरूम्स ने मापने योग्य विकास हासिल किया।',

    // AI SEO Scanner
    'scanner.badge': 'लाइव AI सर्च ऑडिट',
    'scanner.title': '15 सेकंड में अपनी वेबसाइट का AI सर्च व लोकल रैंक जांचें',
    'scanner.subtitle': 'Google 3-Pack, ChatGPT, Perplexity और Gemini में अपनी विजिबिलिटी जांचने के लिए वेबसाइट या नाम दर्ज करें।',
    'scanner.placeholder_web': 'वेबसाइट लिंक (उदा. yourbusiness.com)',
    'scanner.placeholder_brand': 'ब्रांड / क्लीनिक / बिजनेस का नाम',
    'scanner.btn_scan': 'फ्री AI SEO स्कैन शुरू करें',
    'scanner.btn_scanning': 'AI इंजनों और कोर वेब वाइटल्स की जांच जारी...',

    // 4-Way Contact Hub
    'hub.badge': '4-Way इंस्टेंट एक्शन हब • शून्य टाइपिंग',
    'hub.title_p1': 'सीधा संपर्क।',
    'hub.title_p2': 'ऑटो-जेनरेटेड मैसेज।',
    'hub.title_p3': 'शून्य झंझट।',
    'hub.subtitle': 'न कोई लंबा फॉर्म, न कोई इंतज़ार। नए ऑर्डर के लिए टॉप 2 ऑप्शन्स चुनें, और चालू प्रोजेक्ट सपोर्ट के लिए बॉटम 2 ऑप्शन्स।',
    'hub.section_a': 'सेक्शन A (टॉप विकल्प): नया प्रोजेक्ट व सर्विस ऑर्डर',
    'hub.section_b': 'सेक्शन B (बॉटम विकल्प): मौजूदा क्लाइंट सपोर्ट व टिकटिंग',

    // FAQ
    'faq.badge': 'सवाल-जवाब',
    'faq.title': 'अक्सर पूछे जाने वाले सवाल',
    'faq.subtitle': 'हमारे काम करने के तरीके, विज्ञापन बजट, डिलीवरी समय और रिटर्न के बारे में पूरी स्पष्ट जानकारी।',
    'faq.founder_badge': 'सीधा एक्सेस • शून्य कॉर्पोरेट दिखावा',
    'faq.founder_title': 'बिल्डर मानसिकता वाली चुस्त और कुशल टीम।',
    'faq.founder_desc':
      'बड़ी कॉर्पोरेट एजेंसियों में 10 मैनेजर होते हैं जो सिर्फ मीटिंग करते हैं और काम कोई नया इंटर्न करता है। हम एक चुस्त, हाई-स्किल्ड टीम हैं — जब आप हमसे बात करते हैं, तो सीधे उस व्यक्ति से बात करते हैं जो आपके ऐड्स, AI SEO और वेबसाइट का कोड बना रहा है।',

    // Reviews
    'reviews.badge': 'सत्यापित क्लाइंट रिव्यू',
    'reviews.title': 'असली बिजनेस। मापने योग्य रिटर्न।',
    'reviews.subtitle': 'सभी समीक्षाएं वास्तविक स्थानीय व्यापारियों द्वारा दी गई हैं और ऑडिट के बाद प्रकाशित हैं।',
    'reviews.write_btn': 'अपनी समीक्षा लिखें',

    // Free Audit Popup
    'popup.tag': 'रुकिए — फ्री 2026 ऑडिट प्राप्त करें',
    'popup.title': 'जाने से पहले अपनी फ्री वेबसाइट व AI SEO ऑडिट क्लेम करें',
    'popup.desc':
      'हमारा सीनियर स्ट्रैटेजिस्ट 48 घंटे में आपकी वेबसाइट जांचेगा — क्या काम कर रहा है, कहाँ सुधार चाहिए और बजट कहाँ व्यर्थ हो रहा है। बिना किसी स्पैम या बाध्यता के।',
    'popup.placeholder': 'आपकी वेबसाइट लिंक या बिज़नेस नाम (उदा. mybrand.com)',
    'popup.tab_email': 'ईमेल पर रिपोर्ट पाएं',
    'popup.tab_whatsapp': 'WhatsApp पर रिपोर्ट पाएं',
    'popup.input_email': 'you@yourbrand.com',
    'popup.input_phone': 'उदा. 98290 12345 (WhatsApp नंबर)',
    'popup.btn': 'मेरी फ्री ऑडिट रिपोर्ट भेजें →',
    'popup.submitted_title': 'फ्री ऑडिट दर्ज हो चुका है!',
    'popup.submitted_desc': 'आपकी रिक्वेस्ट हमारे सीनियर स्ट्रैटेजिस्ट के पास पहुँच गई है। आपका रेफरेंस कोड है:',
    'popup.submitted_eta': 'अगले 48 घंटे में आपकी पूरी ऑडिट रिपोर्ट यहाँ भेज दी जाएगी:',
    'popup.continue_btn': 'वेबसाइट देखना जारी रखें',

    // Modals
    'appt.title': '1-on-1 ग्रोथ कंसल्टेशन बुक करें',
    'appt.subtitle': 'सीनियर स्ट्रैटेजिस्ट के साथ 30 मिनट का फ्री रोडमैप सेशन',
    'appt.name': 'आपका नाम (वैकल्पिक)',
    'appt.phone': 'मोबाइल / WhatsApp नंबर *',
    'appt.service': 'इच्छित सेवा',
    'appt.date': 'पसंदीदा तारीख',
    'appt.time': 'पसंदीदा समय स्लॉट',
    'appt.mode': 'मीटिंग का माध्यम',
    'appt.btn': 'कंसल्टेशन स्लॉट बुक करें',

    'callback.title': 'फ़ोन पर त्वरित कॉल बैक का अनुरोध',
    'callback.subtitle': 'हमारा सीनियर कंसल्टेंट आपको सीधे कॉल करेगा',
    'callback.btn': 'कॉल बैक का अनुरोध भेजें',
    'callback.urgency': 'कब कॉल करें?',
    'callback.u_15': '⚡ अगले 15 मिनट में (Urgent)',
    'callback.u_afternoon': '☀️ दोपहर (2 - 5 PM)',
    'callback.u_evening': '🌙 शाम (6 - 9 PM)',
    'callback.u_tomorrow': '📅 कल सुबह (10 AM बाद)',

    // Footer
    'footer.brand_desc': 'स्थानीय व्यापारों, क्लीनिकों और निर्माताओं के लिए आधुनिक AI SEO, हाई-आरओआई परफॉरमेंस ऐड्स और वेबसाइट डेवलपमेंट पार्टनर।',
    'footer.capabilities': 'मुख्य सेवाएं',
    'footer.office_contacts': 'लोकल ऑफिस संपर्क',
    'footer.portals': 'पोर्टल एवं सपोर्ट',
    'footer.support_portal': 'कस्टमर केयर पोर्टल',
    'footer.admin_portal': 'एजेंसी स्टाफ / ऑपरेशन्स CRM',
    'footer.copyright': 'सर्वाधिकार सुरक्षित।',
  },
};

export const ThemeLanguageProvider: FC<{ children: ReactNode }> = ({ children }) => {
  // Default theme: 'light' (clean white, warm amber/yellow accent)
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('agency_theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  // Default language: 'en' (professional standard, toggleable to 'hi')
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('agency_lang');
    return saved === 'hi' || saved === 'en' ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('agency_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('agency_lang', language);
  }, [language]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string, defaultText?: string): string => {
    const langDict = DICTIONARY[language];
    if (langDict && langDict[key]) {
      return langDict[key];
    }
    const enDict = DICTIONARY['en'];
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return defaultText || key;
  };

  return (
    <ThemeLanguageContext.Provider
      value={{
        theme,
        language,
        toggleTheme,
        setTheme,
        toggleLanguage,
        setLanguage,
        t,
      }}
    >
      {children}
    </ThemeLanguageContext.Provider>
  );
};

export const useThemeLanguage = (): ThemeLanguageContextType => {
  const context = useContext(ThemeLanguageContext);
  if (!context) {
    throw new Error('useThemeLanguage must be used within a ThemeLanguageProvider');
  }
  return context;
};
