import { getApiBaseUrl } from '@/shared/lib/env';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type JsonMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function apiRequest<T>(
  path: string,
  options: { method?: JsonMethod; body?: unknown; headers?: Record<string, string> } = {},
  allowRefresh = true
): Promise<T> {
  const response = await send(path, options);

  if (response.status === 401 && allowRefresh && !path.startsWith('/auth/')) {
    const refreshed = await send('/auth/refresh', { method: 'POST' });
    if (refreshed.ok) return apiRequest(path, options, false);
  }

  const text = await response.text();
  const parsed = text ? safeJsonParse(text) : undefined;
  if (!response.ok) {
    throw new ApiError(messageFrom(parsed, response.statusText), response.status, parsed);
  }
  return parsed as T;
}

async function send(
  path: string,
  options: { method?: JsonMethod; body?: unknown; headers?: Record<string, string> }
): Promise<Response> {
  const base = getApiBaseUrl();
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = { ...options.headers };
  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(url, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
}

function messageFrom(parsed: unknown, fallback: string): string {
  if (parsed && typeof parsed === 'object' && 'error' in parsed) {
    const message = (parsed as { error?: { message?: unknown } }).error?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback || 'Não foi possível concluir a operação.';
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
