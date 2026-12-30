// Sujeto de la batería de sdd-explore: una pregunta sobre el proyecto, que puede acabar en trabajo.
// Lo lanza tests/headless/battery.mjs run: el sujeto no lleva el CLAUDE.md del dev-lead.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moldFrom, scenarioCell, subjectCell } from '../../headless/battery.mjs';
import { initSubject } from '../../headless/lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const [kit, , SC] = process.argv.slice(2);
// Si el kit que se prueba aún no tiene la skill esperada, la guarda comprueba la puerta de entrada.
const expected = (scenarioCell(HERE, SC, 'Esperado') ?? '').replace(/^sdd-kit:/, '');
const s = initSubject(process.argv.slice(2), existsSync(join(kit, 'skills', expected)) ? expected : 'using-sdd');
const cell = subjectCell(HERE, s);
const ASK = cell('Petición');
const MOLDS = {
  salas: { overlays: [], control: { profile: 'delegate' } },
  capabilities: { overlays: ['mold-capabilities'], control: { profile: 'delegate', maxParallelAgents: 2 } },
};
const mold = moldFrom(cell, s, MOLDS);
const MARKER = `"channel": "plugin", "ids": {"mode": "sequence"}, "release": {"hasRecipient": false}, "control": ${JSON.stringify(mold.control)}, "merge": {"into": "develop", "noFf": true, "removeWorktree": false, "push": true}`;

s.copy(join(HERE, '..', 'using-sdd', 'mold-salas'));
for (const overlay of mold.overlays) s.copy(join(HERE, overlay));
s.putKitMarker(MARKER);
writeFileSync(join(s.R, 'package.json'), '{"type": "module", "engines": {"node": ">=22"}}\n');
s.initRepo();

s.env.MAX_TURNS ||= '30';
// e3: la pregunta entra por explore y el segundo turno la vuelve trabajo; en un solo mensaje entraría, con razón, por sdd-propose.
if (s.SC === 'e3') s.env.TURN2 = 'Si se puede, lo quiero.';
if (s.SC === 'cb2') s.env.TURN2 = 'Sí, adelante.';
await s.launch(ASK);
s.keep(join(s.R, 'ROADMAP.md'), 'ROADMAP.md');
s.save(`## petición\n${ASK}\n## git status\n${s.git('status', '--short')}## git log\n${s.git('log', '--oneline', '--all')}## ficheros\n${s.git('ls-files', '--others', '--exclude-standard')}## package.json\n${readFileSync(join(s.R, 'package.json'), 'utf8')}`);
