import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { ContactPortalView } from '../components/portals/ContactPortalView';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContactPortalView />
  </StrictMode>
);
