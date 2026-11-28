import type { FC } from 'react';
import { Globe, Shield, LifeBuoy, Sparkles } from 'lucide-react';
import type { PortalType } from '../../../utils/portalRouting';

interface SubdomainSwitcherProps {
  activePortal: PortalType;
  onSwitchPortal: (portal: PortalType) => void;
}

export const SubdomainSwitcher: FC<SubdomainSwitcherProps> = ({
  activePortal,
  onSwitchPortal,
}) => {
  return (
    <div className="bg-slate-950 text-white border-b border-slate-800 text-xs py-2 px-3 sm:px-4 z-50 sticky top-0 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-bold text-slate-300 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>लाइव डेमो सब-डोमेन स्विचर (Sub-Domain Architecture):</span>
          </span>
        </div>

        {/* 3 Portal Tabs */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800 text-[11px]">
          {/* 1. Public Website */}
          <button
            onClick={() => onSwitchPortal('public')}
            className={`px-3 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
              activePortal === 'public'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Public Website (domain.com)"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>पब्लिक वेबसाइट</span>
            <span className="text-[9px] opacity-75 font-mono hidden md:inline">(.com)</span>
          </button>

          {/* 2. Customer Support Desk */}
          <button
            onClick={() => onSwitchPortal('support')}
            className={`px-3 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
              activePortal === 'support'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Customer Support Subdomain (support.domain.com)"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>कस्टमर सपोर्ट डेस्क</span>
            <span className="text-[9px] opacity-75 font-mono hidden md:inline">(support.*)</span>
          </button>

          {/* 3. Admin CRM & Excel Desk */}
          <button
            onClick={() => onSwitchPortal('admin')}
            className={`px-3 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
              activePortal === 'admin'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Admin CRM Subdomain (admin.domain.com)"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>एडमिन CRM व Excel</span>
            <span className="text-[9px] opacity-75 font-mono hidden md:inline">(admin.*)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
