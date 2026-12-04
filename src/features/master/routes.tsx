import { Route } from 'react-router-dom';

import AdminRegisterPage from '@/features/admin/pages/AdminRegisterPage';
import CriancasCadastradasPage from '@/features/criancas/pages/CriancasCadastradasPage';
import CadastrarComumPage from '@/features/master/pages/CadastrarComumPage';
import MasterDashboardPage from '@/features/master/pages/MasterDashboardPage';
import { RequireRole } from '@/shared/auth/RequireRole';

export const masterRoutes = (
  <>
    <Route
      path="/master/dashboard"
      element={
        <RequireRole allow={['master']}>
          <MasterDashboardPage />
        </RequireRole>
      }
    />
    <Route
      path="/master/comuns/nova"
      element={
        <RequireRole allow={['master']}>
          <CadastrarComumPage />
        </RequireRole>
      }
    />
    <Route
      path="/master/criancas"
      element={
        <RequireRole allow={['master']}>
          <CriancasCadastradasPage />
        </RequireRole>
      }
    />
    <Route
      path="/master/cadastrar-admin"
      element={
        <RequireRole allow={['master']}>
          <AdminRegisterPage />
        </RequireRole>
      }
    />
  </>
);
