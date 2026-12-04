import { Link } from 'react-router-dom';

import { ROLE_HOME, roleLabel, roleSummary } from '@/domain/ebi/auth/roleGuide';
import { useSession } from '@/shared/auth/SessionContext';
import { UserAvatar } from '@/shared/components/UserAvatar';

export default function HomePage() {
  const { user, loading } = useSession();

  if (loading) {
    return <p className="page-shell text-sm text-slate-500">Carregando sessão…</p>;
  }

  if (user) {
    return (
      <section className="page-shell">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <UserAvatar name={user.nome} role={user.role} size="lg" />
          <div>
            <p className="status-chip bg-slate-900 text-white">{roleLabel(user.role)}</p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">Olá, {user.nome}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{roleSummary(user.role)}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to={ROLE_HOME[user.role]} className="primary-button">
            Ir para o meu painel
          </Link>
          <Link to="/perfil" className="ghost-button">
            Ver meu perfil
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <section className="hero-gradient">
        <div className="relative z-10 max-w-3xl">
          <span className="status-chip bg-white/20 text-white">Cuidado com mais organização</span>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Recepção das crianças mais simples, segura e acolhedora.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/90 sm:text-lg">
            O EBI ajuda a registrar entrada, saída e presença do dia para que os responsáveis fiquem tranquilos e a equipe admin trabalhe com mais agilidade.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/register" className="primary-button w-full bg-white text-emerald-700 shadow-white/20 hover:bg-emerald-50 sm:w-auto">
              Começar como responsável
            </Link>
            <Link to="/login" className="ghost-button w-full border-white/40 bg-white/10 text-white hover:bg-white/20 sm:w-auto">
              Entrar no sistema
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="page-shell">
          <div className="page-header">
            <div>
              <p className="status-chip-blue">Fluxo do culto</p>
              <h2 className="page-title">Como o sistema funciona</h2>
              <p className="page-subtitle">
                Cada perfil tem um caminho claro, com menos dúvida e menos retrabalho na porta do EBI.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="glass-card">
              <p className="text-sm font-bold text-emerald-600">1. Responsável</p>
              <h3 className="mt-3 text-lg font-bold text-slate-900">Gera o QR da criança</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Cadastra os filhos, acompanha os horários e apresenta o QR de entrada ou saída quando necessário.
              </p>
            </div>

            <div className="glass-card">
              <p className="text-sm font-bold text-sky-600">2. Equipe</p>
              <h3 className="mt-3 text-lg font-bold text-slate-900">Admin e coordenador</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Administradores gerenciam o EBI da comum; coordenadores apoiam na recepção e leitura dos QR Codes.
              </p>
            </div>

            <div className="glass-card">
              <p className="text-sm font-bold text-amber-600">3. Histórico</p>
              <h3 className="mt-3 text-lg font-bold text-slate-900">Consulta por data</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Visualiza presença do dia e histórico completo para ter controle do que aconteceu em cada culto.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <Link to="/login?tipo=responsavel" className="glass-card block transition hover:-translate-y-1 hover:shadow-lg">
            <p className="status-chip-green">Responsável</p>
            <h3 className="mt-3 text-xl font-bold text-slate-900">Entrar como responsável</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Painel da família, cadastro das crianças e QR Code.
            </p>
          </Link>

          <Link to="/login?tipo=admin" className="glass-card block transition hover:-translate-y-1 hover:shadow-lg">
            <p className="status-chip-blue">Administrador</p>
            <h3 className="mt-3 text-xl font-bold text-slate-900">Entrar como administrador</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Abra o EBI, cadastre coordenadores e consulte as presenças da comum.
            </p>
          </Link>

          <Link to="/login?tipo=coordenador" className="glass-card block transition hover:-translate-y-1 hover:shadow-lg">
            <p className="status-chip-amber">Coordenador</p>
            <h3 className="mt-3 text-xl font-bold text-slate-900">Entrar como coordenador</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Leia os QR Codes e acompanhe as presenças do dia.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
