/**
 * "Recordar mis datos en este dispositivo": the client's name, phone and email, kept only in
 * this browser's localStorage when they tick the box. Never sent anywhere by this code; a
 * cleared or blocked storage simply means nothing is remembered.
 */
export interface RememberedClient {
  name: string;
  phone: string;
  email: string;
}

const KEY = "agendomx.client.v1";
const MAX = { name: 80, phone: 30, email: 254 } as const;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");

/** Reads and sanitizes what was saved; null when there is nothing usable. */
export function parseRemembered(raw: string | null): RememberedClient | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return null;
    const record = data as Record<string, unknown>;
    const client = { name: text(record.name, MAX.name), phone: text(record.phone, MAX.phone), email: text(record.email, MAX.email) };
    return client.name || client.phone ? client : null;
  } catch {
    return null;
  }
}

export function loadRememberedClient(): RememberedClient | null {
  try {
    return parseRemembered(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveRememberedClient(client: RememberedClient): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ name: client.name.trim(), phone: client.phone.trim(), email: client.email.trim() }));
  } catch {
    // Private mode or blocked storage: nothing to remember, nothing to break.
  }
}

export function forgetRememberedClient(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Same as above.
  }
}
