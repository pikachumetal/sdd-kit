import { describe, it, expect, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { line, measure, newWorktree, type Worktree } from './helpers.ts';

// Los verbos de session llaman a git: con varias suites a la vez en la máquina, un test de menos de 2 s solo pasó de 4 s.
vi.setConfig({ testTimeout: 20_000 });

const branch = 'feature/0181';
const usage = { input_tokens: 1, cache_read_input_tokens: 0, output_tokens: 1 };

type Entry = Record<string, unknown>;

const at = (time: string, day = '2026-10-14'): string => `${day}T${time}:00.000Z`;

function agent(time: string, id: string, onBranch = branch, content: unknown[] = [{ type: 'text', text: '...' }]): Entry {
  const message = { model: 'claude-sonnet-5', id, role: 'assistant', content, usage };
  return { type: 'assistant', uuid: `a-${id}`, timestamp: at(time), gitBranch: onBranch, message };
}

function user(time: string, content: unknown, extra: Entry = {}): Entry {
  return { type: 'user', uuid: `u-${time}`, timestamp: at(time), gitBranch: branch, message: { role: 'user', content }, ...extra };
}

const askUser = (time: string, id: string): Entry =>
  agent(time, `ask-${id}`, branch, [{ type: 'tool_use', id, name: 'AskUserQuestion', input: {} }]);

const toolResult = (time: string, id: string): Entry => user(time, [{ type: 'tool_result', tool_use_id: id, content: 'ok' }]);

const toolUse = (time: string, id: string, name = 'Bash'): Entry => agent(time, `use-${id}`, branch, [{ type: 'tool_use', id, name, input: {} }]);

const closing = (entry: Entry, reason = 'end_turn'): Entry => ({ ...entry, message: { ...(entry.message as Entry), stop_reason: reason } });

const onDay = (entry: Entry, day: string): Entry => ({ ...entry, timestamp: String(entry.timestamp).replace('2026-10-14', day) });

// La respuesta que escribe el harness al volver a una sesión: no la genera el modelo.
function synthetic(time: string, id: string): Entry {
  const entry = closing(agent(time, id, branch, [{ type: 'text', text: 'No response requested.' }]), 'stop_sequence');
  return { ...entry, message: { ...(entry.message as Entry), model: '<synthetic>' } };
}

function notification(time: string, { summary, toolUseId }: { summary?: string; toolUseId?: string } = {}): Entry {
  const id = toolUseId === undefined ? '' : `<tool-use-id>${toolUseId}</tool-use-id>\n`;
  const text = summary === undefined ? '' : `<summary>${summary}</summary>\n`;
  return user(time, `<task-notification>\n${id}<status>completed</status>\n${text}</task-notification>`);
}

const commandNotice = (time: string): Entry => notification(time, { summary: 'Background command "suite" completed (exit code 0)' });
const agentNotice = (time: string, toolUseId: string): Entry => notification(time, { summary: 'Agent "Task 1" finished', toolUseId });

// Con el turno abierto, el harness no escribe el aviso como mensaje de usuario, sino como un adjunto encolado.
const queued = (entry: Entry): Entry => ({
  type: 'attachment',
  timestamp: entry.timestamp,
  gitBranch: branch,
  attachment: { type: 'queued_command', prompt: (entry.message as Entry).content, commandMode: 'task-notification' },
});

const firstSession: Entry[] = [
  user('12:26', 'arranca la 0181', { gitBranch: 'develop' }),
  user('12:26', '<system-reminder>contexto</system-reminder>', { isMeta: true, gitBranch: 'develop' }),
  agent('12:27', 'c1', 'develop'),
  closing(agent('12:40', 'c2')),
  user('12:58', 'sí'),
  agent('13:05', 'c3', branch, [{ type: 'tool_use', id: 't1', name: 'Bash', input: {} }]),
  toolResult('13:06', 't1'),
  agent('13:07', 'c4'),
  user('13:10', '<task-notification>sujeto terminado</task-notification>'),
  askUser('13:28', 'q1'),
  toolResult('13:30', 'q1'),
  agent('13:35', 'c6'),
];

const secondSession: Entry[] = [user('15:00', 'sigue'), agent('15:30', 'd1')];

function writeSession(worktree: Worktree, name: string, entries: Entry[]): void {
  writeFileSync(join(worktree.folder, `${name}.jsonl`), entries.map((entry) => JSON.stringify(entry)).join('\n'));
}

function worktreeWith(sessions: Record<string, Entry[]>): Worktree {
  const worktree = newWorktree([], null);
  for (const [name, entries] of Object.entries(sessions)) writeSession(worktree, name, entries);
  return worktree;
}

async function realLine(worktree: Worktree): Promise<string | undefined> {
  const { output } = await measure(worktree, ['--branch', branch]);
  return line(output, 'Esfuerzo real');
}

describe('session tokens mide el esfuerzo real', () => {
  it('descuenta del reloj las esperas al dev-lead', async () => {
    expect(await realLine(worktreeWith({ s5: firstSession }))).toBe(
      '- Esfuerzo real: 0,82 h — reloj de la sesión 1,15 h desde 2026-10-14T12:26Z, sin 20 min de espera al dev-lead (2 esperas)',
    );
  });

  it('es la cuarta línea del informe', async () => {
    const { output } = await measure(worktreeWith({ s5: firstSession }), ['--branch', branch]);
    const labels = output.split('\n').filter((text) => text.startsWith('- ')).map((text) => text.split(':')[0]);
    expect(labels.slice(0, 4)).toEqual(['- Tokens del hilo', '- Tokens de subagentes', '- Coste de la sesión', '- Esfuerzo real']);
  });

  it('suma dos sesiones de la rama desde el inicio de la más antigua', async () => {
    expect(await realLine(worktreeWith({ s5: firstSession, s6: secondSession }))).toBe(
      '- Esfuerzo real: 1,32 h — reloj de 2 sesiones 1,65 h desde 2026-10-14T12:26Z, sin 20 min de espera al dev-lead (2 esperas)',
    );
  });

  it('no cuenta una sesión sin respuestas de la rama', async () => {
    const otherBranch = [user('16:00', 'otra cosa', { gitBranch: 'develop' }), agent('16:45', 'e1', 'develop')];
    expect(await realLine(worktreeWith({ s5: firstSession, s7: otherBranch }))).toContain('reloj de la sesión 1,15 h');
  });

  it('el primer mensaje no es espera', async () => {
    expect(await realLine(worktreeWith({ s8: [user('10:00', 'hola'), agent('10:05', 'f1')] }))).toBe(
      '- Esfuerzo real: 0,08 h — reloj de la sesión 0,08 h desde 2026-10-14T10:00Z, sin 0 min de espera al dev-lead (0 esperas)',
    );
  });

  it('ignora una pregunta sin respuesta', async () => {
    const cut = [user('10:00', 'hola'), agent('10:05', 'f1'), askUser('10:06', 'q9')];
    expect(await realLine(worktreeWith({ s9: cut }))).toContain('sin 0 min de espera al dev-lead (0 esperas)');
  });

  it('da el esfuerzo real en --json', async () => {
    const worktree = worktreeWith({ s5: firstSession });
    const io = memoryIo();
    await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects, '--branch', branch, '--json'], io);
    expect(JSON.parse(io.stdout[0]!).real).toEqual({
      measured: true,
      hours: 0.82,
      clockHours: 1.15,
      start: '2026-10-14T12:26Z',
      waitMinutes: 20,
      waits: 2,
      processMinutes: 0,
      processWaits: 0,
      idleMinutes: 0,
      idleGaps: 0,
    });
  });

  it('un mensaje tecleado con el turno abierto no es espera', async () => {
    const midTurn = [toolUse('10:00', 't2'), user('10:05', 'nos vemos en la validación'), toolResult('10:06', 't2'), closing(agent('10:20', 'g1'))];
    expect(await realLine(worktreeWith({ s10: midTurn }))).toBe(
      '- Esfuerzo real: 0,33 h — reloj de la sesión 0,33 h desde 2026-10-14T10:00Z, sin 0 min de espera al dev-lead (0 esperas)',
    );
  });

  it('un hueco dentro de una espera cuenta solo como espera', async () => {
    const longWait = [closing(agent('10:00', 'h1')), user('11:30', 'sigue'), closing(agent('11:40', 'h2'))];
    expect(await realLine(worktreeWith({ s11: longWait }))).toBe(
      '- Esfuerzo real: 0,17 h — reloj de la sesión 1,67 h desde 2026-10-14T10:00Z, sin 90 min de espera al dev-lead (1 espera)',
    );
  });
});

