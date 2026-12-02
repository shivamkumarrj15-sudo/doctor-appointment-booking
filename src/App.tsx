import type { FC, ReactNode } from 'react';
import { PublicProvider } from './context/PublicContext';
import { PublicNavbar } from './components/public/PublicNavbar';
import { PublicFooter } from './components/public/PublicFooter';
import { InquiryDrawerModal } from './components/public/InquiryDrawerModal';
import { SideContactPanel } from './components/public/SideContactPanel';
import type { PublicSubdomainKey } from './types/platform';

export const PublicShell: FC<{
  subdomain: PublicSubdomainKey;
  children: ReactNode;
}> = ({ subdomain, children }) => {
  return (
    <PublicProvider subdomain={subdomain}>
      <div className="min-h-screen flex flex-col bg-[#090A0F] text-white font-sans selection:bg-white selection:text-black overflow-x-hidden">
        <PublicNavbar />
        <main className="flex-1 md:pr-20 2xl:pr-0">{children}</main>
        <PublicFooter />
        <SideContactPanel />
        <InquiryDrawerModal />
      </div>
    </PublicProvider>
  );
};

export default PublicShell;
