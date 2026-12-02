import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { PublicShell } from '../App';
import { ContactPortalView } from '../components/portals/ContactPortalView';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublicShell subdomain="contact">
      <ContactPortalView />
    </PublicShell>
  </StrictMode>
);
