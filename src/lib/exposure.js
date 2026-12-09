import { loadRate, personalFactor, heatLevel } from './risk.js';

// Cómo se muestra la exposición acumulada (regla del prototipo, sin validar):
// un nivel de 0 a 10 para comparar de un vistazo y el tiempo estimado hasta la pausa para actuar.
// El porcentaje sigue siendo el cálculo interno del clip y de la simulación.

const NIVELES = [
  { max: 3, label: 'Bajo', tone: 'ok' },
  { max: 6, label: 'Moderado', tone: 'warn' },
  { max: 9, label: 'Alto', tone: 'high' },        // desde 70 %: el mismo umbral de cansancio por defecto
  { max: 10, label: 'Descansar', tone: 'alert' },
];
export const LEVEL_COLOR = { ok: '#2bb3a3', warn: '#e8c547', high: '#ff6a2b', alert: '#e0283a' };

export function exposureLevel(load) {
  const level = Number.isFinite(load) ? Math.min(10, Math.max(0, Math.floor(load / 10))) : 0;   // 10 solo al llegar al límite
  const n = NIVELES.find((x) => level <= x.max);
  return { level, label: n.label, tone: n.tone };
}

// Tiempo hasta la pausa al ritmo actual (rate en % por minuto). Durante la pausa, lo que queda de ella.
export function timeToPause({ load, rate, resting = false, pauseLeftMin = 0 }) {
  if (resting) return pauseLeftMin > 0 ? { text: `${pauseLeftMin} min`, hint: 'de pausa', min: pauseLeftMin } : { text: 'Listo', hint: 'pausa cumplida', min: 0 };
  if (load >= 100) return { text: 'Ahora', hint: 'toca descansar', min: 0 };
  if (rate == null || !Number.isFinite(rate)) return { text: '—', hint: 'calculando…', min: null };
  const min = rate > 0 ? Math.round((100 - load) / rate) : Infinity;
  if (min > 120) return { text: '+2 h', hint: 'hasta tu pausa', min: Number.isFinite(min) ? min : 999 };
  return { text: `${min} min`, hint: 'hasta tu pausa', min };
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
