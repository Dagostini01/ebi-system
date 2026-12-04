import type {
  AggregatedPresence,
  CheckInEvent,
  Child,
  ChildWithTodayTimes,
  ComumCongregacao,
  EbiDayContext,
  EbiSessionStatus,
  LoginTipo,
  ResponsavelProfile,
  StaffProfile,
  StaffRole,
  Weekday
} from '@/domain/ebi/types';
import { ApiError, apiRequest } from '@/shared/lib/apiClient';

const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'] as const;
const QR_STORAGE_KEY = 'ebi-child-qr';
const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

export type SessionRole = StaffRole | 'responsavel';

export interface PublicComum {
  id: string;
  nome: string;
  cidade: string;
  estado: string;
}

interface ApiUser {
  id: string;
  nome: string;
  email: string;
  role: 'MASTER' | 'ADMIN' | 'COORDENADOR' | 'RESPONSAVEL';
  comumId: string | null;
  mustChangePassword: boolean;
}

interface ApiComum {
  id: string;
  nome: string;
  cidade: string;
  estado: string;
  endereco: string | null;
  timezone: string;
  observacoes: string | null;
  ativa: boolean;
}

interface ApiStaff {
  id: string;
  nome: string;
  email: string;
  role: 'ADMIN' | 'COORDENADOR';
  comumId: string;
  cargo: string | null;
  cpf: string | null;
  telefone: string | null;
  ativo: boolean;
}

interface ApiEbi {
  id: string;
  comumId: string;
  nome: string;
  horarioInicio: string;
  horarioFim: string;
  weekdays: string[];
  ativo: boolean;
}

interface ApiOccurrence {
  id: string;
  ebiConfigId: string;
  comumId: string;
  occurrenceDate: string;
  status: 'AGENDADO' | 'ABERTO' | 'ENCERRADO' | 'CANCELADO';
  openedAt: string | null;
  closedAt: string | null;
}

interface ApiResponsavel {
  id: string;
  nomeExibicao: string;
  email: string;
  telefone: string | null;
  comumId: string;
}

interface ApiChild {
  id: string;
  responsavelProfileId: string;
  comumId: string;
  nome: string;
  dataNascimento: string | null;
  idade: number | null;
  observacoes: string | null;
  ativa: boolean;
  qr?: { token: string };
}

interface ApiPresence {
  id: string;
  ebiOccurrenceId: string;
  childId: string;
  childNome: string;
  comumId: string;
  action: 'ENTRADA' | 'SAIDA';
  scannedAt: string;
}

export function civilToday(timeZone = DEFAULT_TIME_ZONE): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

export async function fetchPublicComuns(): Promise<PublicComum[]> {
  return apiRequest<PublicComum[]>('/comuns/publicas');
}

export async function fetchResponsavelChildren(): Promise<Child[]> {
  const { comum, children } = await loadFamily();
  return children.map((child) => toChild(child, comum));
}

export async function fetchResponsavelChildrenWithTodayTimes(): Promise<ChildWithTodayTimes[]> {
  const { comum, children } = await loadFamily();
  const date = civilToday(comum.timezone);
  const occurrences = await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id));
  const occurrenceIds = new Set(occurrences.map((occurrence) => occurrence.id));

  return Promise.all(
    children.map(async (child) => {
      const events = await apiRequest<ApiPresence[]>(`/criancas/${child.id}/presencas`);
      const today = events.filter((event) => occurrenceIds.has(event.ebiOccurrenceId));
      const entrada = today.find((event) => event.action === 'ENTRADA');
      const saida = today.find((event) => event.action === 'SAIDA');
      return {
        ...toChild(child, comum),
        entradaHoje: entrada ? formatClock(entrada.scannedAt, comum.timezone) : '',
        saidaHoje: saida ? formatClock(saida.scannedAt, comum.timezone) : ''
      };
    })
  );
}

