export interface ChildQrPayload {
  version: 1;
  childId: string;
  token: string;
}

export function buildChildQr(childId: string, token: string): string {
  const payload: ChildQrPayload = { version: 1, childId, token };
  return JSON.stringify(payload);
}

export function readQrToken(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const payload = JSON.parse(trimmed) as Record<string, unknown>;
    if (payload.version === 1 && typeof payload.token === 'string' && payload.token.trim().length >= 20) {
      return payload.token.trim();
    }
    return null;
  } catch {
    return trimmed.length >= 20 ? trimmed : null;
  }
}
