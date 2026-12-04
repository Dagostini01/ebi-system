import { Route } from 'react-router-dom';

import AdminPresencasDoDiaPage from '@/features/admin/pages/AdminPresencasDoDiaPage';
import AdminScanQrPage from '@/features/admin/pages/AdminScanQrPage';
import CoordenadorDashboardPage from '@/features/coordenador/pages/CoordenadorDashboardPage';
import { RequireRole } from '@/shared/auth/RequireRole';

export const coordenadorRoutes = (
  <>
    <Route
      path="/coordenador/dashboard"
      element={
        <RequireRole allow={['coordenador']}>
          <CoordenadorDashboardPage />
        </RequireRole>
      }
    />
    <Route
      path="/coordenador/escanear"
      element={
        <RequireRole allow={['coordenador']}>
          <AdminScanQrPage />
        </RequireRole>
      }
    />
    <Route
      path="/coordenador/presencas"
      element={
        <RequireRole allow={['coordenador']}>
          <AdminPresencasDoDiaPage />
        </RequireRole>
      }
    />
  </>
);
