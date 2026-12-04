import { useEffect, useState } from 'react';

import { roleCapabilities, roleLabel, roleSummary } from '@/domain/ebi/auth/roleGuide';
import { fetchCurrentResponsavel, fetchCurrentStaff } from '@/domain/ebi/services/ebi';
import { useSession } from '@/shared/auth/SessionContext';
import { UserAvatar } from '@/shared/components/UserAvatar';

export default function PerfilPage() {
  const { user } = useSession();
  const [comum, setComum] = useState<string | null>(null);
  const [carregandoComum, setCarregandoComum] = useState(true);

  useEffect(() => {
    if (!user) return;
    let ativo = true;
    setCarregandoComum(true);

    const pedido =
      user.role === 'responsavel'
        ? fetchCurrentResponsavel().then((perfil) => perfil.comum)
        : fetchCurrentStaff().then((perfil) => perfil.comum);

    void pedido
      .then((nome) => {
        if (ativo) setComum(nome);
      })
      .catch(() => {
        if (ativo) setComum(null);
      })
      .finally(() => {
        if (ativo) setCarregandoComum(false);
      });

    return () => {
      ativo = false;
    };
  }, [user]);

  if (!user) return null;

  const capacidades = roleCapabilities(user.role);
  const lugar = user.role === 'master' ? 'Todas as comuns' : carregandoComum ? 'Carregando…' : comum || 'Comum não vinculada';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="page-shell">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <UserAvatar name={user.nome} role={user.role} size="lg" />
          <div>
            <p className="status-chip bg-slate-900 text-white">{roleLabel(user.role)}</p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">{user.nome}</h1>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">{lugar}</p>
          </div>
        </div>
        <p className="mt-6 text-sm leading-6 text-slate-600">{roleSummary(user.role)}</p>
      </section>

      <section className="page-shell">
        <h2 className="text-lg font-black text-slate-900">O que você pode fazer</h2>
        <ul className="mt-4 space-y-3">
          {capacidades.map((item) => (
            <li key={item.title} className="glass-card">
              <p className="font-bold text-slate-900">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
