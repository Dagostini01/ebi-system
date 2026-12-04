import { Route } from 'react-router-dom';

import { GuestOnly, RequireRole } from '@/shared/auth/RequireRole';

import CadastroFilhoPage from './pages/CadastroFilhoPage';
import CadastroResponsavelPage from './pages/CadastroResponsavelPage';
import PainelResponsavelPage from './pages/PainelResponsavelPage';

export const responsavelRoutes = (
  <>
    <Route path="/register" element={<GuestOnly><CadastroResponsavelPage /></GuestOnly>} />
    <Route
      path="/cadastro-filho"
      element={
        <RequireRole allow={['responsavel']}>
          <CadastroFilhoPage />
        </RequireRole>
      }
    />
    <Route
      path="/pai-dashboard"
      element={
        <RequireRole allow={['responsavel']}>
          <PainelResponsavelPage />
        </RequireRole>
      }
    />
  </>
);