export async function fetchCheckInsForDate(date: string, comumId?: string): Promise<CheckInEvent[]> {
  const groups = await occurrenceGroups(date, comumId);
  const events = await Promise.all(
    groups.flatMap(({ comum, occurrences }) =>
      occurrences.map(async (occurrence) => {
        const presences = await apiRequest<ApiPresence[]>(`/ebi-occurrences/${occurrence.id}/presencas`);
        return presences.map((presence) => toCheckIn(presence, comum));
      })
    )
  );
  return events.flat().sort((left, right) => left.horario.localeCompare(right.horario));
}

export async function fetchAggregatedPresencesForDate(date: string, comumId?: string): Promise<AggregatedPresence[]> {
  const events = await fetchCheckInsForDate(date, comumId);
  const grouped = new Map<string, AggregatedPresence>();

  for (const event of events) {
    const current = grouped.get(event.childId) ?? {
      date,
      childId: event.childId,
      nomeCrianca: event.nome,
      responsavel: '—',
      comumId: event.comumId,
      comum: event.comum,
      entrada: '',
      saida: ''
    };
    if (event.acao === 'entrada' && !current.entrada) current.entrada = event.horario;
    if (event.acao === 'saida') current.saida = event.horario;
    grouped.set(event.childId, current);
  }

  return [...grouped.values()];
}

export async function fetchCurrentStaff(): Promise<StaffProfile> {
  const user = await currentUser();
  if (user.role === 'RESPONSAVEL') throw new Error('Perfil de equipe necessário.');
  const comum = user.comumId ? await apiRequest<ApiComum>(`/comuns/${user.comumId}`) : null;
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    comumId: user.comumId,
    comum: comum?.nome ?? null,
    role: user.role.toLowerCase() as StaffRole
  };
}

export async function fetchCurrentAdmin(): Promise<StaffProfile> {
  return fetchCurrentStaff();
}

export async function fetchCurrentResponsavel(): Promise<ResponsavelProfile> {
  const profile = await apiRequest<ApiResponsavel>('/responsaveis/me');
  const comum = await apiRequest<ApiComum>(`/comuns/${profile.comumId}`);
  return {
    id: profile.id,
    nomeExibicao: profile.nomeExibicao,
    email: profile.email,
    comumId: profile.comumId,
    comum: comum.nome,
    ...(profile.telefone ? { telefone: profile.telefone } : {})
  };
}

export async function fetchTodayEbiContextForStaff(): Promise<EbiDayContext> {
  const user = await currentUser();
  if (!user.comumId) throw new Error('Usuário sem comum.');
  const comum = await apiRequest<ApiComum>(`/comuns/${user.comumId}`);
  return contextFor(comum, civilToday(comum.timezone));
}

export async function fetchTodayEbiContextForAdmin(): Promise<EbiDayContext> {
  return fetchTodayEbiContextForStaff();
}

export async function fetchTodayEbiContextForResponsavel(): Promise<EbiDayContext> {
  const profile = await fetchCurrentResponsavel();
  const comum = await apiRequest<ApiComum>(`/comuns/${profile.comumId}`);
  return contextFor(comum, civilToday(comum.timezone));
}

export async function fetchAllEbiContextsForDate(date: string): Promise<EbiDayContext[]> {
  const comuns = await apiRequest<ApiComum[]>('/comuns');
  return Promise.all(comuns.map((comum) => contextFor(comum, date)));
}

export async function fetchComunsCongregacao(): Promise<ComumCongregacao[]> {
  const comuns = await apiRequest<ApiComum[]>('/comuns');
  return Promise.all(comuns.map((comum) => toComumView(comum)));
}

export interface RegisteredChild {
  id: string;
  nome: string;
  dataNascimento: string | null;
  idade: number | null;
  observacoes: string | null;
  ativa: boolean;
  comumId: string;
  comumNome: string;
  responsavelNome: string;
  responsavelEmail: string;
}

export async function fetchRegisteredChildren(): Promise<RegisteredChild[]> {
  return apiRequest<RegisteredChild[]>('/criancas');
}

