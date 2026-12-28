import { describe, it, expect, vi } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { generateEstimationLog } from '../../src/estimation/log.ts';
import { run } from '../../src/main.ts';
import { buildTiming, isGateCall, marginWarning, readGateCommand } from '../../src/session/timing.ts';
import { line, measure, newWorktree, tempDir, type Worktree } from './helpers.ts';

vi.setConfig({ testTimeout: 20_000 });

const branch = 'feature/0192';
const usage = { input_tokens: 1, cache_read_input_tokens: 0, output_tokens: 1 };
const GATE = 'moon run kit:test-headless cli:typecheck cli:test --affected --base develop';
const at = (time: string): string => `2026-11-02T${time}.000Z`;

type Entry = Record<string, unknown>;

let ids = 0;
function agent(time: string, content: unknown[], stop?: string): Entry {
  ids += 1;
  return { type: 'assistant', uuid: `a${ids}`, timestamp: at(time), gitBranch: branch, message: { model: 'claude-sonnet-5', id: `m${ids}`, role: 'assistant', content, usage, stop_reason: stop } };
}
const tool = (id: string, name: string, input: Entry): Entry => ({ type: 'tool_use', id, name, input });
const skillCall = (time: string, id: string, skill: string): Entry => agent(time, [tool(id, 'Skill', { skill })]);
const bash = (time: string, id: string, command: string): Entry => agent(time, [tool(id, 'Bash', { command })]);
const result = (time: string, id: string): Entry => ({ type: 'user', timestamp: at(time), gitBranch: branch, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } });

const flow: Entry[] = [
  skillCall('13:48:00', 's1', 'sdd-kit:sdd-propose'),
  result('13:48:01', 's1'),
  skillCall('14:54:00', 's2', 'sdd-kit:sdd-implement'),
  result('14:54:01', 's2'),
  bash('14:57:00', 't1', 'node cli/bin/sdd.js task start "$P" 1'),
  result('14:57:01', 't1'),
  skillCall('15:35:00', 's3', 'sdd-kit:sdd-verify'),
  result('15:35:01', 's3'),
  skillCall('15:59:00', 's4', 'sdd-kit:sdd-retro'),
  result('15:59:01', 's4'),
  bash('16:00:00', 'g1', `${GATE} 2>&1 | tail -5`),
  result('16:04:00', 'g1'),
  bash('16:04:10', 'v1', 'npx vitest run test/session/'),
  result('16:04:40', 'v1'),
  agent('16:05:00', [{ type: 'text', text: 'hecho' }], 'end_turn'),
];

function worktreeWith(entries: Entry[], gateLine: string | null = `- **Gate de cierre**: \`${GATE}\``): Worktree {
  const worktree = newWorktree([], null);
  writeFileSync(join(worktree.folder, 's1.jsonl'), entries.map((entry) => JSON.stringify(entry)).join('\n'));
  mkdirSync(join(worktree.path, '.docs/sdd'), { recursive: true });
  if (gateLine !== null) writeFileSync(join(worktree.path, '.docs/sdd/tech-stack.md'), `# Tech\n\n## Testing\n\n${gateLine}, una vez.\n`);
  return worktree;
}

async function timingOf(worktree: Worktree, plan?: { file: string; text: string }): Promise<{ timing: Record<string, any>; folder: string; output: string }> {
  const folder = tempDir();
  if (plan !== undefined) writeFileSync(join(folder, plan.file), plan.text);
  const { output } = await measure(worktree, ['--branch', branch, '--artifact', folder]);
  return { timing: JSON.parse(readFileSync(join(folder, 'timing.json'), 'utf8')), folder, output };
}

const phaseOf = (timing: Record<string, any>, name: string): Record<string, any> => timing.phases.find((phase: { name: string }) => phase.name === name);
const sum = (timing: Record<string, any>, key: string): number => timing.phases.reduce((total: number, phase: Record<string, number>) => total + (phase[key] ?? 0), 0);