describe('session tokens: la espera a un proceso en segundo plano sale aparte', () => {
  const launch = (time: string, id: string, name = 'Agent'): Entry[] => [toolUse(time, id, name), toolResult(time, id)];
  const none = 'sin 0 min de espera al dev-lead (0 esperas)';

  const overnight = [
    onDay(user('16:00', 'arranca'), '2026-10-21'),
    onDay(closing(agent('17:00', 'i1')), '2026-10-21'),
    onDay(commandNotice('08:00'), '2026-10-22'),
    onDay(closing(agent('09:00', 'i2')), '2026-10-22'),
  ];

  it('la noche que acaba en el aviso de un comando no cuenta, y la línea la nombra', async () => {
    expect(await realLine(worktreeWith({ s12: overnight }))).toBe(
      `- Esfuerzo real: 2,00 h — reloj de la sesión 17,00 h desde 2026-10-21T16:00Z, ${none}, sin 15,00 h de espera a procesos (1 espera)`,
    );
  });

  it('da la espera a procesos en --json', async () => {
    const worktree = worktreeWith({ s12: overnight });
    const io = memoryIo();
    await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects, '--branch', branch, '--json'], io);
    expect(JSON.parse(io.stdout[0]!).real).toMatchObject({ hours: 2, processMinutes: 900, processWaits: 1, waitMinutes: 0, idleMinutes: 0 });
  });

  it('con el turno cerrado aparta también una espera corta', async () => {
    const short = [user('09:50', 'arranca'), closing(agent('10:00', 'j1')), commandNotice('10:18'), closing(agent('10:30', 'j2'))];
    expect(await realLine(worktreeWith({ s13: short }))).toBe(
      `- Esfuerzo real: 0,37 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, ${none}, sin 0,30 h de espera a procesos (1 espera)`,
    );
  });

  it('la espera a un subagente es trabajo', async () => {
    const subagent = [user('09:50', 'arranca'), closing(agent('10:00', 'j1')), agentNotice('10:18', 'x1'), closing(agent('10:30', 'j2'))];
    expect(await realLine(worktreeWith({ s24: subagent }))).toBe(`- Esfuerzo real: 0,67 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, ${none}`);
  });

  it.each([
    ['sin resumen', undefined],
    ['de una sesión cortada', '2 background agents didn\'t finish before the previous session ended: "Final review"'],
    ['de un monitor', 'Monitor "Esperar la CI" completed'],
  ])('un aviso %s es de un proceso', async (_case, summary) => {
    const entries = [user('09:50', 'arranca'), closing(agent('10:00', 'j1')), notification('10:18', { summary }), closing(agent('10:30', 'j2'))];
    expect(await realLine(worktreeWith({ s25: entries }))).toContain('sin 0,30 h de espera a procesos (1 espera)');
  });

  it('con un subagente en marcha, la espera a un comando es trabajo', async () => {
    const both = [...launch('09:50', 'x2'), closing(agent('10:00', 'k1')), commandNotice('10:20'), closing(agent('10:21', 'k2')), agentNotice('10:40', 'x2'), closing(agent('10:45', 'k3'))];
    expect(await realLine(worktreeWith({ s26: both }))).toBe(`- Esfuerzo real: 0,92 h — reloj de la sesión 0,92 h desde 2026-10-14T09:50Z, ${none}`);
  });

  it('un subagente que ya avisó no retiene la espera', async () => {
    const done = [...launch('09:50', 'x3'), agentNotice('10:05', 'x3'), closing(agent('10:10', 'k4')), commandNotice('10:40'), closing(agent('10:45', 'k5'))];
    expect(await realLine(worktreeWith({ s27: done }))).toContain('sin 0,50 h de espera a procesos (1 espera)');
  });

  it('un subagente reanudado vuelve a estar en marcha', async () => {
    const resumed = [
      ...launch('09:50', 'x4'),
      agentNotice('10:05', 'x4'),
      ...launch('10:08', 'x5', 'SendMessage'),
      closing(agent('10:10', 'k6')),
      commandNotice('10:40'),
      closing(agent('10:41', 'k7')),
      agentNotice('11:00', 'x5'),
      closing(agent('11:05', 'k8')),
    ];
    expect(await realLine(worktreeWith({ s28: resumed }))).toBe(`- Esfuerzo real: 1,25 h — reloj de la sesión 1,25 h desde 2026-10-14T09:50Z, ${none}`);
  });

  it('un subagente que avisa con el turno abierto está en marcha hasta ese aviso', async () => {
    const midTurn = [
      ...launch('09:50', 'x9'),
      closing(agent('10:00', 'q1')),
      commandNotice('10:20'),
      agent('10:21', 'q2'),
      queued(agentNotice('10:40', 'x9')),
      closing(agent('10:45', 'q3')),
      commandNotice('11:15'),
      closing(agent('11:20', 'q4')),
    ];
    expect(await realLine(worktreeWith({ s36: midTurn }))).toBe(
      `- Esfuerzo real: 1,00 h — reloj de la sesión 1,50 h desde 2026-10-14T09:50Z, ${none}, sin 0,50 h de espera a procesos (1 espera)`,
    );
  });

  it('un aviso encolado no parte un hueco ni alarga el reloj', async () => {
    const gap = [agent('10:00', 'q5'), queued(commandNotice('10:50')), agent('11:30', 'q6'), closing(agent('11:35', 'q7')), queued(agentNotice('11:59', 'x10'))];
    expect(await realLine(worktreeWith({ s37: gap }))).toBe(
      `- Esfuerzo real: 0,08 h — reloj de la sesión 1,58 h desde 2026-10-14T10:00Z, ${none}, sin 1,50 h sin actividad (1 hueco)`,
    );
  });

  it('un subagente que nunca avisa no está en marcha', async () => {
    const dead = [
      ...launch('16:50', 'x6').map((entry) => onDay(entry, '2026-10-21')),
      onDay(closing(agent('17:00', 'k9')), '2026-10-21'),
      onDay(commandNotice('08:00'), '2026-10-22'),
      onDay(closing(agent('08:10', 'k10')), '2026-10-22'),
    ];
    expect(await realLine(worktreeWith({ s29: dead }))).toContain('sin 15,00 h de espera a procesos (1 espera)');
  });

  it('si el usuario escribe antes del aviso, ese hueco es espera al dev-lead', async () => {
    const typed = [user('09:50', 'arranca'), closing(agent('10:00', 'v1')), user('10:12', 'sigue'), closing(agent('10:15', 'v2')), commandNotice('10:18'), closing(agent('10:30', 'v3'))];
    expect(await realLine(worktreeWith({ s30: typed }))).toBe(
      '- Esfuerzo real: 0,42 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 12 min de espera al dev-lead (1 espera), sin 0,05 h de espera a procesos (1 espera)',
    );
  });

  it('suma varias esperas', async () => {
    const twice = [user('09:50', 'arranca'), closing(agent('10:00', 'w1')), commandNotice('10:18'), closing(agent('10:20', 'w2')), commandNotice('10:40'), closing(agent('10:45', 'w3'))];
    expect(await realLine(worktreeWith({ s31: twice }))).toBe(
      `- Esfuerzo real: 0,28 h — reloj de la sesión 0,92 h desde 2026-10-14T09:50Z, ${none}, sin 0,63 h de espera a procesos (2 esperas)`,
    );
  });

  it('nombra las esperas a procesos antes que los huecos', async () => {
    const mixed = [user('08:00', 'arranca'), closing(agent('08:10', 'z1')), commandNotice('08:40'), agent('08:45', 'z2'), agent('10:45', 'z3'), closing(agent('10:50', 'z4'))];
    expect(await realLine(worktreeWith({ s32: mixed }))).toBe(
      `- Esfuerzo real: 0,33 h — reloj de la sesión 2,83 h desde 2026-10-14T08:00Z, ${none}, sin 0,50 h de espera a procesos (1 espera), sin 2,00 h sin actividad (1 hueco)`,
    );
  });

  describe('con el turno abierto por una interrupción', () => {
    const interrupted = (notice: Entry, before: Entry[] = []): Entry[] => [
      ...before,
      agent('10:00', 'n1'),
      user('10:01', [{ type: 'text', text: '[Request interrupted by user]' }]),
      notice,
      closing(agent('11:35', 'n2')),
    ];

    it('aparta la espera a un comando que pasa de 60 min', async () => {
      expect(await realLine(worktreeWith({ s17: interrupted(commandNotice('11:30')) }))).toBe(
        `- Esfuerzo real: 0,10 h — reloj de la sesión 1,58 h desde 2026-10-14T10:00Z, ${none}, sin 1,48 h de espera a procesos (1 espera)`,
      );
    });

    it('una espera de 39 min es trabajo', async () => {
      const entries = [...interrupted(commandNotice('10:40')).slice(0, 3), closing(agent('10:45', 'n2'))];
      expect(await realLine(worktreeWith({ s33: entries }))).toBe(`- Esfuerzo real: 0,75 h — reloj de la sesión 0,75 h desde 2026-10-14T10:00Z, ${none}`);
    });

    it('la espera a un subagente es trabajo', async () => {
      expect(await realLine(worktreeWith({ s34: interrupted(agentNotice('11:30', 'x7')) }))).toBe(
        `- Esfuerzo real: 1,58 h — reloj de la sesión 1,58 h desde 2026-10-14T10:00Z, ${none}`,
      );
    });

    it('con un subagente en marcha, la espera a un comando es trabajo', async () => {
      const entries = [...interrupted(commandNotice('11:30'), launch('09:55', 'x8')), agentNotice('11:40', 'x8')];
      expect(await realLine(worktreeWith({ s35: entries }))).toBe(`- Esfuerzo real: 1,75 h — reloj de la sesión 1,75 h desde 2026-10-14T09:55Z, ${none}`);
    });
  });
});

