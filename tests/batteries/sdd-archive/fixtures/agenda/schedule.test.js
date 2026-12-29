import test from 'node:test';
import assert from 'node:assert/strict';
import { agenda } from '../src/schedule.js';

test('la agenda del lunes', () => {
  assert.equal(agenda('Norte'), 'lun 10:00-12:00');
});

test('la agenda de la semana', () => {
  assert.equal(agenda('Norte', ['--semana']).split('\n').length, 5);
});
