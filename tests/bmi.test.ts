import assert from 'node:assert/strict';
import { test } from 'node:test';
import { profileBmi } from '../src/bmi.ts';

test('calcula el IMC a partir de kilogramos y centímetros', () => {
  const bmi = profileBmi({ weight: 72.5, height: 178 });
  assert.equal(bmi?.display, '22,9');
  assert.equal(bmi?.label, 'Dentro del rango de referencia');
});

test('elige un mensaje según el rango y mantiene los límites al mostrar el IMC', () => {
  const values = [18.49, 18.5, 24.95, 25, 29.95, 30];
  const results = values.map(weight => profileBmi({ weight, height: 100 }));
  assert.deepEqual(results.map(result => result?.display), ['< 18,5', '18,5', '< 25,0', '25,0', '< 30,0', '30,0']);
  const [below, reference, , above, , high] = results;
  assert.equal(new Set([below?.message, reference?.message, above?.message, high?.message]).size, 4);
});

test('oculta el IMC si falta una medida válida', () => {
  assert.equal(profileBmi({ weight: null, height: 178 }), null);
  assert.equal(profileBmi({ weight: 72.5, height: null }), null);
  assert.equal(profileBmi({ weight: 72.5, height: 0 }), null);
  assert.equal(profileBmi({ weight: Infinity, height: 178 }), null);
});