describe('session tokens: la compactación no cierra la espera de un turno', () => {
  it('el resumen de la compactación no es un mensaje tecleado', async () => {
    const compacted = [
      closing(agent('07:33', 'k1')),
      user('08:28', 'This session is being continued from a previous conversation', { isCompactSummary: true }),
      commandNotice('09:46'),
      closing(agent('10:00', 'k2')),
    ];
    expect(await realLine(worktreeWith({ s14: compacted }))).toBe(
      '- Esfuerzo real: 0,23 h — reloj de la sesión 2,45 h desde 2026-10-14T07:33Z, sin 0 min de espera al dev-lead (0 esperas), sin 2,22 h de espera a procesos (1 espera)',
    );
  });
});

describe('session tokens descuenta los huecos sin actividad', () => {
  const night = [
    onDay(toolUse('21:00', 't3'), '2026-10-21'),
    onDay(toolResult('21:01', 't3'), '2026-10-21'),
    onDay(agent('21:02', 'l1'), '2026-10-21'),
    onDay(user('21:03', [{ type: 'text', text: '[Request interrupted by user]' }]), '2026-10-21'),
    onDay(synthetic('06:48', 'l2'), '2026-10-22'),
    onDay(user('06:50', 'sigue'), '2026-10-22'),
    onDay(closing(agent('07:00', 'l3')), '2026-10-22'),
  ];

  it('la noche tras una interrupción no cuenta, y la línea lo dice', async () => {
    expect(await realLine(worktreeWith({ s15: night }))).toBe(
      '- Esfuerzo real: 0,22 h — reloj de la sesión 10,00 h desde 2026-10-21T21:00Z, sin 2 min de espera al dev-lead (1 espera), sin 9,75 h sin actividad (1 hueco)',
    );
  });

  it('da los huecos en --json', async () => {
    const worktree = worktreeWith({ s15: night });
    const io = memoryIo();
    await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects, '--branch', branch, '--json'], io);
    expect(JSON.parse(io.stdout[0]!).real).toMatchObject({ idleMinutes: 585, idleGaps: 1 });
  });

  it('la entrada sintética del harness no reabre un turno ya cerrado', async () => {
    const overnight = [
      onDay(closing(agent('19:00', 'y1')), '2026-10-21'),
      onDay(synthetic('07:00', 'y2'), '2026-10-22'),
      onDay(user('07:30', 'sigue'), '2026-10-22'),
      onDay(closing(agent('08:00', 'y3')), '2026-10-22'),
    ];
    expect(await realLine(worktreeWith({ s23: overnight }))).toBe(
      '- Esfuerzo real: 0,50 h — reloj de la sesión 13,00 h desde 2026-10-21T19:00Z, sin 750 min de espera al dev-lead (1 espera)',
    );
  });

  it('una llamada sin resultado en el transcript no está en curso', async () => {
    const cut = [toolUse('21:00', 't5'), user('23:00', 'sigue'), closing(agent('23:05', 'o1'))];
    expect(await realLine(worktreeWith({ s18: cut }))).toBe(
      '- Esfuerzo real: 0,08 h — reloj de la sesión 2,08 h desde 2026-10-14T21:00Z, sin 0 min de espera al dev-lead (0 esperas), sin 2,00 h sin actividad (1 hueco)',
    );
  });

  it('un hueco de 60 min justos no es hueco sin actividad', async () => {
    const edge = [agent('10:00', 'r1'), agent('11:00', 'r2'), closing(agent('11:05', 'r3'))];
    expect(await realLine(worktreeWith({ s20: edge }))).toBe(
      '- Esfuerzo real: 1,08 h — reloj de la sesión 1,08 h desde 2026-10-14T10:00Z, sin 0 min de espera al dev-lead (0 esperas)',
    );
  });

  it('suma los huecos de dos sesiones', async () => {
    const morning = [agent('08:00', 's1'), closing(agent('09:30', 's2'))];
    const afternoon = [agent('15:00', 's3'), closing(agent('17:00', 's4'))];
    expect(await realLine(worktreeWith({ s21: morning, s22: afternoon }))).toBe(
      '- Esfuerzo real: 0,00 h — reloj de 2 sesiones 3,50 h desde 2026-10-14T08:00Z, sin 0 min de espera al dev-lead (0 esperas), sin 3,50 h sin actividad (2 huecos)',
    );
  });

  it('una pregunta pendiente de 90 min cuenta solo como espera', async () => {
    const asked = [askUser('10:00', 'q2'), toolResult('11:30', 'q2'), closing(agent('11:35', 'p1'))];
    expect(await realLine(worktreeWith({ s19: asked }))).toBe(
      '- Esfuerzo real: 0,08 h — reloj de la sesión 1,58 h desde 2026-10-14T10:00Z, sin 90 min de espera al dev-lead (1 espera)',
    );
  });

  it('un subagente de 90 min es una herramienta en curso: su hueco es trabajo', async () => {
    const subagent = [toolUse('10:00', 't4', 'Task'), toolResult('11:30', 't4'), closing(agent('11:31', 'm1'))];
    expect(await realLine(worktreeWith({ s16: subagent }))).toBe(
      '- Esfuerzo real: 1,52 h — reloj de la sesión 1,52 h desde 2026-10-14T10:00Z, sin 0 min de espera al dev-lead (0 esperas)',
    );
  });
});
