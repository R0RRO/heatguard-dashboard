// Cliente del servidor HeatGuard (server/index.js): sesión, estado compartido y tiempo real
import { native, parseNativeSession } from './nativeBridge.js';

const KEY = 'hg_session';

export function loadSession() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)) || null; } catch { /* sin storage */ }
  // dentro de la app Android, una sesión iniciada antes en la app nativa sirve también para la página
  if (!s && native()?.getSession) s = parseNativeSession(native().getSession());
  return s;
}
export function saveSession(s) {
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* sin storage */ }
  // la app Android guarda la sesión para su servicio de Bluetooth (sube lecturas con ella)
  const n = native();
  if (n) { if (s?.token) n.setSession(JSON.stringify(s)); else n.clearSession(); }
}

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export async function request(path, { token, method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo contactar al servidor. Revisa la conexión.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Error ${res.status}`, res.status);
  return data;
}

export const apiLogin = (usuario, clave) => request('/api/login', { method: 'POST', body: { usuario, clave } });

// Flujo de eventos del servidor (EventSource reconecta solo). handlers: { evento: fn(datos) }
export function openStream(token, handlers, { workerId, onOpen, onError } = {}) {
  const q = new URLSearchParams({ token, ...(workerId ? { workerId } : {}) });
  const es = new EventSource(`/api/stream?${q}`);
  for (const [ev, fn] of Object.entries(handlers)) es.addEventListener(ev, (e) => { try { fn(JSON.parse(e.data)); } catch { /* ignorar */ } });
  es.onopen = () => onOpen?.();
  es.onerror = () => onError?.(es.readyState);
  return es;
}