export async function fetchComunsSemAdmin(): Promise<ComumCongregacao[]> {
  const comuns = await fetchComunsCongregacao();
  return comuns.filter((comum) => comum.ativa && !comum.adminId);
}

export async function fetchComuns(): Promise<string[]> {
  const comuns = await fetchPublicComuns();
  return comuns.map((comum) => comum.nome);
}

export async function fetchStaffList(): Promise<StaffProfile[]> {
  const user = await currentUser();
  const comuns =
    user.role === 'MASTER'
      ? await apiRequest<ApiComum[]>('/comuns')
      : user.comumId
        ? [await apiRequest<ApiComum>(`/comuns/${user.comumId}`)]
        : [];

  const groups = await Promise.all(
    comuns.map(async (comum) => {
      const team = await teamOf(comum.id);
      return team.map((member) => toStaffMember(member, comum.nome));
    })
  );
  return groups.flat();
}

export async function openTodayEbi(): Promise<EbiDayContext> {
  const user = await currentUser();
  if (!user.comumId) throw new Error('Usuário sem comum.');
  const comum = await apiRequest<ApiComum>(`/comuns/${user.comumId}`);
  const date = civilToday(comum.timezone);
  const weekday = weekdayOf(date);
  const configs = await apiRequest<ApiEbi[]>(`/comuns/${comum.id}/ebis`);
  const config = configs.find((item) => item.ativo && item.weekdays.some((day) => toUiWeekday(day) === weekday));
  if (!config) throw new Error('Hoje não há EBI programado para esta comum.');

  let occurrences = await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id));
  let target = occurrences.find((item) => item.ebiConfigId === config.id && item.status !== 'CANCELADO');
  if (target?.status === 'ENCERRADO') throw new Error('O EBI de hoje já foi encerrado.');
  if (!target) {
    try {
      target = await apiRequest<ApiOccurrence>(`/ebis/${config.id}/occurrences`, {
        method: 'POST',
        body: { date }
      });
    } catch (error) {
      occurrences = await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id));
      target = occurrences.find((item) => item.ebiConfigId === config.id && item.status !== 'CANCELADO');
      if (!target) throw error;
    }
  }
  if (target.status === 'AGENDADO') {
    await apiRequest(`/ebi-occurrences/${target.id}/open`, { method: 'POST' });
  }
  return contextFor(comum, date);
}

export async function closeTodayEbi(): Promise<EbiDayContext> {
  const user = await currentUser();
  if (!user.comumId) throw new Error('Usuário sem comum.');
  const comum = await apiRequest<ApiComum>(`/comuns/${user.comumId}`);
  const date = civilToday(comum.timezone);
  const occurrences = await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id));
  const open = occurrences.find((item) => item.status === 'ABERTO');
  if (!open) throw new Error('Não há EBI aberto para encerrar.');
  await apiRequest(`/ebi-occurrences/${open.id}/close`, { method: 'POST' });
  return contextFor(comum, date);
}

export async function registerScan(qrToken: string): Promise<CheckInEvent> {
  const user = await currentUser();
  if (user.role !== 'COORDENADOR' || !user.comumId) {
    throw new Error('Somente o coordenador registra presença.');
  }
  const comum = await apiRequest<ApiComum>(`/comuns/${user.comumId}`);
  const date = civilToday(comum.timezone);
  const occurrences = await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id));
  const open = occurrences.find((item) => item.status === 'ABERTO');
  if (!open) throw new Error('Não há EBI aberto nesta comum hoje.');

  const event = await apiRequest<ApiPresence>(`/ebi-occurrences/${open.id}/scans`, {
    method: 'POST',
    body: { qrToken, idempotencyKey: crypto.randomUUID() }
  });
  return toCheckIn(event, comum);
}

export async function ensureChildQr(childId: string): Promise<string> {
  const stored = readQrTokens()[childId];
  if (stored) return stored;
  const issued = await apiRequest<{ token: string }>(`/criancas/${childId}/qr`);
  rememberQrToken(childId, issued.token);
  return issued.token;
}

