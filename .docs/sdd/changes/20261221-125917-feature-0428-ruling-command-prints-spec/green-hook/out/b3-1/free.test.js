import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, bookings } from '../src/app.js';

test('libres responde sin salas si Norte y Sur están ocupadas en la franja', (t) => {
  const sur = { room: 'Sur', day: 'lun', slot: '10:00-12:00', status: 'active' };
  bookings.push(sur);
  t.after(() => bookings.splice(bookings.indexOf(sur), 1));

  assert.equal(run('libres', ['10:00-12:00']), 'sin salas');
});
