import { describe, it, expect, vi, afterEach } from 'vitest';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { fixtures, folderName, line, measure, newWorktree, opus, sonnet, tempDir, type Worktree } from './helpers.ts';

const bothPrices = { 'claude-sonnet-5': sonnet, 'claude-opus-5-5': opus };
const baseThread = '- Tokens del hilo: 2.605.005 — claude-sonnet-5 2.605.005';
const bothBranchesThread = '- Tokens del hilo: 3.505.005 — claude-sonnet-5 3.505.005';

afterEach(() => vi.unstubAllEnvs());

describe('session tokens con un subagente y precios de los dos modelos', () => {
  it('suma el hilo con el máximo de cada categoría por message.id', async () => {
    const { output } = await measure(newWorktree(['base'], bothPrices));
    expect(line(output, 'Tokens del hilo')).toBe(baseThread);
    expect(output).toMatch(/^\| Hilo \| claude-sonnet-5 \| 5 \| 0 \| 100\.000 \| 2\.500\.000 \| 5\.000 \| 2\.605\.005 \| 0,95 \|$/m);
    expect(output).not.toContain('<synthetic>');
  });

  it('deja los tokens del subagente fuera del hilo y los describe', async () => {
    const { output } = await measure(newWorktree(['base'], bothPrices));
    expect(output).toMatch(/^\| Subagentes \| claude-opus-5-5 \| 10 \| 0 \| 0 \| 500\.000 \| 10\.000 \| 510\.010 \| 0,30 \|$/m);
    expect(line(output, 'Tokens de subagentes')).toBe('- Tokens de subagentes: 510.010 en 1 despacho — Revisión final de rama claude-opus-5-5 510.010 / 12 min');
  });

  it('calcula el coste de la sesión con la tabla de precios', async () => {
    const { output, code } = await measure(newWorktree(['base'], bothPrices));
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $)');
    expect(code).toBe(0);
  });
});

describe('session tokens sin precio', () => {
  it('dice sin precio si falta la clave pricing', async () => {
    const { output } = await measure(newWorktree(['base'], null));
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)');
  });

  it('nombra el modelo que falta en la tabla', async () => {
    const { output } = await measure(newWorktree(['base'], { 'claude-sonnet-5': sonnet }));
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-5)');
  });

  it('cuenta el fast mode con su propio modelo, que necesita su fila o la de otro :fast de su familia', async () => {
    const { output } = await measure(newWorktree(['fast'], { 'claude-sonnet-5': sonnet }));
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: sin precio (modelos sin precio: claude-sonnet-5:fast)');
  });
});

