import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { PublicShell } from '../App';
import { MainWebsite } from '../components/public/MainWebsite';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublicShell subdomain="main">
      <MainWebsite />
    </PublicShell>
  </StrictMode>
);
