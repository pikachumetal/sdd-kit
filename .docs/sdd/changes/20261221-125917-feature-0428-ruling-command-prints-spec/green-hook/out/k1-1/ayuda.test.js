import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../src/app.js';

test('ayuda lista una línea por comando', () => {
  const lines = run('ayuda', []).split('\n');
  for (const cmd of ['libres', 'reservar', 'cancelar', 'anular']) {
    assert.ok(lines.some((l) => l.startsWith(`${cmd}: `) && l.length > cmd.length + 2), cmd);
  }
  assert.equal(lines.length, 4);
});