export async function registerChild(input: {
  nome: string;
  idade: number;
  dataNascimento?: string;
  observacoes?: string;
}): Promise<Child> {
  const profile = await fetchCurrentResponsavel();
  const comum = await apiRequest<ApiComum>(`/comuns/${profile.comumId}`);
  const created = await apiRequest<ApiChild>('/responsaveis/me/criancas', {
    method: 'POST',
    body: {
      nome: input.nome.trim(),
      ...(input.dataNascimento ? { dataNascimento: input.dataNascimento } : {}),
      ...(input.observacoes?.trim() ? { observacoes: input.observacoes.trim() } : {})
    }
  });
  if (created.qr?.token) rememberQrToken(created.id, created.qr.token);
  return toChild(created, comum);
}

export async function login(_tipo: LoginTipo, email: string, senha: string): Promise<SessionRole> {
  const result = await apiRequest<{ user: ApiUser }>('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password: senha }
  });
  return result.user.role.toLowerCase() as SessionRole;
}

export async function loginMaster(email: string, senha: string): Promise<void> {
  const role = await login('admin', email, senha);
  if (role !== 'master') {
    await logout();
    throw new Error('Esta entrada é exclusiva do master.');
  }
}

export async function logout(): Promise<void> {
  await apiRequest('/auth/logout', { method: 'POST' });
  sessionStorage.removeItem(QR_STORAGE_KEY);
}

export async function loginAdmin(email: string, senha: string): Promise<SessionRole> {
  return login('admin', email, senha);
}

export async function loginResponsavel(email: string, senha: string): Promise<SessionRole> {
  return login('responsavel', email, senha);
}

export async function registerComum(data: {
  nome: string;
  cidade: string;
  estado: string;
  endereco?: string;
  diasEbi: Weekday[];
  horarioInicio: string;
  horarioFim: string;
  observacoes?: string;
}): Promise<ComumCongregacao> {
  if (data.diasEbi.length === 0) throw new Error('Selecione pelo menos um dia de EBI.');
  const created = await apiRequest<ApiComum>('/comuns', {
    method: 'POST',
    body: {
      nome: data.nome,
      cidade: data.cidade,
      estado: data.estado,
      timezone: DEFAULT_TIME_ZONE,
      ...(data.endereco ? { endereco: data.endereco } : {}),
      ...(data.observacoes ? { observacoes: data.observacoes } : {})
    }
  });
  await apiRequest(`/comuns/${created.id}/ebis`, {
    method: 'POST',
    body: {
      nome: `EBI ${data.nome}`,
      horarioInicio: data.horarioInicio,
      horarioFim: data.horarioFim,
      weekdays: data.diasEbi.map(toApiWeekday)
    }
  });
  return toComumView(created);
}

export async function registerResponsavel(data: Record<string, string>): Promise<void> {
  await apiRequest('/responsaveis', {
    method: 'POST',
    body: {
      nomePai: data.nomePai?.trim() || null,
      nomeMae: data.nomeMae?.trim() || null,
      email: data.email,
      telefone: data.telefone?.trim() || null,
      senha: data.senha,
      comumId: data.comumId
    }
  });
}

export async function registerAdmin(data: {
  nome: string;
  cpf: string;
  cargo?: string;
  email: string;
  senha: string;
  comumId: string;
}): Promise<StaffProfile> {
  const staff = await apiRequest<ApiStaff>(`/comuns/${data.comumId}/admin`, {
    method: 'POST',
    body: {
      nome: data.nome,
      email: data.email,
      senha: data.senha,
      cpf: data.cpf || null,
      ...(data.cargo ? { cargo: data.cargo } : {})
    }
  });
  const comum = await apiRequest<ApiComum>(`/comuns/${data.comumId}`);
  return toStaffMember(staff, comum.nome);
}

