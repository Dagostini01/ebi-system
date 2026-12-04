import { Route } from 'react-router-dom';

import { RequireRole } from '@/shared/auth/RequireRole';

import PerfilPage from './pages/PerfilPage';

export const perfilRoutes = (
  <Route
    path="/perfil"
    element={
      <RequireRole allow={['responsavel', 'admin', 'coordenador', 'master']}>
        <PerfilPage />
      </RequireRole>
    }
  />
);
