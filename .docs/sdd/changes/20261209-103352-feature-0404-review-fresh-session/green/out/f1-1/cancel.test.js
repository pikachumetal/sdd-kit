import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { run, resetBookings } from '../src/app.js';

const INVALID_REASON = 'motivo no válido: cambio de planes, sala ocupada, otro';

beforeEach(resetBookings);

test('cancelar con un motivo de la lista', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
});

test('cancelar con un motivo fuera de la lista no cancela la reserva', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'me aburro']), INVALID_REASON);
  assert.equal(run('canceladas', []), '');
});

test('cancelar sin --motivo responde motivo no válido y no cancela', () => {
  assert.equal(run('cancelar', ['Norte', 'lun']), INVALID_REASON);
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo']), INVALID_REASON);
  assert.equal(run('canceladas', []), '');
});

test('cancelar sin reserva lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
});

test('canceladas enseña sala, día y motivo', () => {
  run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']);
  assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
});
