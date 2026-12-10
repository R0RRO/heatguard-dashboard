import { loadRate, personalFactor, heatLevel } from './risk.js';

// Cómo se muestra la exposición acumulada (regla del prototipo, sin validar):
// un nivel de 0 a 10 para comparar de un vistazo y el tiempo estimado hasta la pausa para actuar.
// El porcentaje sigue siendo el cálculo interno del clip y de la simulación.

const NIVELES = [
  { max: 3, label: 'Bajo', tone: 'ok' },
  { max: 6, label: 'Moderado', tone: 'warn' },
  { max: 8, label: 'Alto', tone: 'high' },        // desde 70 %: el mismo umbral de cansancio por defecto
  { max: 10, label: 'Descansar', tone: 'alert' }, // 9 = llegó al límite (toca pausa), 10 = la pausa se está atrasando
];
// % de exposición desde el que empieza cada nivel (0 a 10)
const DESDE = [0, 10, 20, 30, 40, 50, 60, 70, 85, 100, 115];
// colores del anillo por tema (variables de index.css, con contraste suficiente en claro y oscuro)
export const LEVEL_COLOR = { ok: 'var(--color-lv-ok)', warn: 'var(--color-lv-warn)', high: 'var(--color-lv-high)', alert: 'var(--color-lv-alert)' };

export function exposureLevel(load) {
  let level = 0;
  if (Number.isFinite(load)) DESDE.forEach((d, i) => { if (load >= d) level = i; });
  const n = NIVELES.find((x) => level <= x.max);
  return { level, label: n.label, tone: n.tone };
}

// Tiempo hasta la pausa al ritmo actual (rate en % por minuto). Durante la pausa, lo que queda de ella.
export function timeToPause({ load, rate, resting = false, pauseLeftMin = 0 }) {
  if (resting) return pauseLeftMin > 0 ? { text: `${pauseLeftMin} min`, hint: 'de pausa', min: pauseLeftMin } : { text: 'Listo', hint: 'pausa cumplida', min: 0 };
  if (load >= 100) return { text: 'Ahora', hint: 'toca descansar', min: 0 };
  if (rate == null || !Number.isFinite(rate)) return { text: '—', hint: 'calculando', min: null };
  const min = rate > 0 ? Math.round((100 - load) / rate) : Infinity;
  if (min > 120) return { text: '+2 h', hint: 'hasta tu pausa', min: Number.isFinite(min) ? min : 999 };
  return { text: `${min} min`, hint: 'hasta tu pausa', min };
}

// «pausa en unos 25 min», «pausa ahora», «pausa en más de 2 h» (sin signos como ~ o +)
export function pausePhrase(t) {
  if (t.min == null) return 'calculando la pausa';
  if (t.text === 'Ahora') return 'pausa ahora';
  if (t.text === '+2 h') return 'pausa en más de 2 h';
  return `pausa en unos ${t.text}`;
}

// Ritmo de subida de la exposición (%/min) con las lecturas del clip de los últimos minutos (al menos 1 min)
export function trendRate(samples) {
  if (samples.length < 2) return null;
  const a = samples[0], b = samples[samples.length - 1];
  const dtMin = (b.t - a.t) / 60000;
  return dtMin >= 1 ? (b.load - a.load) / dtMin : null;
}

// Ritmo actual de un trabajador (%/min), igual que la simulación: calor (WBGT o HI), movimiento y factor personal
export function workerRate(w, th) {
  const heat = heatLevel(w);
  return loadRate(w.env.hi, w.activity, th, personalFactor(w.heightCm, w.weightKg), heat.source === 'wbgt' ? heat.level : null);
}
