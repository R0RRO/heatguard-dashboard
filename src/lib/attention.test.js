// Pruebas de los selectores de la pantalla «Ahora» (quién necesita atención, cuadrilla en puntos, calor de la obra)
import test from 'node:test';
import assert from 'node:assert/strict';
import { needsAttention, crewDots, siteHeat, visibleWorkers, presentationOn, visibleToasts, heatSource, filterBySite } from './attention.js';
import { SITES } from '../data/seed.js';
import { WBGT_LEVELS } from './risk.js';

test('needsAttention: primero toca descanso, luego cansancio, por exposición', () => {
  const r = needsAttention([
    { id: 'a', status: 'cansancio', load: 90 }, { id: 'b', status: 'descanso', load: 70 },
    { id: 'c', status: 'descanso', load: 95 }, { id: 'd', status: 'normal', load: 99 },
  ]);
  assert.deepEqual(r.items.map((w) => w.id), ['c', 'b', 'a']);
  assert.equal(r.more, 0);
});

test('needsAttention: con 15 en descanso muestra 4 y cuenta 11 más', () => {
  const ws = Array.from({ length: 15 }, (_, i) => ({ id: `w${i}`, status: 'descanso', load: 50 + i }));
  const r = needsAttention(ws, { max: 4 });
  assert.equal(r.items.length, 4);
  assert.equal(r.more, 11);
});

test('needsAttention: quien ya está en pausa no aparece', () => {
  const r = needsAttention([{ id: 'a', status: 'descanso', load: 90, resting: true }]);
  assert.deepEqual(r.items, []);
});

test('crewDots: descanso primero y finPausa cuenta como pausa', () => {
  const d = crewDots([{ id: 'a', status: 'normal' }, { id: 'b', status: 'finPausa' }, { id: 'c', status: 'descanso' }, { id: 'e', status: 'cansancio' }]);
  assert.deepEqual(d.map((x) => x.status), ['descanso', 'cansancio', 'pausa', 'normal']);
});

test('siteHeat: con WBGT usa el nivel y ubica la aguja entre 18 y 34 °C', () => {
  const h = siteHeat({ wbgt: 29.4, hi: 34.9 });
  assert.equal(h.source, 'wbgt');
  assert.equal(h.level, 3);
  assert.equal(h.label, WBGT_LEVELS[3].label);
  assert.ok(Math.abs(h.pos - (29.4 - 18) / 16) < 1e-9);
});

test('siteHeat: sin WBGT usa la sensación térmica', () => {
  const h = siteHeat({ wbgt: NaN, hi: 34.9 });
  assert.equal(h.source, 'hi');
  assert.equal(h.valueC, 34.9);
});

test('siteHeat: sin datos', () => {
  assert.equal(siteHeat(undefined).source, null);
});

test('visibleWorkers: sin presentación y sin clips reales no queda nadie', () => {
  assert.deepEqual(visibleWorkers([{ id: 'a', source: 'sim' }], { presentation: false, liveIds: [] }), []);
});

test('visibleWorkers: sin presentación deja los clips reales y los enlazados', () => {
  const ws = [{ id: 'a', source: 'sim' }, { id: 'b', source: 'clip' }, { id: 'c', source: 'sim' }];
  assert.deepEqual(visibleWorkers(ws, { presentation: false, liveIds: ['c'] }).map((w) => w.id), ['b', 'c']);
  assert.equal(visibleWorkers(ws, { presentation: true, liveIds: [] }).length, 3);
});

test('presentationOn: el interruptor manda también en modo demo (apagado por defecto)', () => {
  assert.equal(presentationOn({ serverMode: false, presentation: false }), false);
  assert.equal(presentationOn({ serverMode: false, presentation: true }), true);
  assert.equal(presentationOn({ serverMode: true, presentation: false }), false);
});

test('visibleToasts: sin presentación no avisa de trabajadores ocultos', () => {
  const t = [{ text: 'a', workerId: 'w1' }, { text: 'b', workerId: 'w2' }, { text: 'general' }];
  assert.deepEqual(visibleToasts(t, { presentation: false, visibleIds: ['w2'] }).map((x) => x.text), ['b', 'general']);
  assert.equal(visibleToasts(t, { presentation: true, visibleIds: [] }).length, 3);
});

test('heatSource: sin presentación la sensación térmica sale de los clips reales, no del clima simulado', () => {
  const last = { wbgt: NaN, hi: 35 };
  assert.deepEqual(heatSource(last, [], false), { wbgt: NaN, hi: null });
  const ws = [{ env: { ok: true, hi: 30 } }, { env: { ok: true, hi: 32 } }, { env: { ok: false, hi: 99 } }];
  assert.equal(heatSource(last, ws, false).hi, 31);
  assert.equal(heatSource(last, ws, true), last);
  assert.equal(heatSource({ wbgt: 27.5, hi: 35 }, [], false).wbgt, 27.5);   // el WBGT viene del pronóstico real
});

test('filterBySite: cada trabajador pertenece a la obra de su zona; «todas» no filtra', () => {
  const ws = [{ id: 'a', zoneId: 'z1' }, { id: 'b', zoneId: 'z3' }, { id: 'c', zoneId: 'z2' }];
  assert.deepEqual(filterBySite(ws, SITES[0].id).map((w) => w.id), ['a', 'c']);
  assert.deepEqual(filterBySite(ws, SITES[1].id).map((w) => w.id), ['b']);
  assert.equal(filterBySite(ws, 'todas').length, 3);
  assert.equal(filterBySite(ws, 'obra-que-no-existe').length, 3);   // una obra guardada que ya no existe no deja la vista vacía
});
