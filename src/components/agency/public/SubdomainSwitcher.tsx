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
    <div className="bg-[#06080D] text-white border-b border-zinc-800 text-xs py-2 px-3 sm:px-4 z-50 sticky top-0 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-bold text-zinc-300 flex items-center space-x-1.5">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Multi-Subdomain Architecture:</span>
          </span>
        </div>

        {/* 3 Portal Tabs */}
        <div className="flex items-center space-x-1.5 p-1 bg-zinc-900 rounded-xl border border-zinc-800 text-[11px] overflow-x-auto max-w-full">
          {/* 1. Public Website */}
          <button
            onClick={() => onSwitchPortal('public')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activePortal === 'public'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            title="Public Agency Website (apexagency.com)"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Main Website</span>
            <span className="text-[9px] opacity-75 font-mono hidden md:inline">(.com)</span>
          </button>

          {/* 2. Customer Support Desk */}
          <button
            onClick={() => onSwitchPortal('support')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activePortal === 'support'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            title="Customer Support Subdomain (support.apexagency.com)"
          >
            <LifeBuoy className="w-3.5 h-3.5 text-indigo-400" />
            <span>Customer Support</span>
            <span className="text-[9px] opacity-75 font-mono hidden md:inline">(support.*)</span>
          </button>

          {/* 3. Admin CRM & Excel Desk */}
          <button
            onClick={() => onSwitchPortal('admin')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activePortal === 'admin'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            title="Admin CRM Subdomain (admin.apexagency.com - PIN: 5014)"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Admin CRM & Excel</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-black/40 text-amber-300 font-mono font-bold">PIN 5014</span>
          </button>
        </div>
      </div>
    </div>
  );
};
