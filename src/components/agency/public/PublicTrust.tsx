import type { FC } from 'react';
import { TrendingUp, MapPin, CheckCircle2 } from 'lucide-react';
import { AGENCY_CONFIG } from '../../../config/agencyData';

export const PublicTrust: FC = () => {
  const caseStudies = [
    {
      title: 'पारीक मैटरनिटी व इनफर्टिलिटी क्लीनिक',
      category: 'Healthcare & IVF • श्रीगंगानगर',
      problem: 'गूगल सर्च पर नाम नहीं आता था और नए मरीज सिर्फ जान-पहचान से आ रहे थे।',
      solution: 'Google Business Profile को टॉप 3-Pack में रैंक कराया और 1-टैप वॉट्सऐप अपॉइंटमेंट फॉर्म लगाया।',
      result: 'पहले 60 दिनों में 3.5x अधिक ओपीडी अपॉइंटमेंट और 90+ नए मरीज प्रति माह।',
      stat: '+250%',
      statLabel: 'मरीजों की कॉल्स में बढ़ोतरी',
    },
    {
      title: 'शेखावत स्टोन & मार्बल एक्सपोर्टर्स',
      category: 'B2B Exports • राजस्थान',
      problem: 'लोकल मार्केट में कॉम्पिटिशन था और बाहर के राज्यों से बड़े खरीदार नहीं मिल रहे थे।',
      solution: 'हाई-स्पीड B2B प्रोडक्ट कैटलॉग वेबसाइट और टारगेटेड गूगल सर्च ऐड्स (B2B Keywords)।',
      result: 'पंजाब, हरियाणा और दिल्ली-एनसीआर से हर हफ्ते 15+ थोक व्यापारी इन्क्वायरी।',
      stat: '₹42 Lakhs',
      statLabel: 'नए राज्यों से कुल डील वैल्यू',
    },
    {
      title: 'रॉयल हेरिटेज एथनिक वियर',
      category: 'Retail & Fashion Boutique • श्रीगंगानगर',
      problem: 'दुकान पर सिर्फ पुराने ग्राहक आते थे, युवा और शादी वाले खरीदार नहीं जुड़ रहे थे।',
      solution: 'स्थानीय 15 किमी क्षेत्र में इंस्टाग्राम रील्स और कैटलॉग लीड ऐड्स का फनल।',
      result: 'शादी के सीजन में पूरे महीने शोरूम की सेल में रिकॉर्ड 2x इजाफा।',
      stat: '4.8x',
      statLabel: 'फेस्टिव कैंपेन पर Ad ROAS',
    },
  ];

  return (
    <section id="case-studies" className="py-16 sm:py-24 bg-stone-50 border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full">
            लोकल बिज़नेस का भरोसा
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
            श्रीगंगानगर के स्थानीय व्यापारियों के वास्तविक परिणाम
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            हम किसी अनजान रिमोट फ्रीलांसर की तरह गायब नहीं होते। हमारा ऑफिस यहीं पुरानी आबादी में है, जहां आप आमने-सामने बैठकर अपनी प्रोग्रेस देख सकते हैं।
          </p>
        </div>

        {/* Case Studies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {caseStudies.map((cs, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <span className="text-xs font-bold text-stone-500 block uppercase tracking-wider">
                  {cs.category}
                </span>

                <h3 className="text-xl font-bold text-stone-900 leading-snug">
                  {cs.title}
                </h3>

                <div className="space-y-2 text-xs sm:text-sm text-stone-600 pt-1">
                  <div>
                    <strong className="text-stone-800">चुनौती:</strong> {cs.problem}
                  </div>
                  <div>
                    <strong className="text-blue-700">हमारा समाधान:</strong> {cs.solution}
                  </div>
                </div>

                <div className="pt-2 text-xs text-stone-700 flex items-start space-x-2 bg-stone-50 p-3 rounded-xl border border-stone-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{cs.result}</span>
                </div>
              </div>

              {/* Stat highlight */}
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <span className="text-2xl font-black text-emerald-700 block">{cs.stat}</span>
                  <span className="text-[11px] text-stone-500 font-medium">{cs.statLabel}</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Physical Office Reassurance Banner */}
        <div className="mt-14 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <MapPin className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-stone-900">
                क्या आप आमने-सामने बैठकर प्लान समझना चाहते हैं?
              </h4>
              <p className="text-xs sm:text-sm text-stone-600">
                हमारे ऑफिस पधारें: <strong>{AGENCY_CONFIG.address}</strong> (निकट केदार चौक, पुरानी आबादी)।
              </p>
            </div>
          </div>

          <a
            href={`tel:${AGENCY_CONFIG.phone}`}
            className="px-6 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm shrink-0 transition-colors shadow-xs"
          >
            कॉल पर मीटिंग तय करें: {AGENCY_CONFIG.phoneFormatted}
          </a>
        </div>
      </div>
    </section>
  );
};