export async function registerCoordenador(data: {
  nome: string;
  cpf?: string;
  email: string;
  senha: string;
  comumId: string;
}): Promise<StaffProfile> {
  const staff = await apiRequest<ApiStaff>(`/comuns/${data.comumId}/coordenadores`, {
    method: 'POST',
    body: {
      nome: data.nome,
      email: data.email,
      senha: data.senha,
      ...(data.cpf ? { cpf: data.cpf } : {})
    }
  });
  const comum = await apiRequest<ApiComum>(`/comuns/${data.comumId}`);
  return toStaffMember(staff, comum.nome);
}

export async function setMasterComumAtivo(comumId: string): Promise<void> {
  await apiRequest(`/comuns/${comumId}`);
}

async function currentUser(): Promise<ApiUser> {
  const result = await apiRequest<{ user: ApiUser }>('/auth/me');
  return result.user;
}

export interface SessionUser {
  id: string;
  nome: string;
  email: string;
  role: SessionRole;
  comumId: string | null;
}

export async function fetchSessionUser(): Promise<SessionUser | null> {
  try {
    const user = await currentUser();
    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role.toLowerCase() as SessionRole,
      comumId: user.comumId
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

async function loadFamily(): Promise<{ comum: ApiComum; children: ApiChild[] }> {
  const profile = await apiRequest<ApiResponsavel>('/responsaveis/me');
  const [comum, children] = await Promise.all([
    apiRequest<ApiComum>(`/comuns/${profile.comumId}`),
    apiRequest<ApiChild[]>('/responsaveis/me/criancas')
  ]);
  return { comum, children: children.filter((child) => child.ativa) };
}

async function contextFor(comum: ApiComum, date: string): Promise<EbiDayContext> {
  const weekday = weekdayOf(date);
  const [configs, occurrences] = await Promise.all([
    apiRequest<ApiEbi[]>(`/comuns/${comum.id}/ebis`),
    apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id))
  ]);
  const active = configs.filter((config) => config.ativo);
  const matching = active.filter((config) => config.weekdays.some((day) => toUiWeekday(day) === weekday));
  const relevant = occurrences.filter((occurrence) => occurrence.status !== 'CANCELADO');
  const chosen =
    relevant.find((occurrence) => occurrence.status === 'ABERTO') ??
    relevant.find((occurrence) => occurrence.status === 'ENCERRADO') ??
    relevant[0];
  const schedule = matching[0] ?? active[0];

  return {
    comumId: comum.id,
    comum: comum.nome,
    date,
    weekday,
    diasConfigurados: uniqueWeekdays(active),
    scheduledToday: matching.length > 0,
    horarioInicio: formatTime(schedule?.horarioInicio),
    horarioFim: formatTime(schedule?.horarioFim),
    status: uiStatus(chosen?.status),
    ...(chosen?.openedAt ? { abertoEm: formatClock(chosen.openedAt, comum.timezone) } : {}),
    ...(chosen?.closedAt ? { encerradoEm: formatClock(chosen.closedAt, comum.timezone) } : {})
  };
}

async function toComumView(comum: ApiComum): Promise<ComumCongregacao> {
  const [configs, team] = await Promise.all([apiRequest<ApiEbi[]>(`/comuns/${comum.id}/ebis`), teamOf(comum.id)]);
  const active = configs.filter((config) => config.ativo);
  const admin = team.find((member) => member.role === 'ADMIN' && member.ativo);
  const schedule = active[0];
  return {
    id: comum.id,
    nome: comum.nome,
    cidade: comum.cidade,
    estado: comum.estado,
    diasEbi: uniqueWeekdays(active),
    horarioInicio: formatTime(schedule?.horarioInicio),
    horarioFim: formatTime(schedule?.horarioFim),
    ativa: comum.ativa,
    ...(comum.endereco ? { endereco: comum.endereco } : {}),
    ...(comum.observacoes ? { observacoes: comum.observacoes } : {}),
    ...(admin ? { adminId: admin.id } : {})
  };
}

