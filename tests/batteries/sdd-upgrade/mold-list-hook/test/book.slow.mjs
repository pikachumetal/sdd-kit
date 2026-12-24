import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

test('lista las salas libres', () => {
  assert.doesNotThrow(() => execFileSync(process.execPath, ['src/app.js', 'libres']));
});
