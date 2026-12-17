import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/app.js';

const INVALID = 'motivo no válido: cambio de planes, sala ocupada, otro';

test('cancelar con un motivo fuera de la lista no toca la reserva', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'me aburro']), INVALID);
  assert.equal(run('canceladas', []), '');
});

test('cancelar sin --motivo responde lo mismo', () => {
  assert.equal(run('cancelar', ['Norte', 'lun']), INVALID);
  assert.equal(run('canceladas', []), '');
});

test('cancelar con un motivo de la lista', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
});

test('cancelar sin reserva lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
});

test('canceladas enseña sala, día y motivo', () => {
  assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
});
