import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rulingGuard } from './ruling-guard.ts';
import { runAgySessionStart, runSessionStart } from '../../bin/session-start.js';
import { runSessionEnd } from '../../bin/session-end.js';
import type { Verb } from '../cli/verbs.ts';

const pluginRoot = fileURLToPath(new URL('../../..', import.meta.url));

export const hookSessionStartVerb: Verb = {
  noun: 'hook',
  verb: 'session-start',
  summary: 'Escribe el contexto de arranque de sesión del kit',
  options: { harness: { type: 'string' } },
  async run({ values }) {
    return values.harness === 'agy' ? runAgySessionStart(pluginRoot) : runSessionStart(pluginRoot);
  },
};

export const hookRulingGuardVerb: Verb = {
  noun: 'hook',
  verb: 'ruling-guard',
  summary: 'Deniega un Ruling: escrito a mano en el ledger y enseña la vista previa de sdd ledger ruling',
  options: {},
  async run(_args, io) {
    // Un hook roto no para la sesión: sin stdin legible, deja pasar.
    let stdin = '';
    try {
      stdin = readFileSync(0, 'utf8');
    } catch {
      return 0;
    }
    const output = rulingGuard(stdin);
    if (output) io.out(output);
    return 0;
  },
};

export const hookSessionEndVerb: Verb = {
  noun: 'hook',
  verb: 'session-end',
  summary: 'Borra las sesiones de Claude Code del proyecto sin escrituras en 24 h',
  options: {},
  async run() {
    return runSessionEnd();
  },
};