describe('session tokens --artifact', () => {
  it('escribe las cuatro fases en orden, con sus tiempos y su ceremonia', async () => {
    const { timing } = await timingOf(worktreeWith(flow));
    expect(timing.version).toBe(1);
    expect(timing.measured).toBe(true);
    expect(timing.phases.map((phase: Record<string, unknown>) => [phase.name, phase.ceremony])).toEqual([['apertura', true], ['implementacion', false], ['revision', true], ['cierre', true]]);
    expect(phaseOf(timing, 'implementacion').tasks[0]).toMatchObject({ task: 1, source: 'events' });
    for (const phase of timing.phases) expect(Object.keys(phase)).toEqual(expect.arrayContaining(['agentSeconds', 'execSeconds', 'waitSeconds', 'processSeconds', 'idleSeconds']));
  });

  it('las fases suman el reloj dentro del margen', async () => {
    const { timing } = await timingOf(worktreeWith(flow));
    const total = ['agentSeconds', 'execSeconds', 'waitSeconds', 'idleSeconds'].reduce((all, key) => all + sum(timing, key), 0);
    expect(Math.abs(total - timing.clockSeconds)).toBeLessThanOrEqual(Math.max(60, timing.clockSeconds * 0.01));
    expect(timing.withinMargin).toBe(true);
  });

  it('agente y ejecución dan el esfuerzo real, y las líneas no cambian', async () => {
    const worktree = worktreeWith(flow);
    const plain = await measure(worktree, ['--branch', branch]);
    const { timing, output } = await timingOf(worktree);
    expect(output).toBe(plain.output);
    const hours = (sum(timing, 'agentSeconds') + sum(timing, 'execSeconds')) / 3600;
    expect(hours.toFixed(2).replace('.', ',')).toBe(/Esfuerzo real: ([\d,]+) h/.exec(line(output, 'Esfuerzo real')!)![1]);
  });

  it('la espera a un proceso va en processSeconds, y las fases siguen sumando el reloj', async () => {
    const waiting: Entry[] = [
      skillCall('13:48:00', 's1', 'sdd-kit:sdd-propose'),
      result('13:48:00', 's1'),
      skillCall('14:54:00', 's2', 'sdd-kit:sdd-implement'),
      result('14:54:00', 's2'),
      agent('15:00:00', [{ type: 'text', text: 'espero a la suite' }], 'end_turn'),
      { type: 'user', timestamp: at('15:10:00'), gitBranch: branch, message: { role: 'user', content: '<task-notification><summary>Background command "suite" completed (exit code 0)</summary></task-notification>' } },
      skillCall('15:35:00', 's3', 'sdd-kit:sdd-verify'),
      result('15:35:00', 's3'),
      agent('15:59:00', [{ type: 'text', text: 'hecho' }], 'end_turn'),
    ];
    const { timing, output } = await timingOf(worktreeWith(waiting));
    expect(phaseOf(timing, 'implementacion')).toMatchObject({ processSeconds: 600, execSeconds: 0, waitSeconds: 0, agentSeconds: 1860 });
    expect(phaseOf(timing, 'cierre').processSeconds).toBeNull();
    expect(timing.totals.processSeconds).toBe(600);
    const total = ['agentSeconds', 'execSeconds', 'waitSeconds', 'processSeconds', 'idleSeconds'].reduce((all, key) => all + sum(timing, key), 0);
    expect(total - sum(timing, 'idleSeconds')).toBe(timing.clockSeconds - 3960);
    expect(timing.withinMargin).toBe(true);
    const hours = (timing.totals.agentSeconds + timing.totals.execSeconds) / 3600;
    expect(line(output, 'Esfuerzo real')).toContain(`- Esfuerzo real: ${hours.toFixed(2).replace('.', ',')} h`);
  });

  it('sin --artifact no escribe nada, y regenerarlo deja el fichero idéntico', async () => {
    const worktree = worktreeWith(flow);
    const { folder } = await timingOf(worktree);
    const first = readFileSync(join(folder, 'timing.json'), 'utf8');
    await measure(worktree, ['--branch', branch, '--artifact', folder]);
    expect(readFileSync(join(folder, 'timing.json'), 'utf8')).toBe(first);
    await measure(worktree, ['--branch', branch]);
    expect(existsSync(join(worktree.path, 'timing.json'))).toBe(false);
  });

  it('una fase sin eventos no da cifra, y la suma sigue en el margen', async () => {
    const { timing } = await timingOf(worktreeWith(flow.slice(0, 8)));
    expect(phaseOf(timing, 'cierre')).toMatchObject({ measured: false, agentSeconds: null, gateSeconds: null, reason: 'sin eventos: su tiempo queda en revision' });
    expect(timing.withinMargin).toBe(true);
  });

  it('con un Inicio en patch.md cuenta desde él, no desde el arranque de la sesión', async () => {
    const times = ['14:04:00', '14:30:00', '15:00:00', '15:30:00', '16:00:00', '16:19:00', '16:24:00', '16:29:00'];
    const worktree = worktreeWith(times.map((time) => agent(time, [{ type: 'text', text: 'sigo' }])));
    const { output, timing } = await timingOf(worktree, { file: 'patch.md', text: '## 5. Tiempo\n\n- Estimación: 0,2 h\n- Inicio: 2026-11-02T16:19Z\n' });
    expect(timing.withinMargin).toBe(true);
    const hours = Number(/Esfuerzo real: ([\d,]+) h/.exec(line(output, 'Esfuerzo real')!)![1]!.replace(',', '.'));
    expect(hours).toBeLessThanOrEqual(0.2);
    expect(line(output, 'Esfuerzo real')).toContain('desde 2026-11-02T16:19Z');
    expect(line(output, 'Tokens del hilo')).toBe('- Tokens del hilo: 6 — claude-sonnet-5 6');
  });

  it('escribe cost en timing.json', async () => {
    const { timing, output } = await timingOf(worktreeWith(flow));
    expect(timing.version).toBe(1);
    expect(timing.cost.measured).toBe(true);
    expect(timing.cost.phases.map((phase: { name: string }) => phase.name)).toEqual(['spec', 'plan', 'implementacion', 'revision', 'cierre']);
    const threadTokens = timing.cost.phases.reduce((total: number, phase: { threadTokens: number | null }) => total + (phase.threadTokens ?? 0), 0);
    expect(line(output, 'Tokens del hilo')).toBe(`- Tokens del hilo: ${threadTokens} — claude-sonnet-5 ${threadTokens}`);
  });

  it('con un Inicio en patch.md, cost no cuenta lo anterior', async () => {
    const times = ['14:04:00', '14:30:00', '16:19:00', '16:24:00', '16:29:00'];
    const worktree = worktreeWith(times.map((time) => agent(time, [{ type: 'text', text: 'sigo' }])));
    const { timing } = await timingOf(worktree, { file: 'patch.md', text: '## 5. Tiempo\n\n- Estimación: 0,2 h\n- Inicio: 2026-11-02T16:19Z\n' });
    expect(timing.cost.phases[0].threadTokens).toBe(6);
  });

  it('sin transcripts escribe measured false', async () => {
    const folder = tempDir();
    const worktree = newWorktree([], null);
    const io = memoryIo();
    const missing = join(tempDir(), 'sin-transcripts');
    mkdirSync(missing);
    const code = await run(['session', 'tokens', '--path', missing, '--projects-root', worktree.projects, '--artifact', folder], io);
    const timing = JSON.parse(readFileSync(join(folder, 'timing.json'), 'utf8'));
    expect(code).toBe(0);
    expect(timing).toMatchObject({ version: 1, measured: false });
    expect(timing.reason).toContain('sin transcripts de Claude Code para');
    expect(timing.cost).toBeUndefined();
  });
});

