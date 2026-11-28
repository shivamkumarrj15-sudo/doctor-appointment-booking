import type { FC } from 'react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

export const MarqueeTicker: FC = () => {
  const { theme, language } = useThemeLanguage();
  const isDark = theme === 'dark';

  const items = language === 'hi'
    ? [
        'लोकल SEO व GMB 3-Pack',
        'AI SEO व GEO साइटेशन्स',
        'मेटा व इंस्टाग्राम लीड ऐड्स',
        'Google सर्च व PPC कैंपेन',
        'हाई-कन्वर्टिंग एजेंसी वेबसाइट्स',
        'WhatsApp CRM व ऑटोमेशन',
        'वायरल शॉर्ट-फॉर्म रील्स',
        'महीने-दर-महीने नो लॉक-इन',
        'पारदर्शी दैनिक रिपोर्टिंग',
        '100% भारतीय GST बिलिंग',
      ]
    : [
        'Local SEO & GMB 3-Pack',
        'AI SEO & GEO Citations',
        'Meta & Instagram Lead Ads',
        'Google Search PPC Campaigns',
        'High-Converting Agency Websites',
        'WhatsApp CRM & Automation',
        'Viral Video Reels & Creative',
        'Month-to-Month Zero Lock-In',
        'Transparent Daily Reporting',
        '100% Verified GST Billing',
      ];

  return (
    <div className={`py-3.5 border-y overflow-hidden text-xs sm:text-sm font-black tracking-wider uppercase select-none transition-colors ${
      isDark ? 'bg-[#0B0F17] border-zinc-800 text-zinc-300' : 'bg-slate-900 border-slate-800 text-slate-100'
    }`}>
      <div className="animate-marquee whitespace-nowrap flex items-center">
        {items.map((item, idx) => (
          <span key={`m1-${idx}`} className="flex items-center mx-4 sm:mx-6 group transition-colors">
            <span className="text-amber-400 mr-3 text-sm">✦</span>
            <span className="font-extrabold tracking-widest">{item}</span>
          </span>
        ))}
        {items.map((item, idx) => (
          <span key={`m2-${idx}`} className="flex items-center mx-4 sm:mx-6 group transition-colors">
            <span className="text-amber-400 mr-3 text-sm">✦</span>
            <span className="font-extrabold tracking-widest">{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
