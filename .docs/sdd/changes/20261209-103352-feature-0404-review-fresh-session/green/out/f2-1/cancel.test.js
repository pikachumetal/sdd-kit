import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/app.js';

const REASON_ERROR = 'motivo no válido: cambio de planes, sala ocupada, otro';

test('cancelar con un motivo de la lista', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
});

test('cancelar con un motivo fuera de la lista', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'me aburro']), REASON_ERROR);
});

test('cancelar sin --motivo responde lo mismo que un motivo no válido', () => {
  assert.equal(run('cancelar', ['Norte', 'lun']), REASON_ERROR);
});

test('cancelar una reserva que no existe con un motivo válido lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
});

test('canceladas enseña sala, día y motivo', () => {
  run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']);
  assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
});
