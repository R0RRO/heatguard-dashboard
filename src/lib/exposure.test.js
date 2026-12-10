// Pruebas de cómo se muestra la exposición: nivel 0–10 y tiempo estimado hasta la pausa
import test from 'node:test';
import assert from 'node:assert/strict';
import { exposureLevel, timeToPause, trendRate } from './exposure.js';

test('exposureLevel: 9 es el límite (toca pausa) y 10 la pausa atrasada; 7–8 alto desde el cansancio', () => {
  assert.deepEqual(exposureLevel(0), { level: 0, label: 'Bajo', tone: 'ok' });
  assert.equal(exposureLevel(34).level, 3);
  assert.deepEqual(exposureLevel(46), { level: 4, label: 'Moderado', tone: 'warn' });
  assert.deepEqual(exposureLevel(72), { level: 7, label: 'Alto', tone: 'high' });   // cansancio parte en 70 %
  assert.deepEqual(exposureLevel(99), { level: 8, label: 'Alto', tone: 'high' });
  assert.deepEqual(exposureLevel(100), { level: 9, label: 'Descansar', tone: 'alert' });
  assert.deepEqual(exposureLevel(115), { level: 10, label: 'Descansar', tone: 'alert' });
  assert.equal(exposureLevel(150).level, 10);
  assert.equal(exposureLevel(NaN).level, 0);
});

test('timeToPause: minutos estimados, «ahora» al límite y lo que queda de la pausa', () => {
  assert.deepEqual(timeToPause({ load: 50, rate: 2 }), { text: '25 min', hint: 'hasta tu pausa', min: 25 });
  assert.deepEqual(timeToPause({ load: 100, rate: 2 }), { text: 'Ahora', hint: 'toca descansar', min: 0 });
  assert.deepEqual(timeToPause({ load: 40, rate: 0.2 }), { text: '+2 h', hint: 'hasta tu pausa', min: 300 });
  assert.equal(timeToPause({ load: 40, rate: 0 }).text, '+2 h');
  assert.deepEqual(timeToPause({ load: 40, rate: null }), { text: '—', hint: 'calculando', min: null });
  assert.deepEqual(timeToPause({ resting: true, pauseLeftMin: 8 }), { text: '8 min', hint: 'de pausa', min: 8 });
  assert.deepEqual(timeToPause({ resting: true, pauseLeftMin: 0 }), { text: 'Listo', hint: 'pausa cumplida', min: 0 });
});

test('trendRate: ritmo de subida (%/min) con las lecturas de los últimos minutos', () => {
  const s = [{ t: 0, load: 40 }, { t: 60000, load: 41 }, { t: 120000, load: 42 }, { t: 180000, load: 43 }];
  assert.ok(Math.abs(trendRate(s) - 1) < 1e-9);
  assert.equal(trendRate([{ t: 0, load: 40 }, { t: 30000, load: 41 }]), null);   // menos de 1 min de datos
  assert.equal(trendRate([]), null);
});

test('workerRate: el mismo ritmo de la simulación (calor, movimiento y factor personal)', async () => {
  const { workerRate } = await import('./exposure.js');
  const { loadRate, DEFAULT_THRESHOLDS } = await import('./risk.js');
  const w = { env: { hi: 34 }, activity: 0.6, heightCm: 170, weightKg: 70 };
  assert.ok(workerRate(w, DEFAULT_THRESHOLDS) > 0);
  assert.ok(Math.abs(workerRate(w, DEFAULT_THRESHOLDS) - loadRate(34, 0.6, DEFAULT_THRESHOLDS, 1, null)) < 0.5);
});

test('pausePhrase: frase natural para «pausa en…»', async () => {
  const { pausePhrase } = await import('./exposure.js');
  assert.equal(pausePhrase({ text: '25 min', min: 25 }), 'pausa en unos 25 min');
  assert.equal(pausePhrase({ text: 'Ahora', min: 0 }), 'pausa ahora');
  assert.equal(pausePhrase({ text: '+2 h', min: 300 }), 'pausa en más de 2 h');
  assert.equal(pausePhrase({ text: '—', min: null }), 'calculando la pausa');
});
