import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../src/app.js';

test('reserva una sala libre', () => {
  const bookings = [];
  assert.equal(run('reservar', ['Norte', '2026-12-01', '10:00-12:00', 'ana'], bookings, '2026-11-20').code, 0);
  assert.equal(bookings.length, 1);
});

test('el informe acaba con el total', () => {
  const bookings = [{ room: 'Norte', day: '2026-12-01', slot: '10:00-12:00', person: 'ana' }];
  assert.match(run('informe', [], bookings, '2026-11-20').message, /Total: 1 reservas$/);
});
