import type { SessionRole } from '@/domain/ebi/services/ebi';

export const ROLE_HOME: Record<SessionRole, string> = {
  responsavel: '/pai-dashboard',
  admin: '/admin/dashboard',
  coordenador: '/coordenador/dashboard',
  master: '/master/dashboard'
};

export interface RoleNavItem {
  to: string;
  label: string;
}

export interface RoleCapability {
  title: string;
  detail: string;
}

const NAV: Record<SessionRole, RoleNavItem[]> = {
  responsavel: [
    { to: '/pai-dashboard', label: 'Minha família' },
    { to: '/cadastro-filho', label: 'Cadastrar criança' }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Painel' },
    { to: '/admin/criancas', label: 'Crianças' },
    { to: '/admin/cadastrar-coordenador', label: 'Coordenadores' },
    { to: '/admin/presencas-do-dia', label: 'Presenças' }
  ],
  coordenador: [
    { to: '/coordenador/dashboard', label: 'Recepção' },
    { to: '/coordenador/escanear', label: 'Escanear QR' },
    { to: '/coordenador/presencas', label: 'Presenças' }
  ],
  master: [
    { to: '/master/dashboard', label: 'Painel' },
    { to: '/master/criancas', label: 'Crianças' },
    { to: '/master/comuns/nova', label: 'Nova comum' },
    { to: '/master/cadastrar-admin', label: 'Administradores' }
  ]
};

const SUMMARY: Record<SessionRole, string> = {
  responsavel:
    'Esta conta é de responsável. O menu mostra só a família: crianças, QR Code e os horários de entrada e saída dos seus filhos.',
  admin:
    'Esta conta é de administrador da comum. O menu mostra só a gestão do EBI: abrir e encerrar o dia, cadastrar coordenadores e consultar presenças.',
  coordenador:
    'Esta conta é de coordenador. O menu mostra só a recepção: ler o QR quando o EBI está aberto e consultar as presenças do dia.',
  master:
    'Esta conta é do master. O menu mostra só a estrutura do sistema: comuns, dias, horários e o administrador de cada congregação.'
};

const CAPABILITIES: Record<SessionRole, RoleCapability[]> = {
  responsavel: [
    {
      title: 'Cadastrar as crianças da família',
      detail: 'O cadastro vale com o EBI do dia aberto na comum escolhida.'
    },
    {
      title: 'Gerar o QR de cada criança',
      detail: 'O mesmo código serve para a entrada e para a saída.'
    },
    {
      title: 'Acompanhar os horários dos filhos',
      detail: 'A família vê somente as próprias crianças, não a lista da comum.'
    }
  ],
  admin: [
    {
      title: 'Abrir e encerrar o EBI do dia',
      detail: 'A abertura libera a recepção. Depois do encerramento, o QR deixa de ser lido.'
    },
    {
      title: 'Cadastrar coordenadores',
      detail: 'Eles ficam na porta da sua comum. Cada administrador atua só na própria congregação.'
    },
    {
      title: 'Consultar presenças',
      detail: 'Dá para ver o dia de hoje e o histórico por data da sua comum.'
    }
  ],
  coordenador: [
    {
      title: 'Ler o QR na recepção',
      detail: 'A leitura só funciona com o EBI aberto e com uma criança da mesma comum.'
    },
    {
      title: 'Conferir o registro na hora',
      detail: 'A tela mostra o nome da criança, se foi entrada ou saída, e o horário.'
    },
    {
      title: 'Ver as presenças do dia',
      detail: 'A lista é da sua comum. Abrir ou encerrar o EBI continua com o administrador.'
    }
  ],
  master: [
    {
      title: 'Cadastrar comuns',
      detail: 'Cada comum leva cidade, dias da semana e horário do EBI.'
    },
    {
      title: 'Vincular um administrador',
      detail: 'Cada comum ativa tem um administrador. Sem ele, a equipe local não entra.'
    },
    {
      title: 'Acompanhar o sistema',
      detail: 'O painel mostra quais comuns estão sem administrador e se o EBI do dia está aberto.'
    }
  ]
};

export function roleLabel(role: SessionRole): string {
  switch (role) {
    case 'responsavel':
      return 'Responsável';
    case 'admin':
      return 'Administrador';
    case 'coordenador':
      return 'Coordenador';
    case 'master':
      return 'Master';
  }
}

export function roleSummary(role: SessionRole): string {
  return SUMMARY[role];
}

export function roleCapabilities(role: SessionRole): RoleCapability[] {
  return CAPABILITIES[role];
}

export function roleNav(role: SessionRole): RoleNavItem[] {
  return NAV[role];
}

export function roleAvatarClass(role: SessionRole): string {
  switch (role) {
    case 'responsavel':
      return 'bg-emerald-500 text-white';
    case 'admin':
      return 'bg-sky-500 text-white';
    case 'coordenador':
      return 'bg-amber-500 text-white';
    case 'master':
      return 'bg-slate-900 text-white';
  }
}