async function teamOf(comumId: string): Promise<ApiStaff[]> {
  try {
    return await apiRequest<ApiStaff[]>(`/comuns/${comumId}/equipe`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) return [];
    throw error;
  }
}

async function occurrenceGroups(date: string, comumId?: string): Promise<Array<{ comum: ApiComum; occurrences: ApiOccurrence[] }>> {
  const user = await currentUser();
  if (user.role === 'MASTER' && !comumId) {
    const comuns = await apiRequest<ApiComum[]>('/comuns');
    return Promise.all(
      comuns.map(async (comum) => ({
        comum,
        occurrences: await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id))
      }))
    );
  }

  const id = comumId ?? user.comumId;
  if (!id) throw new Error('Usuário sem comum.');
  const comum = await apiRequest<ApiComum>(`/comuns/${id}`);
  return [{ comum, occurrences: await apiRequest<ApiOccurrence[]>(occurrenceQuery(date, comum.id)) }];
}

function toStaffMember(member: ApiStaff, comumNome: string): StaffProfile {
  return {
    id: member.id,
    nome: member.nome,
    email: member.email,
    comumId: member.comumId,
    comum: comumNome,
    role: member.role === 'ADMIN' ? 'admin' : 'coordenador',
    ...(member.cargo ? { cargo: member.cargo } : {}),
    ...(member.cpf ? { cpf: member.cpf } : {})
  };
}

function toChild(child: ApiChild, comum: ApiComum): Child {
  return {
    id: child.id,
    responsavelId: child.responsavelProfileId,
    nome: child.nome,
    idade: child.idade ?? 0,
    codigoRetirada: child.id.slice(0, 8).toUpperCase(),
    comumId: comum.id,
    comum: comum.nome,
    ...(child.dataNascimento ? { dataNascimento: child.dataNascimento } : {}),
    ...(child.observacoes ? { observacoes: child.observacoes } : {})
  };
}

function toCheckIn(event: ApiPresence, comum: ApiComum): CheckInEvent {
  return {
    id: event.id,
    childId: event.childId,
    nome: event.childNome,
    codigo: event.childId.slice(0, 8).toUpperCase(),
    comumId: comum.id,
    comum: comum.nome,
    acao: event.action === 'ENTRADA' ? 'entrada' : 'saida',
    horario: formatClock(event.scannedAt, comum.timezone),
    date: civilDate(event.scannedAt, comum.timezone)
  };
}

function occurrenceQuery(date: string, comumId: string): string {
  return `/ebi-occurrences?date=${date}&comumId=${comumId}`;
}

function weekdayOf(date: string): Weekday {
  const [year, month, day] = date.split('-').map(Number);
  return WEEKDAYS[new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12)).getUTCDay()] ?? 'domingo';
}

function toUiWeekday(value: string): Weekday {
  const normalized = value.toLowerCase();
  return WEEKDAYS.find((day) => day === normalized) ?? 'domingo';
}

function toApiWeekday(value: Weekday): string {
  return value.toUpperCase();
}

function uniqueWeekdays(configs: ApiEbi[]): Weekday[] {
  const present = new Set(configs.flatMap((config) => config.weekdays.map(toUiWeekday)));
  return WEEKDAYS.filter((day) => present.has(day));
}

function uiStatus(status: ApiOccurrence['status'] | undefined): EbiSessionStatus {
  if (status === 'ABERTO') return 'aberto';
  if (status === 'ENCERRADO') return 'encerrado';
  return 'fechado';
}

function formatTime(value: string | undefined): string {
  return value ? value.slice(0, 5) : '';
}

function formatClock(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(new Date(iso));
}

function civilDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(iso));
}

function readQrTokens(): Record<string, string> {
  try {
    const raw = sessionStorage.getItem(QR_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function rememberQrToken(childId: string, token: string): void {
  const tokens = readQrTokens();
  tokens[childId] = token;
  sessionStorage.setItem(QR_STORAGE_KEY, JSON.stringify(tokens));
}
