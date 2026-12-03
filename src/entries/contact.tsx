import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { PublicProvider } from '../context/PublicContext';
import { ContactPortalView } from '../components/portals/ContactPortalView';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublicProvider subdomain="contact">
      <ContactPortalView />
    </PublicProvider>
  </StrictMode>
);
