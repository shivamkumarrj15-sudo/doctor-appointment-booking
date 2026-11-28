import { useState } from 'react';
import type { FC, ReactNode, FormEvent } from 'react';
import { Lock, ShieldAlert, ArrowRight, ArrowLeft, KeyRound } from 'lucide-react';

interface AdminAuthGateProps {
  children: ReactNode;
  onBackToPublic: () => void;
}

const DEFAULT_ADMIN_PIN = '5014'; // Configured for agency director Shivam Kumar

export const AdminAuthGate: FC<AdminAuthGateProps> = ({ children, onBackToPublic }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('agency_admin_authenticated') === 'true';
  });

  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === DEFAULT_ADMIN_PIN) {
      sessionStorage.setItem('agency_admin_authenticated', 'true');
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPin('');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('agency_admin_authenticated');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-white">
        <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
          
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-[70px] pointer-events-none" />

          {/* Icon */}
          <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center mb-5">
            <Lock className="w-7 h-7" />
          </div>

          <div className="text-center space-y-1 mb-6">
            <h3 className="text-xl font-black text-white">
              Agency Operations Desk (CRM)
            </h3>
            <p className="text-xs text-slate-400">
              यह आंतरिक प्रशासनिक क्षेत्र है। डेटा सुरक्षा हेतु 4-अंकों का पिन दर्ज करें।
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>एंटर 4-Digit एडमिन पिन:</span>
                <span className="text-[10px] text-slate-500 font-mono">डिफ़ॉल्ट: 5014</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  maxLength={6}
                  autoFocus
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    if (error) setError(false);
                  }}
                  placeholder="• • • •"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 text-white font-mono text-center tracking-widest text-lg border focus:outline-none transition-colors ${
                    error ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-orange-500'
                  }`}
                />
              </div>
              {error && (
                <p className="text-[11px] text-rose-400 mt-1.5 flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>गलत पिन! केवल अधिकृत एजेंसी स्टाफ ही एक्सेस कर सकता है।</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-orange-500/20 flex items-center justify-center space-x-2 transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <span>CRM अनलॉक करें</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <button
              onClick={onBackToPublic}
              className="text-xs text-slate-400 hover:text-white inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>पब्लिक वेबसाइट पर वापस लौटें</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // Once authenticated, provide a top banner with Lock button
  return (
    <div className="relative">
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-slate-200">
            Secure Admin Session Active (Shivam Web Agency Internal CRM)
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="text-[11px] text-slate-400 hover:text-rose-400 font-bold px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          🔒 Lock & Logout CRM
        </button>
      </div>
      {children}
    </div>
  );
};
