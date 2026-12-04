import { Navigate, Route } from 'react-router-dom';

import AdminDashboardPage from '@/features/admin/pages/AdminDashboardPage';
import AdminPresencasDoDiaPage from '@/features/admin/pages/AdminPresencasDoDiaPage';
import CadastrarCoordenadorPage from '@/features/admin/pages/CadastrarCoordenadorPage';
import CriancasCadastradasPage from '@/features/criancas/pages/CriancasCadastradasPage';
import { RequireRole } from '@/shared/auth/RequireRole';

export const adminRoutes = (
  <>
    <Route
      path="/admin/dashboard"
      element={
        <RequireRole allow={['admin']}>
          <AdminDashboardPage />
        </RequireRole>
      }
    />
    <Route
      path="/admin/cadastrar-coordenador"
      element={
        <RequireRole allow={['admin']}>
          <CadastrarCoordenadorPage />
        </RequireRole>
      }
    />
    <Route
      path="/admin/criancas"
      element={
        <RequireRole allow={['admin']}>
          <CriancasCadastradasPage />
        </RequireRole>
      }
    />
    <Route
      path="/admin/presencas-do-dia"
      element={
        <RequireRole allow={['admin']}>
          <AdminPresencasDoDiaPage />
        </RequireRole>
      }
    />
    <Route path="/admin/escanear" element={<Navigate to="/coordenador/escanear" replace />} />
  </>
);
