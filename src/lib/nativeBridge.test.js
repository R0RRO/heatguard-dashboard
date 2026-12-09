// Pruebas del puente con la app Android (window.HeatGuardNative)
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseClipState, parseNativeSession } from './nativeBridge.js';

test('parseClipState: lectura del servicio nativo a la forma que usa la pantalla del trabajador', () => {
  const s = parseClipState(JSON.stringify({
    status: 'connected', deviceName: 'HeatGuard Clip', error: null, lastAt: 1000, msg: { load: 46, state: 0 },
    sentOk: 3, sentFail: 1, streamOk: true, notice: 'El supervisor pidió una pausa.', noticeAt: 900, heatLabel: 'Advertencia',
  }));
  assert.deepEqual(s.link, { status: 'connected', deviceName: 'HeatGuard Clip', error: null });
  assert.equal(s.last.load, 46);
  assert.equal(s.lastAt, 1000);
  assert.deepEqual(s.sent, { ok: 3, fail: 1 });
  assert.equal(s.stream, 'connected');
  assert.equal(s.heat.label, 'Advertencia');
  assert.equal(s.notice.text, 'El supervisor pidió una pausa.');
});

test('parseClipState: estados intermedios del servicio y JSON roto', () => {
  assert.equal(parseClipState(JSON.stringify({ status: 'scanning' })).link.status, 'connecting');
  assert.equal(parseClipState(JSON.stringify({ status: 'off' })).link.status, 'off');
  assert.equal(parseClipState('no es json').link.status, 'off');
});

test('parseNativeSession: sesión guardada en la app o nada', () => {
  assert.deepEqual(parseNativeSession(JSON.stringify({ token: 't', user: { name: 'Juan', role: 'trabajador', workerId: 'w1' } })),
    { token: 't', user: { name: 'Juan', role: 'trabajador', workerId: 'w1' } });
  assert.equal(parseNativeSession(''), null);
  assert.equal(parseNativeSession(JSON.stringify({ token: null })), null);
});

test('parseClipState: el servicio avisa que la sesión venció', () => {
  assert.equal(parseClipState(JSON.stringify({ status: 'off', expired: true })).expired, true);
  assert.equal(parseClipState(JSON.stringify({ status: 'off' })).expired, false);
});
