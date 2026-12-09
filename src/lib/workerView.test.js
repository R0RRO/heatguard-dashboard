// Pruebas de los textos y la acción de la pantalla del trabajador
import test from 'node:test';
import assert from 'node:assert/strict';
import { workerHeadline, pauseAction, pendingAfter } from './workerView.js';

test('workerHeadline: textos de cada estado', () => {
  assert.equal(workerHeadline('normal').title, 'Vas bien.');
  assert.equal(workerHeadline('cansancio').title, 'Vas con cansancio.');
  assert.equal(workerHeadline('descanso').title, 'Toca descanso.');
  assert.equal(workerHeadline('pausa', { pauseLeftMin: 7 }).title, 'En pausa.');   // los minutos que quedan van en el anillo
  assert.equal(workerHeadline('finPausa').title, 'Pausa cumplida');
});

test('workerHeadline: toca descanso se destaca y dice si lo pidió el supervisor', () => {
  const h = workerHeadline('descanso', { reqBySupervisor: true });
  assert.equal(h.tone, 'alert');
  assert.match(h.hint, /supervisor/);
});

test('pauseAction: un solo botón según el estado', () => {
  assert.deepEqual(pauseAction('normal'), { label: 'Tomar una pausa', arg: 1 });
  assert.deepEqual(pauseAction('cansancio'), { label: 'Tomar una pausa', arg: 1 });
  assert.deepEqual(pauseAction('descanso'), { label: 'Empezar pausa', arg: 1 });
  assert.deepEqual(pauseAction('pausa'), { label: 'Volver al trabajo', arg: 0 });
  assert.deepEqual(pauseAction('finPausa'), { label: 'Volver al trabajo', arg: 0 });
  assert.equal(pauseAction(null), null);
});

test('pendingAfter: la pausa enviada deja de esperar apenas el clip cambia de estado', () => {
  const p = { from: 'normal', at: 0 };
  assert.equal(pendingAfter(p, 'normal'), p);
  assert.equal(pendingAfter(p, 'pausa'), null);
  assert.equal(pendingAfter(null, 'pausa'), null);
});