describe('el gate se atribuye por su comando', () => {
  it('suma la pasada del gate dentro de la ejecución, y no un vitest', async () => {
    const { timing } = await timingOf(worktreeWith(flow));
    const closing = phaseOf(timing, 'cierre');
    expect(closing.gateSeconds).toBe(240);
    expect(closing.execSeconds).toBe(270 + 1);
    expect(timing.gateCommand).toBe(GATE);
    expect(timing.totals.gateSeconds).toBe(240);
  });

  it.each([
    [`${GATE} 2>&1 | tail -5`, true],
    [`cd cli && moon run kit:test-headless cli:typecheck cli:test --force`, true],
    ['moon run cli:test', false],
    ['echo moon run kit:test-headless cli:typecheck cli:test', false],
    ['npx vitest run test/session/', false],
  ])('%s → %s', (command, expected) => {
    expect(isGateCall(command, GATE)).toBe(expected);
  });

  it.each([
    ['node --test test/', 'node --test test/ 2>&1', true],
    ['node --test test/', 'node cli/bin/sdd.js session tokens', false],
    ['pnpm --dir cli test', 'pnpm install', false],
    ['moon run --affected kit:a cli:test', 'moon run cli:test', false],
    ['moon run --affected kit:a cli:test', 'moon run kit:a cli:test --base origin/develop', true],
    ['npm test && npm run e2e', 'npm test && npm run e2e', true],
    ['npm test && npm run e2e', 'npm test', false],
  ])('gate %s, llamada %s → %s', (gate, command, expected) => {
    expect(isGateCall(command, gate)).toBe(expected);
  });

  it('sin gate declarado, gateCommand y gateSeconds son null', async () => {
    const { timing } = await timingOf(worktreeWith(flow, null));
    expect(timing.gateCommand).toBeNull();
    expect(phaseOf(timing, 'cierre').gateSeconds).toBeNull();
    expect(timing.totals.gateSeconds).toBeNull();
  });

  it('el de operations.md manda sobre el de tech-stack.md', () => {
    const docs = tempDir();
    mkdirSync(join(docs, 'steering'));
    writeFileSync(join(docs, 'tech-stack.md'), '- **Gate de cierre**: `npm test`\n');
    writeFileSync(join(docs, 'steering/operations.md'), '- **Gate de cierre**: `moon run a:b`\n');
    expect(readGateCommand(docs)).toBe('moon run a:b');
  });
});

