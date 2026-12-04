import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { roleLabel, roleNav } from '@/domain/ebi/auth/roleGuide';
import { useSession } from '@/shared/auth/SessionContext';
import { UserAvatar } from '@/shared/components/UserAvatar';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  const perfilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!perfilAberto) return;
    const fechar = (event: MouseEvent) => {
      if (!perfilRef.current?.contains(event.target as Node)) setPerfilAberto(false);
    };
    document.addEventListener('mousedown', fechar);
    return () => document.removeEventListener('mousedown', fechar);
  }, [perfilAberto]);

  const fecharMenus = () => {
    setMenuOpen(false);
    setPerfilAberto(false);
  };

  const sair = () => {
    fecharMenus();
    void signOut().finally(() => navigate('/login'));
  };

  const links = user ? roleNav(user.role) : [];

  return (
    <nav className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link to={user ? links[0]?.to ?? '/' : '/'} onClick={fecharMenus} className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 text-xl font-black text-white shadow-lg shadow-emerald-500/20">
            E
          </div>
          <div>
            <p className="text-lg font-black tracking-tight text-slate-900">EBI System</p>
            <p className="text-xs font-medium text-slate-500">Espaço Bíblico Infantil</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:order-3">
          {loading ? (
            <span className="h-10 w-10 animate-pulse rounded-full bg-slate-200" />
          ) : (
            user && (
              <div className="relative" ref={perfilRef}>
                <button
                  type="button"
                  onClick={() => setPerfilAberto((aberto) => !aberto)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-left shadow-sm transition hover:border-slate-300"
                  aria-expanded={perfilAberto}
                  aria-label={`Perfil de ${user.nome}, ${roleLabel(user.role)}`}
                >
                  <UserAvatar name={user.nome} role={user.role} size="sm" />
                  <span className="hidden max-w-[9rem] sm:block">
                    <span className="block truncate text-sm font-bold text-slate-900">{user.nome}</span>
                    <span className="block text-xs font-medium text-slate-500">{roleLabel(user.role)}</span>
                  </span>
                </button>
                {perfilAberto && (
                  <div className="absolute right-0 z-50 mt-3 w-64 rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/10">
                    <div className="flex items-center gap-3 px-2 py-2">
                      <UserAvatar name={user.nome} role={user.role} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{user.nome}</p>
                        <p className="text-xs font-medium text-slate-500">{roleLabel(user.role)}</p>
                      </div>
                    </div>
                    <Link
                      to="/perfil"
                      onClick={fecharMenus}
                      className="mt-1 block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Meu perfil
                    </Link>
                    <button
                      type="button"
                      onClick={sair}
                      className="block w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Sair
                    </button>
                  </div>
                )}
              </div>
            )
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((aberto) => !aberto)}
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm sm:hidden"
          >
            {menuOpen ? 'Fechar' : 'Menu'}
          </button>
        </div>

        <div
          className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-2 sm:order-2 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-3`}
        >
          {loading ? (
            <span className="hidden h-10 w-40 animate-pulse rounded-full bg-slate-200 sm:inline-block" />
          ) : user ? (
            links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={fecharMenus}
                className={({ isActive }) =>
                  `w-full rounded-full px-4 py-2 text-center text-sm font-semibold transition sm:w-auto ${
                    isActive ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))
          ) : (
            <>
              <NavLink
                to="/"
                onClick={fecharMenus}
                className={({ isActive }) =>
                  `w-full rounded-full px-4 py-2 text-center text-sm font-semibold transition sm:w-auto ${
                    isActive ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                Início
              </NavLink>
              <Link
                to="/login"
                onClick={fecharMenus}
                className="w-full rounded-full bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
              >
                Entrar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
