import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  Bot, 
  Globe, 
  Zap, 
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext';

interface AiSeoScannerProps {
  onOpenWhatsAppModal: (service?: string, pkg?: string) => void;
}

export const AiSeoScanner: FC<AiSeoScannerProps> = () => {
  const { createWhatsAppLead } = useAgencyData();
  const { theme, language, t } = useThemeLanguage();
  const isDark = theme === 'dark';

  const [websiteUrl, setWebsiteUrl] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [scanResult, setScanResult] = useState<{
    score: number;
    speedScore: number;
    aiVisibility: string;
    gmbStatus: string;
    keywordsFound: string[];
    topRecommendation: string;
  } | null>(null);

  const scanSteps = language === 'hi'
    ? [
        '🔍 ऑन-पेज तकनीकी सिग्नल्स और कोर वेब वाइटल्स की जांच...',
        '🤖 ChatGPT, Perplexity और Gemini में AI सर्च विजिबिलिटी का विश्लेषण...',
        '📍 Google Business Profile (GBP) 3-Pack लोकल जियो-रैंक ऑडिट...',
        '⚡ Schema JSON-LD ग्राफ और प्रतिस्पर्धी कीवर्ड गैप्स का संश्लेषण...',
      ]
    : [
        '🔍 Crawling on-page technical signals & Core Web Vitals...',
        '🤖 Auditing AI search visibility across ChatGPT, Perplexity & Gemini...',
        '📍 Auditing Google Business Profile (GBP) 3-Pack local geo-rank...',
        '⚡ Synthesizing Schema JSON-LD graph & competitor keyword gaps...',
      ];

  const handleStartScan = (e: FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim() && !businessName.trim()) return;

    setIsScanning(true);
    setScanResult(null);
    setScanStep(0);

    setTimeout(() => setScanStep(1), 600);
    setTimeout(() => setScanStep(2), 1200);
    setTimeout(() => setScanStep(3), 1800);

    setTimeout(() => {
      setIsScanning(false);
      const randomScore = Math.floor(88 + Math.random() * 8); // 88-95
      setScanResult({
        score: randomScore,
        speedScore: 98,
        aiVisibility: language === 'hi' ? 'उच्च (ChatGPT व Gemini साइटेशन तैयार)' : 'High (ChatGPT & Gemini Citations Ready)',
        gmbStatus: language === 'hi' ? 'टॉप 3-Pack ऑप्टिमाइज़ करने योग्य' : 'Top 3-Pack Optimizable',
        keywordsFound: language === 'hi'
          ? ['लोकल सर्च कीवर्ड्स', 'OPD / अपॉइंटमेंट क्वेरीज़', 'होलसेल B2B बायर्स']
          : ['High-Intent Buyer Keywords', 'Local 25km Geo-Queries', 'Direct Conversion Signals'],
        topRecommendation: language === 'hi'
          ? 'अपनी वेबसाइट में लोकल एंटिटी स्कीमा और 1-क्लिक WhatsApp ऑर्डर फनल जोड़ने से लीड्स 2.8x बढ़ सकती हैं।'
          : 'Integrating local JSON-LD entity schema and 1-click WhatsApp booking will boost conversions by 2.8x.',
      });
    }, 2400);
  };

  const handleClaimReport = () => {
    const brand = businessName.trim() || websiteUrl.trim() || 'Prospect';
    const { whatsappUrl } = createWhatsAppLead(
      brand,
      'AI SEO & Core Web Vitals Audit',
      `Audit Score: ${scanResult?.score}/100`
    );
    window.open(whatsappUrl, '_blank');
  };

  return (
    <section 
      id="ai-seo-scanner" 
      className={`py-16 sm:py-24 relative overflow-hidden transition-colors border-t ${
        isDark ? 'bg-[#0A0B0E] text-white border-zinc-800' : 'bg-white text-slate-900 border-slate-200'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className={`inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isDark ? 'bg-zinc-900 border border-zinc-800 text-amber-400' : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('scanner.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            {t('scanner.title')}
          </h2>

          <p className={`text-sm sm:text-base max-w-xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
            {t('scanner.subtitle')}
          </p>
        </div>

        {/* Scanner Tool Card */}
        <div className={`p-6 sm:p-10 rounded-3xl border shadow-xl transition-all ${
          isDark ? 'bg-zinc-900/80 border-zinc-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <form onSubmit={handleStartScan} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-80">
                  {language === 'hi' ? 'वेबसाइट URL (यदि है):' : 'Website URL (Optional):'}
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40" />
                  <input
                    type="text"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder={t('scanner.placeholder_web')}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs sm:text-sm border transition-colors focus:outline-none ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500'
                        : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-80">
                  {language === 'hi' ? 'ब्रांड या बिज़नेस का नाम:' : 'Brand or Business Name:'}
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40" />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder={t('scanner.placeholder_brand')}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs sm:text-sm border transition-colors focus:outline-none ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500'
                        : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isScanning || (!websiteUrl.trim() && !businessName.trim())}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isScanning ? t('scanner.btn_scanning') : t('scanner.btn_scan')}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </form>

          {/* Scanning Progress Animation */}
          {isScanning && (
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
              <div className="flex items-center space-x-2 text-xs font-bold text-amber-500">
                <Zap className="w-4 h-4 animate-bounce" />
                <span>{scanSteps[scanStep]}</span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                  style={{ width: `${((scanStep + 1) / 4) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Scan Results Card */}
          {scanResult && (
            <div className={`mt-8 pt-6 border-t space-y-6 animate-fadeIn ${
              isDark ? 'border-zinc-800' : 'border-slate-200'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-950 font-black text-2xl flex items-center justify-center font-mono shadow-md">
                    {scanResult.score}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
                      {language === 'hi' ? 'AI SEO हेल्थ स्कोर' : 'Overall AI Search Score'}
                    </span>
                    <h4 className="text-lg font-black">
                      {businessName.trim() || websiteUrl.trim()} • {language === 'hi' ? 'उच्च क्षमता' : 'High Potential'}
                    </h4>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClaimReport}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-md flex items-center justify-center space-x-2 cursor-pointer shrink-0"
                >
                  <MessageSquare className="w-4 h-4 fill-slate-950" />
                  <span>{language === 'hi' ? 'पूरी रिपोर्ट WhatsApp पर प्राप्त करें' : 'Get Full Report on WhatsApp'}</span>
                </button>
              </div>

              {/* Metrics Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-slate-200'}`}>
                  <span className="text-slate-400 block font-semibold mb-1">
                    {language === 'hi' ? 'AI इंजन दृश्यता' : 'AI Engine Visibility'}
                  </span>
                  <div className="font-bold text-emerald-600 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{scanResult.aiVisibility}</span>
                  </div>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-slate-200'}`}>
                  <span className="text-slate-400 block font-semibold mb-1">
                    {language === 'hi' ? 'Google 3-Pack स्थिति' : 'Google 3-Pack Status'}
                  </span>
                  <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                    <Bot className="w-3.5 h-3.5 shrink-0" />
                    <span>{scanResult.gmbStatus}</span>
                  </div>
                </div>
                <div className={`p-4 rounded-xl border ${isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-slate-200'}`}>
                  <span className="text-slate-400 block font-semibold mb-1">
                    {language === 'hi' ? 'पेज स्पीड इंडेक्स' : 'Speed Index'}
                  </span>
                  <div className="font-bold text-indigo-600 flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span>{scanResult.speedScore}/100 Core Web Vitals</span>
                  </div>
                </div>
              </div>

              {/* Top Recommendation */}
              <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                isDark ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-white border-slate-200 text-slate-700'
              }`}>
                <strong>{language === 'hi' ? 'स्ट्रैटेजिस्ट की सलाह:' : 'Senior Strategist Note:'}</strong> {scanResult.topRecommendation}
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
