import { Navigate, useLocation } from 'react-router-dom';

import { ROLE_HOME } from '@/domain/ebi/auth/roleGuide';
import type { SessionRole } from '@/domain/ebi/services/ebi';

import { useSession } from './SessionContext';

export function SessionLoading() {
  return <p className="page-shell text-sm text-slate-500">Carregando sessão…</p>;
}

export function RequireRole({ allow, children }: { allow: SessionRole[]; children: React.ReactNode }) {
  const { user, loading } = useSession();
  const location = useLocation();

  if (loading) return <SessionLoading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!allow.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSession();

  if (loading) return <SessionLoading />;
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}