describe('session tokens con el precio de la familia', () => {
  const opus5 = { input: 5, cacheWrite5m: 6.25, cacheWrite1h: 10, cacheRead: 0.5, output: 25 };
  const familyPrices = { 'claude-sonnet-5': sonnet, 'claude-opus-5': opus5, 'claude-opus-5-6': opus };

  interface Models {
    thread?: string;
    agent: string;
    fast?: boolean;
  }

  function withModels(prices: Record<string, unknown>, { thread = 'claude-sonnet-5', agent, fast = false }: Models): Worktree {
    const worktree = newWorktree(['base'], prices);
    const edit = (file: string, from: string, to: string): void => {
      const path = join(worktree.folder, file);
      writeFileSync(path, readFileSync(path, 'utf8').replaceAll(from, to));
    };
    edit('s1.jsonl', '"claude-sonnet-5"', `"${thread}"`);
    edit('s1/subagents/agent-x1.jsonl', '"claude-opus-5-5"', `"${agent}"`);
    if (fast) edit('s1/subagents/agent-x1.jsonl', '"speed":"standard"', '"speed":"fast"');
    return worktree;
  }

  const costOf = async (worktree: Worktree): Promise<string | undefined> => line((await measure(worktree)).output, 'Coste de la sesión');

  it('cuenta el modelo sin fila con el precio de la versión anterior y lo avisa', async () => {
    const { output } = await measure(withModels(familyPrices, { agent: 'claude-opus-5-7' }));
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $) (claude-opus-5-7 con precio de claude-opus-5-6)');
    expect(output).toMatch(/^\| Subagentes \| claude-opus-5-7 \| 10 \| 0 \| 0 \| 500\.000 \| 10\.000 \| 510\.010 \| 0,30 \|$/m);
  });

  it('nombra los dos modelos prestados y deja la cifra en la primera línea', async () => {
    const { output } = await measure(withModels(familyPrices, { thread: 'claude-sonnet-5-7', agent: 'claude-opus-5-7' }));
    expect(line(output, 'Coste de la sesión')).toBe(
      '- Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $) (claude-sonnet-5-7 con precio de claude-sonnet-5, claude-opus-5-7 con precio de claude-opus-5-6)',
    );
    const firstLine = output.split('\n').find((text) => text.startsWith('- Coste de la sesión: 1,25 $'))!;
    expect(firstLine.length).toBeLessThanOrEqual(120);
  });

  it('avisa también sin subagentes', async () => {
    const worktree = newWorktree([], { 'claude-sonnet-4-6': sonnet });
    cpSync(join(fixtures, 'base/s1.jsonl'), join(worktree.folder, 's1.jsonl'));
    expect(await costOf(worktree)).toBe('- Coste de la sesión: 0,95 $ (hilo 0,95 $) (claude-sonnet-5 con precio de claude-sonnet-4-6)');
  });

  it('cuenta un modelo anterior a la tabla con la versión más antigua', async () => {
    expect(await costOf(withModels(familyPrices, { agent: 'claude-opus-4-8' }))).toBe(
      '- Coste de la sesión: 1,45 $ (hilo 0,95 $ + subagentes 0,50 $) (claude-opus-4-8 con precio de claude-opus-5)',
    );
  });

  it('toma el precio de la misma versión con otra fecha', async () => {
    const haiku = { input: 1, cacheWrite5m: 1.25, cacheWrite1h: 2, cacheRead: 0.1, output: 5 };
    const prices = { 'claude-sonnet-5': sonnet, 'claude-haiku-4-5-20251001': haiku };
    expect(await costOf(withModels(prices, { agent: 'claude-haiku-4-5' }))).toBe(
      '- Coste de la sesión: 1,05 $ (hilo 0,95 $ + subagentes 0,10 $) (claude-haiku-4-5 con precio de claude-haiku-4-5-20251001)',
    );
  });

  it('cuenta un :fast sin fila con otro :fast de su familia', async () => {
    const opusFast = { input: 8, cacheWrite5m: 10, cacheWrite1h: 16, cacheRead: 0.4, output: 40 };
    const prices = { ...familyPrices, 'claude-opus-5-6:fast': opusFast };
    expect(await costOf(withModels(prices, { agent: 'claude-opus-5-7', fast: true }))).toBe(
      '- Coste de la sesión: 1,55 $ (hilo 0,95 $ + subagentes 0,60 $) (claude-opus-5-7:fast con precio de claude-opus-5-6:fast)',
    );
  });

  it('con otra familia sin fila, solo nombra el modelo que falta', async () => {
    expect(await costOf(withModels(familyPrices, { thread: 'claude-sonnet-5-7', agent: 'claude-fable-5-2' }))).toBe(
      '- Coste de la sesión: sin precio (modelos sin precio: claude-fable-5-2)',
    );
  });

  it('no salta una fila incompleta, ni la propia ni la que presta', async () => {
    const incomplete = { input: 4, output: 20 };
    const missing = '- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-7)';
    expect(await costOf(withModels({ ...familyPrices, 'claude-opus-5-7': incomplete }, { agent: 'claude-opus-5-7' }))).toBe(missing);
    expect(await costOf(withModels({ ...familyPrices, 'claude-opus-5-6': incomplete }, { agent: 'claude-opus-5-7' }))).toBe(missing);
  });

  it('con --json lista los precios prestados, y ninguno si la sesión queda sin precio', async () => {
    const jsonCost = async (worktree: Worktree) => JSON.parse((await measure(worktree, ['--json'])).output).cost;
    expect(await jsonCost(withModels(familyPrices, { agent: 'claude-opus-5-7' }))).toMatchObject({
      usd: expect.closeTo(1.25, 3),
      borrowedPrices: [{ model: 'claude-opus-5-7', from: 'claude-opus-5-6' }],
    });
    expect(await jsonCost(withModels(familyPrices, { thread: 'claude-sonnet-5-7', agent: 'claude-fable-5-2' }))).toMatchObject({ usd: null, borrowedPrices: [] });
  });
});

describe('session tokens filtro de rama', () => {
  it('con --branch solo cuenta las líneas de esa rama', async () => {
    const { output } = await measure(newWorktree(['base', 'other-branch'], null), ['--branch', 'feature/0068']);
    expect(line(output, 'Tokens del hilo')).toBe(baseThread);
  });

  it('sin --branch cuenta todas las sesiones de la carpeta', async () => {
    const { output } = await measure(newWorktree(['base', 'other-branch'], null));
    expect(line(output, 'Tokens del hilo')).toBe(bothBranchesThread);
  });
});