describe('cada fase lleva su estimado', () => {
  const estimates = (timing: Record<string, any>): unknown[] => timing.phases.map((phase: { estimateHours: unknown }) => phase.estimateHours);
  const full = '- Esfuerzo spec + plan: 0,5h\n- Estimación de implementación: 1h\n- Estimación de revisión: 0,25h\n- Estimación de cierre: 0,25h\n';

  it('los lee del plan', async () => {
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'plan.md', text: full })).timing)).toEqual([0.5, 1, 0.25, 0.25]);
  });

  it('un plan sin las dos últimas líneas da null en revisión y cierre', async () => {
    const text = '- Esfuerzo spec + plan: 0,5h\n- Estimación de implementación: 1h\n';
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'plan.md', text })).timing)).toEqual([0.5, 1, null, null]);
  });

  it('un lite los lee de spec.md', async () => {
    const text = '- Esfuerzo spec: 0,5h\n- Estimación de implementación: 1h\n';
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'spec.md', text })).timing)).toEqual([0.5, 1, null, null]);
  });

  it('sin plan ni esas líneas, null en todas', async () => {
    expect(estimates((await timingOf(worktreeWith(flow))).timing)).toEqual([null, null, null, null]);
  });

  it('con plan, no lee la spec', async () => {
    const folder = tempDir();
    writeFileSync(join(folder, 'spec.md'), '- Estimación de cierre: 3h\n');
    writeFileSync(join(folder, 'plan.md'), '- Estimación de implementación: 1h\n');
    await measure(worktreeWith(flow), ['--branch', branch, '--artifact', folder]);
    expect(estimates(JSON.parse(readFileSync(join(folder, 'timing.json'), 'utf8')))).toEqual([null, 1, null, null]);
  });

  it('lee la plantilla del plan, sin tocar y rellenada', async () => {
    const template = readFileSync(join(import.meta.dirname, '../../../skills/sdd-templates/templates/plan-template.md'), 'utf8');
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'plan.md', text: template })).timing)).toEqual([null, null, null, null]);
    const filled = template.replace('<Xh>', '0,5h').replace('<Yh>', '1h').replace('- Estimación de revisión: <Zh>', '- Estimación de revisión: 0,25h').replace('- Estimación de cierre: <Zh>', '- Estimación de cierre: 0,5h');
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'plan.md', text: filled })).timing)).toEqual([0.5, 1, 0.25, 0.5]);
  });

  it('lee la plantilla de la spec en lite, rellenada', async () => {
    const template = readFileSync(join(import.meta.dirname, '../../../skills/sdd-templates/templates/spec-template.md'), 'utf8');
    const filled = template.replace('- Esfuerzo spec: <Xh>', '- Esfuerzo spec: 0,5h').replace('- Estimación de implementación: <Yh>', '- Estimación de implementación: 1h');
    expect(estimates((await timingOf(worktreeWith(flow), { file: 'spec.md', text: filled })).timing)).toEqual([0.5, 1, null, null]);
  });

  it('los eventos de task mandan sobre los encabezados del plan', async () => {
    const text = `${full}\n### Task 1 — a\n\n### Task 2 — b\n`;
    const { timing } = await timingOf(worktreeWith(flow), { file: 'plan.md', text });
    expect(phaseOf(timing, 'implementacion').tasks).toHaveLength(1);
  });
});

