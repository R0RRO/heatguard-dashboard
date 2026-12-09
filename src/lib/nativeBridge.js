// Puente con la app Android (window.HeatGuardNative, ver android/.../WebBridge.java).
// Dentro de la app, el servicio nativo mantiene el Bluetooth con el clip, sube las lecturas y recibe los comandos
// del servidor; la página solo muestra su estado y le pide acciones.

export const native = () => (typeof window !== 'undefined' && window.HeatGuardNative) || null;

const parse = (json) => { try { return JSON.parse(json); } catch { return null; } };
// el servicio busca el clip (scanning) o se conecta: para la pantalla es «conectando»
const LINK = { off: 'off', scanning: 'connecting', connecting: 'connecting', connected: 'connected', reconnecting: 'reconnecting' };

export function parseClipState(json) {
  const s = parse(json) || {};
  return {
    link: { status: LINK[s.status] || 'off', deviceName: s.deviceName || null, error: s.error || null },
    last: s.msg || null,
    lastAt: s.lastAt || 0,
    sent: { ok: s.sentOk || 0, fail: s.sentFail || 0 },
    stream: s.streamOk ? 'connected' : 'reconnecting',
    heat: s.heatLabel ? { source: 'wbgt', label: s.heatLabel } : null,
    notice: s.notice ? { text: s.notice, at: s.noticeAt || 0 } : null,
    expired: s.expired === true,   // el servidor rechazó la sesión del servicio: hay que volver a entrar
  };
}

export function parseNativeSession(json) {
  const s = parse(json);
  return s && s.token && s.user ? { token: s.token, user: s.user } : null;
}