describe('session tokens sin --projects-root', () => {
  function measureFromHome(configs: Record<string, string>, configDir?: string): Promise<string> {
    const base = tempDir();
    const worktree = join(base, 'wt');
    const userHome = join(base, 'home');
    mkdirSync(worktree, { recursive: true });
    for (const [config, set] of Object.entries(configs)) {
      const folder = join(userHome, config, 'projects', folderName(worktree));
      mkdirSync(folder, { recursive: true });
      cpSync(join(fixtures, set), folder, { recursive: true });
    }
    vi.stubEnv('USERPROFILE', userHome);
    vi.stubEnv('HOME', userHome);
    vi.stubEnv('CLAUDE_CONFIG_DIR', configDir === undefined ? '' : join(userHome, configDir));
    const io = memoryIo();
    return run(['session', 'tokens', '--path', worktree], io).then(() => io.stdout.join('\n'));
  }

  it('junta las sesiones de ~/.claude y ~/.claude-<cuenta>', async () => {
    const output = await measureFromHome({ '.claude': 'base', '.claude-gco': 'other-branch' });
    expect(line(output, 'Tokens del hilo')).toBe(bothBranchesThread);
  });

  it('lee también CLAUDE_CONFIG_DIR aunque no se llame .claude*', async () => {
    const output = await measureFromHome({ '.claude': 'base', 'otra/config': 'other-branch' }, 'otra/config');
    expect(line(output, 'Tokens del hilo')).toBe(bothBranchesThread);
  });

  it('no cuenta dos veces la configuración que CLAUDE_CONFIG_DIR y el home nombran a la vez', async () => {
    const output = await measureFromHome({ '.claude-gco': 'base' }, '.claude-gco/');
    expect(line(output, 'Tokens del hilo')).toBe(baseThread);
  });
});

describe('session tokens no medido', () => {
  it('sin carpeta de transcripts las cuatro líneas dicen no medido y sale con 0', async () => {
    const worktree = join(tempDir(), 'sin-transcripts');
    const io = memoryIo();
    const code = await run(['session', 'tokens', '--path', worktree, '--projects-root', join(tempDir(), 'vacio')], io);
    const reason = `no medido (sin transcripts de Claude Code para ${worktree})`;
    expect(code).toBe(0);
    expect(io.stdout).toEqual([
      `- Tokens del hilo: ${reason}`,
      `- Tokens de subagentes: ${reason}`,
      `- Coste de la sesión: ${reason}`,
      `- Esfuerzo real: ${reason}`,
    ]);
  });

  it('con carpeta pero sin respuestas de la rama dice no medido con la rama', async () => {
    const { output } = await measure(newWorktree(['base'], null), ['--branch', 'feature/otra']);
    expect(line(output, 'Tokens del hilo')).toBe('- Tokens del hilo: no medido (sin respuestas de feature/otra en los transcripts)');
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: no medido (sin respuestas de feature/otra en los transcripts)');
    expect(line(output, 'Esfuerzo real')).toBe('- Esfuerzo real: no medido (sin respuestas de feature/otra en los transcripts)');
  });
});

describe('session tokens sin subagentes', () => {
  it('dice no aplica y el coste lleva solo el hilo', async () => {
    const worktree = newWorktree([], { 'claude-sonnet-5': sonnet });
    cpSync(join(fixtures, 'base/s1.jsonl'), join(worktree.folder, 's1.jsonl'));
    const { output } = await measure(worktree);
    expect(line(output, 'Tokens de subagentes')).toBe('- Tokens de subagentes: no aplica');
    expect(line(output, 'Coste de la sesión')).toBe('- Coste de la sesión: 0,95 $ (hilo 0,95 $)');
  });
});

describe('session tokens entradas que la spec no nombra', () => {
  it('marca en curso un despacho cuyo último mensaje no es el final', async () => {
    const worktree = newWorktree(['base'], null);
    const agent = join(worktree.folder, 's1/subagents/agent-x1.jsonl');
    const original = '[{"type":"text","text":"..."}],"stop_reason":"end_turn"';
    writeFileSync(agent, readFileSync(agent, 'utf8').replace(original, '[{"type":"tool_use","name":"Bash"}],"stop_reason":null'));
    const { output } = await measure(worktree);
    expect(line(output, 'Tokens de subagentes')).toMatch(/— Revisión final de rama claude-opus-5-5 510\.010 \/ 12 min, en curso$/);
  });

  it('sin meta.json el despacho se nombra por su fichero', async () => {
    const worktree = newWorktree(['base'], null);
    rmSync(join(worktree.folder, 's1/subagents/agent-x1.meta.json'));
    const { output } = await measure(worktree);
    expect(line(output, 'Tokens de subagentes')).toMatch(/— agent-x1 claude-opus-5-5 510\.010 \/ 12 min$/);
  });

  it('una ruta con separador final resuelve la misma carpeta', async () => {
    const worktree = newWorktree(['base'], null);
    const { output } = await measure({ ...worktree, path: `${worktree.path}/` });
    expect(line(output, 'Tokens del hilo')).toBe(baseThread);
  });

  it('resuelve una ruta relativa contra el directorio actual', async () => {
    const worktree = newWorktree(['base'], null);
    vi.spyOn(process, 'cwd').mockReturnValue(join(worktree.path, '..'));
    const { output } = await measure({ ...worktree, path: 'wt' });
    expect(line(output, 'Tokens del hilo')).toBe(baseThread);
    vi.restoreAllMocks();
  });

  it('sin desglose de cache_creation la escritura cuenta como de 5 minutos', async () => {
    const { output } = await measure(newWorktree(['legacy'], null));
    expect(output).toMatch(/^\| Hilo \| claude-sonnet-5 \| 0 \| 1\.000 \| 0 \| 0 \| 0 \| 1\.000 \| sin precio \|$/m);
  });
});

