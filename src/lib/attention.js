// Selectores de la pantalla «Ahora»: quién necesita atención, la cuadrilla en puntos y el calor de la obra.
import { WBGT_LEVELS } from './risk.js';
import { hiCategory } from './heatIndex.js';
import { SITES } from '../data/seed.js';

const GRAVEDAD = { descanso: 0, cansancio: 1, pausa: 2, normal: 3 };
const norm = (s) => (s === 'finPausa' ? 'pausa' : s);

// Quienes necesitan atención: toca descanso primero, después cansancio; dentro de cada grupo, más exposición primero
export function needsAttention(workers, { max = 4 } = {}) {
  const all = workers
    .filter((w) => !w.resting && (w.status === 'descanso' || w.status === 'cansancio'))
    .sort((a, b) => GRAVEDAD[a.status] - GRAVEDAD[b.status] || b.load - a.load);
  return { items: all.slice(0, max), more: Math.max(0, all.length - max) };
}

// Un punto por trabajador, ordenados por gravedad
export const crewDots = (workers) => workers
  .map((w) => ({ id: w.id, name: w.name, status: norm(w.status) }))
  .sort((a, b) => (GRAVEDAD[a.status] ?? 9) - (GRAVEDAD[b.status] ?? 9));

const pos01 = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

// Calor de la obra para el medidor: WBGT estimado si existe, si no sensación térmica (Heat Index)
export function siteHeat(last) {
  if (last && Number.isFinite(last.wbgt)) {
    const lv = [...WBGT_LEVELS].reverse().find((l) => last.wbgt >= l.minC);
    return { source: 'wbgt', valueC: last.wbgt, level: lv.level, label: lv.label, pos: pos01(last.wbgt, 18, 34) };
  }
  if (last && Number.isFinite(last.hi)) {
    const c = hiCategory(last.hi);
    return { source: 'hi', valueC: last.hi, level: c?.level ?? 0, label: c?.label ?? '', pos: pos01(last.hi, 20, 54) };
  }
  return { source: null, valueC: null, level: 0, label: 'Sin datos', pos: 0 };
}

// Sin el modo presentación solo se ven los clips reales
export const visibleWorkers = (workers, { presentation, liveIds = [] }) => (presentation
  ? workers
  : workers.filter((w) => w.source === 'clip' || liveIds.includes(w.id)));

// El modo presentación manda igual con o sin servidor: apagado (por defecto) no se ve nada de la simulación
// eslint-disable-next-line no-unused-vars
export const presentationOn = ({ serverMode, presentation }) => presentation === true;

// Avisos emergentes: sin el modo presentación, solo los de trabajadores visibles (los generales siempre)
export const visibleToasts = (toasts, { presentation, visibleIds }) => (presentation
  ? toasts
  : toasts.filter((t) => !t.workerId || visibleIds.includes(t.workerId)));

// Calor que muestra «Ahora»: con presentación, el de la obra simulada; sin ella, el WBGT estimado (pronóstico real)
// o la sensación térmica promedio de los clips reales
export function heatSource(last, workers, presentation) {
  if (presentation) return last;
  const his = workers.filter((w) => w.env?.ok && Number.isFinite(w.env.hi)).map((w) => w.env.hi);
  return { wbgt: last?.wbgt ?? NaN, hi: his.length ? his.reduce((a, b) => a + b, 0) / his.length : null };
}

// Obra seleccionada en el panel ('todas' o el id de una obra de SITES): cada trabajador es de la obra de su zona
export function filterBySite(workers, siteId) {
  const site = SITES.find((s) => s.id === siteId);
  return site ? workers.filter((w) => site.zones.includes(w.zoneId)) : workers;
}
