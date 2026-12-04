import { useEffect, useMemo, useState } from 'react';

import { fetchRegisteredChildren, type RegisteredChild } from '@/domain/ebi/services/ebi';
import { useSession } from '@/shared/auth/SessionContext';

export default function CriancasCadastradasPage() {
  const { user } = useSession();
  const [criancas, setCriancas] = useState<RegisteredChild[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    void fetchRegisteredChildren()
      .then((lista) => {
        if (ativo) setCriancas(lista);
      })
      .catch(() => {
        if (ativo) setErro('Não foi possível carregar os cadastros.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    if (!termo) return criancas;
    return criancas.filter((crianca) =>
      [crianca.nome, crianca.responsavelNome, crianca.responsavelEmail, crianca.comumNome]
        .join(' ')
        .toLocaleLowerCase('pt-BR')
        .includes(termo)
    );
  }, [busca, criancas]);

  const titulo = user?.role === 'master' ? 'Crianças de todas as comuns' : 'Crianças da comum';

  return (
    <div className="space-y-6">
      <section className="page-shell">
        <p className="status-chip bg-slate-900 text-white">Cadastros</p>
        <h1 className="page-title">{titulo}</h1>
        <p className="page-subtitle">
          Lista de crianças cadastradas, independente de haver EBI aberto no dia. A presença do culto continua no painel.
        </p>

        <div className="mt-6 max-w-md">
          <label className="app-label" htmlFor="busca-criancas">
            Buscar
          </label>
          <input
            id="busca-criancas"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Nome, responsável ou comum"
            className="app-input"
          />
        </div>
      </section>

      {carregando && <p className="glass-card text-sm text-slate-500">Carregando cadastros…</p>}
      {erro && <p className="glass-card text-sm font-medium text-rose-700">{erro}</p>}

      {!carregando && !erro && filtradas.length === 0 && (
        <p className="glass-card text-sm text-slate-500">Nenhuma criança cadastrada.</p>
      )}

      {!carregando && !erro && filtradas.length > 0 && (
        <section className="space-y-4">
          {filtradas.map((crianca) => (
            <article key={crianca.id} className="page-shell">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{crianca.nome}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Responsável: {crianca.responsavelNome} · {crianca.responsavelEmail}
                  </p>
                </div>
                <span className={crianca.ativa ? 'status-chip-green' : 'status-chip-rose'}>
                  {crianca.ativa ? 'Ativa' : 'Inativa'}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <p className="text-sm text-slate-600">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">Comum</span>
                  {crianca.comumNome}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">Idade</span>
                  {crianca.idade === null ? 'Não informada' : `${crianca.idade} anos`}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">Nascimento</span>
                  {crianca.dataNascimento ?? 'Não informado'}
                </p>
              </div>
              {crianca.observacoes && <p className="mt-3 text-sm leading-6 text-slate-600">{crianca.observacoes}</p>}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