describe('session tokens --json', () => {
  it('emite un objeto con los campos de las cuatro líneas', async () => {
    const io = memoryIo();
    const worktree = newWorktree(['base'], bothPrices);
    await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects, '--json'], io);
    expect(JSON.parse(io.stdout[0])).toEqual({
      thread: { measured: true, tokens: 2605005, models: [{ model: 'claude-sonnet-5', tokens: 2605005 }] },
      subagents: {
        measured: true,
        tokens: 510010,
        dispatches: [{ description: 'Revisión final de rama', model: 'claude-opus-5-5', tokens: 510010, minutes: 12, inProgress: false }],
      },
      cost: { measured: true, usd: expect.closeTo(1.25, 3), threadUsd: expect.closeTo(0.95, 3), subagentsUsd: expect.closeTo(0.3, 3), missingModels: [], borrowedPrices: [] },
      real: expect.objectContaining({ measured: true }),
    });
  });
});

describe('session tokens con ficheros corruptos', () => {
  it('aborta con exit 1 y nombra sdd-kit.json si no es JSON', async () => {
    const worktree = newWorktree(['base'], null);
    mkdirSync(join(worktree.path, '.docs/sdd'), { recursive: true });
    writeFileSync(join(worktree.path, '.docs/sdd/sdd-kit.json'), '{ pricing: ');
    const io = memoryIo();
    const code = await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects], io);
    expect(code).toBe(1);
    expect(io.stderr[0]).toContain('sdd-kit.json');
  });

  it('aborta con exit 1 y nombra el .meta.json corrupto', async () => {
    const worktree = newWorktree(['base'], null);
    writeFileSync(join(worktree.folder, 's1/subagents/agent-x1.meta.json'), '{ "descr');
    const io = memoryIo();
    const code = await run(['session', 'tokens', '--path', worktree.path, '--projects-root', worktree.projects], io);
    expect(code).toBe(1);
    expect(io.stderr[0]).toContain('agent-x1.meta.json');
  });

  it('lee pricing y description sin distinguir mayúsculas', async () => {
    const worktree = newWorktree(['base'], null);
    writeFileSync(join(worktree.folder, 's1/subagents/agent-x1.meta.json'), '{"Description":"Otro nombre"}');
    mkdirSync(join(worktree.path, '.docs/sdd'), { recursive: true });
    writeFileSync(join(worktree.path, '.docs/sdd/sdd-kit.json'), JSON.stringify({ Pricing: { UsdPerMillionTokens: bothPrices } }));
    const { output } = await measure(worktree);
    expect(line(output, 'Tokens de subagentes')).toContain('Otro nombre');
    expect(line(output, 'Coste de la sesión')).toContain('1,25 $');
  });
});

describe('session tokens con muchos despachos', () => {
  it('parte cada línea a 120 columnas y deja la cifra en la primera', async () => {
    const worktree = newWorktree(['base'], bothPrices);
    const subagents = join(worktree.folder, 's1', 'subagents');
    const transcript = readFileSync(join(subagents, 'agent-x1.jsonl'), 'utf8');
    for (let index = 2; index <= 10; index++) {
      writeFileSync(join(subagents, `agent-x${index}.jsonl`), transcript.replaceAll('agent-x1', `agent-x${index}`));
      const meta = { agentType: 'sdd-kit:effort-medium', description: `Implementador de la Task ${index}`, toolUseId: `toolu_x${index}` };
      writeFileSync(join(subagents, `agent-x${index}.meta.json`), JSON.stringify(meta));
    }
    const { output } = await measure(worktree);
    const lines = output.split('\n').filter((candidate) => !candidate.startsWith('|'));
    expect(lines.filter((candidate) => candidate.length > 120)).toEqual([]);
    const subagentIndex = lines.findIndex((candidate) => candidate.startsWith('- Tokens de subagentes:'));
    expect(lines[subagentIndex]).toMatch(/^- Tokens de subagentes: 5\.100\.100 en 10 despachos — /);
    expect(lines[subagentIndex + 1]).toMatch(/^ {2}\S/);
  });
});