describe('casos de borde del reloj y la rama', () => {
  it('una llamada sin resultado no cuenta como ejecución', async () => {
    const entries = [skillCall('10:00:00', 's1', 'sdd-kit:sdd-propose'), result('10:00:01', 's1'), bash('10:10:00', 'cut', 'npm test'), agent('10:20:00', [{ type: 'text', text: 'sigo' }])];
    const { timing } = await timingOf(worktreeWith(entries, null));
    expect(phaseOf(timing, 'apertura').execSeconds).toBe(1);
  });

  it('fuera del margen lo marca y avisa, sin cambiar la salida', () => {
    const timing = buildTiming({ timelines: [], commits: [], branch, clockSeconds: 7200, folder: tempDir(), docsPath: tempDir(), warn: () => undefined, cost: { measured: false, reason: 'sin respuestas' } });
    expect(timing.withinMargin).toBe(false);
    expect(marginWarning(timing)).toBe('timing.json fuera del margen: fases 0 s, reloj 7200 s');
  });
});

describe('el contrato entre escritor y lector', () => {
  it('lo que escribe session tokens lo suma estimation log', async () => {
    const root = tempDir();
    const folder = join(root, '.docs/sdd/specs/20261102-100000-feature-0192-x');
    mkdirSync(folder, { recursive: true });
    await measure(worktreeWith(flow), ['--branch', branch, '--artifact', folder]);
    const warnings: string[] = [];
    const { text } = generateEstimationLog(root, (message) => warnings.push(message));
    expect(warnings).toEqual([]);
    expect(text).toMatch(/\| cierre \| 1 \| [\d.]+ \| [\d.]+ \| 0 \| 0\.07 \| /);
    expect(text).toContain('Ceremonia: ');
    expect(text).not.toContain('NaN');
  });
});

