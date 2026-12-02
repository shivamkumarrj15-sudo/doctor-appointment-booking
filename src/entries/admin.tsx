import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { AdminProvider } from '../context/AdminContext';
import { AdminDashboard } from '../components/admin/AdminDashboard';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminProvider>
      <AdminDashboard />
    </AdminProvider>
  </StrictMode>
);