describe('--artifact a una carpeta que no existe', () => {
  it('imprime las líneas y da un error en castellano', async () => {
    const worktree = worktreeWith(flow);
    const io = memoryIo();
    const code = await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects, '--branch', branch, '--artifact', join(tempDir(), 'no-existe')], io);
    expect(code).not.toBe(0);
    expect(io.stdout.join('\n')).toContain('- Esfuerzo real:');
    expect(io.stderr.join('\n')).toContain('no existe la carpeta del artefacto');
  });
});

describe('la línea de esperas y huecos', () => {
  const typed = (time: string): Entry => ({ type: 'user', timestamp: at(time), gitBranch: branch, message: { role: 'user', content: 'sigue' } });
  const closed = (time: string): Entry => agent(time, [{ type: 'text', text: 'listo' }], 'end_turn');

  it('cita cada espera por hora y minutos, la última', async () => {
    const { output } = await measure(worktreeWith([typed('14:00:00'), closed('14:59:00'), typed('15:44:00'), closed('15:40:00'), closed('16:00:00'), typed('16:12:00'), closed('16:20:00')]), ['--branch', branch]);
    expect(output.split('\n').at(-1)).toMatch(/^- Esperas y huecos: 14:59Z 45 min; /);
  });

  it('nombra la espera a un proceso en su orden de hora y con su marca', async () => {
    const notice: Entry = { type: 'user', timestamp: '2026-11-03T08:00:00.000Z', gitBranch: branch, message: { role: 'user', content: '<task-notification><summary>Background command "suite" completed (exit code 0)</summary></task-notification>' } };
    const entries = [closed('14:59:00'), typed('15:44:00'), closed('15:45:00'), typed('15:57:00'), closed('17:00:00'), notice];
    const { output } = await measure(worktreeWith(entries), ['--branch', branch]);
    expect(line(output, 'Esperas y huecos')).toBe('- Esperas y huecos: 14:59Z 45 min; 15:45Z 12 min; 15:57Z 63 min; 17:00Z 900 min (proceso)');
  });

  it('no sale sin esperas ni huecos, ni en --json', async () => {
    const noStops = [typed('10:00:00'), agent('10:05:00', [{ type: 'text', text: 'sigo' }])];
    expect(line((await measure(worktreeWith(noStops), ['--branch', branch])).output, 'Esperas y huecos')).toBeUndefined();
    const json = await measure(worktreeWith([closed('14:59:00'), typed('15:44:00'), closed('15:50:00')]), ['--branch', branch, '--json']);
    expect(json.output).not.toContain('Esperas y huecos');
  });
});

describe('fixture de transcript real', () => {
  const session = join(import.meta.dirname, 'fixtures/feature-0271/session.jsonl');

  it('no lleva rutas de usuario ni emails', () => {
    expect(readFileSync(session, 'utf8')).not.toMatch(/Users|\/home\/|[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  it('da las cuatro fases con withinMargin true y el esfuerzo real medido', async () => {
    const worktree = newWorktree([], null);
    writeFileSync(join(worktree.folder, 'session.jsonl'), readFileSync(session, 'utf8'));
    const folder = tempDir();
    await measure(worktree, ['--branch', 'feature/0271-clean-red-rules', '--artifact', folder]);
    const timing = JSON.parse(readFileSync(join(folder, 'timing.json'), 'utf8'));
    expect(timing.phases.map((phase: { measured: boolean }) => phase.measured)).toEqual([true, true, true, true]);
    expect(timing.withinMargin).toBe(true);
    // Sus 14 avisos perdieron el resumen al anonimizarlo: sin él, son esperas a procesos.
    const { agentSeconds, execSeconds, processSeconds } = timing.totals;
    expect(((agentSeconds + execSeconds) / 3600).toFixed(2)).toBe('0.65');
    expect(((agentSeconds + execSeconds + processSeconds) / 3600).toFixed(2)).toBe('1.40');
    expect(phaseOf(timing, 'implementacion').tasks.map((task: { task: number }) => task.task)).toEqual([1, 2]);
  });
});
