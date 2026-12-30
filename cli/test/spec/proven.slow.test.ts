import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, it, expect } from 'vitest';
import { memoryIo } from '../../src/cli/io.ts';
import { isolatedEnv } from '../../src/git/git.ts';
import { run } from '../../src/main.ts';

const HEADING = '### Lo nuevo, ejecutado';
const HEADER = '| Qué | Debe cumplirse | Debe fallar |';
const RULE = '| --- | --- | --- |';
const PLACEHOLDER = '| <elemento> | <caso> → <salida> | <caso> → <salida> |';
const TITLE = 'El README da una regla de permiso';
const REGEX = '^node "[^"]*sala\\.js"( |$)';
const REGEX_ROW = '| `^node "[^"]*sala\\.js"( \\|$)` | `node "src/sala.js" libres` → casa | `node -e "1" src/sala.js` → no casa |';
const ADDED_ROW = `| ${TITLE} | con el código | leer el README → no hay regla |`;

const table = (...rows: string[]) => [HEADING, '', HEADER, RULE, ...rows, ''];

const roots: string[] = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

const FOLDER = '.docs/sdd/changes/x-feature-0001-a';
const DECISIONS = ['# Spec', '', '## ✋ Decisiones que he tomado yo — valida estas', ''];

class Repo {
  readonly root = mkdtempSync(join(tmpdir(), 'spec-proven-'));
  readonly project: string;
  constructor(project = '.') {
    this.project = project;
    roots.push(this.root);
    this.git('init', '-q', '-b', 'develop');
    this.put('.docs/sdd/sdd-kit.json', '{"merge": {"into": "develop"}}');
  }

  git(...args: string[]) {
    execFileSync('git', ['-c', 'user.name=Ana', '-c', 'user.email=ana@example.com', '-c', 'core.autocrlf=false', ...args], { cwd: this.root, env: isolatedEnv(), stdio: 'pipe' });
  }

  put(path: string, text: string) {
    const full = join(this.root, this.project, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, text);
  }

  commit() {
    this.git('add', '.');
    this.git('commit', '-q', '-m', 'x');
  }

  branch() {
    this.commit();
    this.git('checkout', '-q', '-b', 'feature/0001-a');
  }

  spec(lines: string[], newline = '\n') {
    this.put(`${FOLDER}/spec.md`, lines.join(newline));
  }

  async proven(...args: string[]) {
    const io = memoryIo();
    const root = join(this.root, this.project);
    const code = await run(['spec', 'proven', '--artifact', join(root, FOLDER, 'spec.md'), '--project-root', root, ...args], io);
    return { code, out: io.stdout, err: io.stderr };
  }
}

function openRepo(files: Record<string, string> = {}, project = '.'): Repo {
  const repo = new Repo(project);
  for (const [path, text] of Object.entries(files)) repo.put(path, text);
  repo.branch();
  return repo;
}

const permission = (...rows: string[]) => [...DECISIONS, `1. La regla: \`${REGEX}\`.`, '', ...table(...rows), '## Delta', '', `#### ADDED — ${TITLE}`, '- THEN x'];

describe('sdd spec proven', () => {
  it('names what has no row', async () => {
    const repo = openRepo();
    repo.spec(permission(ADDED_ROW));
    expect(await repo.proven()).toEqual({ code: 1, out: [`línea 5 «${REGEX}»: sin fila en «Lo nuevo, ejecutado»`], err: [] });
  });

  it('passes with every output, and counts the rows with sin medir', async () => {
    const repo = openRepo();
    repo.spec(permission(ADDED_ROW, REGEX_ROW));
    expect(await repo.proven()).toMatchObject({ code: 0, out: ['Lo nuevo: todo con su salida (elementos: 2)'] });
    repo.spec(permission(ADDED_ROW, REGEX_ROW.replace(/\| [^|]*\|$/, '| sin medir — falta el programa agy |')));
    expect(await repo.proven()).toMatchObject({ code: 0, out: ['Lo nuevo: sin fallos (elementos: 2, filas con sin medir: 1)'] });
  });

  it('lists the elements before the rows', async () => {
    const repo = openRepo();
    repo.spec(permission(`| ${TITLE} | casa | a → b |`));
    expect((await repo.proven()).out).toEqual([`línea 5 «${REGEX}»: sin fila en «Lo nuevo, ejecutado»`, 'fila 1 «Debe cumplirse»: falta «<caso> → <salida>»']);
  });

  it('asks for every element without the table, and for its header', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, '`git log x`']);
    expect(await repo.proven()).toMatchObject({ code: 1, out: ['línea 5 «git log x»: sin fila en «Lo nuevo, ejecutado»'] });
    repo.spec([...DECISIONS, '`git log x`', HEADING, '| Qué | Salida |', '| --- | --- |']);
    expect(await repo.proven()).toMatchObject({ code: 1, out: [`Lo nuevo, ejecutado: la cabecera es «${HEADER}»`] });
  });

  it('has nothing to run without elements', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, ...table(PLACEHOLDER)]);
    expect(await repo.proven()).toMatchObject({ code: 0, out: ['Lo nuevo: nada que ejecutar'] });
  });

  it('accepts the template filled with the literals of its help', async () => {
    const template = readFileSync(new URL('../../../skills/sdd-templates/templates/spec-template.md', import.meta.url), 'utf8').split(/\r?\n/);
    const start = template.indexOf(HEADING);
    const end = template.findIndex((line, i) => i > start && line.startsWith('### '));
    const filled = template.slice(start, end).flatMap((line) => (line === PLACEHOLDER
      ? [`| ${TITLE} | \`con el código\` | \`sin medir — falta el README\` |`, '| O1 | `7-11 → siempre «faltan datos»` | 12 → «no mejora» |']
      : [line]));
    const repo = openRepo();
    repo.spec([...DECISIONS, ...filled, '## Forma spike', '- **Objetivos**: O1 — x', '## Delta', `#### ADDED — ${TITLE}`]);
    expect(await repo.proven()).toMatchObject({ code: 0, out: ['Lo nuevo: sin fallos (elementos: 2, filas con sin medir: 1)'] });
  });

  it('counts a row whose sin medir goes after a case', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, '`git log x`', ...table('| `git log x` | a → `sin medir — falta el programa` | c → d |')]);
    expect((await repo.proven()).out).toEqual(['Lo nuevo: sin fallos (elementos: 1, filas con sin medir: 1)']);
  });

  it('counts a row whose sin medir goes in Qué', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, '## Forma spike', '- **Objetivos**: O1 — x', ...table('| O1 (la regla; la medida, sin medir — falta cronometrar) | a → b | c → d |')]);
    expect((await repo.proven()).out).toEqual(['Lo nuevo: sin fallos (elementos: 1, filas con sin medir: 1)']);
  });

  it('does not take the row of a longer title for the short one', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, ...table('| El aviso sale en rojo | con el código | a → b |'), '## Delta', '#### ADDED — El aviso', '#### ADDED — El aviso sale en rojo']);
    expect((await repo.proven()).out).toEqual(['línea 12 «El aviso»: sin fila en «Lo nuevo, ejecutado»']);
  });

  it('does not take O10 for O1', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, ...table('| O10 | a → b | c → d |'), '## Forma spike', '- **Objetivos**: O1 — x', '- O10 — y']);
    expect((await repo.proven()).out).toEqual(['línea 12 «O1»: sin fila en «Lo nuevo, ejecutado»']);
  });

  it('reads a CRLF spec like an LF one', async () => {
    const repo = openRepo();
    repo.spec(permission(ADDED_ROW, REGEX_ROW), '\r\n');
    expect((await repo.proven()).out).toEqual(['Lo nuevo: todo con su salida (elementos: 2)']);
  });
});

describe('sdd spec proven, contra la base', () => {
  const NEW = '`sdd spec proven --artifact <spec.md>`';
  const missing = (line: number, text: string) => `línea ${line} «${text}»: sin fila en «Lo nuevo, ejecutado»`;

  it('asks only for what the base does not have', async () => {
    const repo = openRepo({ 'docs/guia.md': 'usa git grep -n' });
    repo.put('src/a.ts', 'sdd spec proven --artifact <spec.md>');
    repo.spec([...DECISIONS, '`git grep -n`', '`git grep`', NEW]);
    repo.commit();
    repo.spec([...DECISIONS, '`git grep -n`', '`git grep`', NEW, '']);
    repo.put('.docs/sdd/sdd-kit.json', '{"merge": {"into": "develop"}}');
    expect((await repo.proven()).out).toEqual([missing(7, 'sdd spec proven --artifact <spec.md>')]);
  });

  it('takes what only a record names as new', async () => {
    const records = ['ROADMAP.md', '.docs/sdd/roadmap.md', '.docs/sdd/steering/debt.md', 'CHANGELOG.md', ...['changes', 'specs', 'decisions', 'field-reports', 'kit-feedback', 'releases'].map((folder) => `.docs/sdd/${folder}/a/b.md`)];
    const repo = openRepo(Object.fromEntries(records.map((path, i) => [path, `git log r${i}x`])));
    repo.spec([...DECISIONS, ...records.map((_, i) => `\`git log r${i}x\``)]);
    expect((await repo.proven()).out).toHaveLength(records.length);
  });

  it('searches the whole repo from a nested project', async () => {
    const repo = openRepo({ '../docs/guia.md': 'git grep -n', '.docs/sdd/changes/a.md': 'git log x' }, 'apps/web');
    repo.spec([...DECISIONS, '`git grep -n`', '`git log x`']);
    expect((await repo.proven()).out).toEqual([missing(6, 'git log x')]);
  });

  it('searches a literal that starts with a dash', async () => {
    const repo = openRepo({ 'a.md': '-x.*' });
    repo.spec([...DECISIONS, '`-x.*`', '`-y.*`']);
    expect((await repo.proven()).out).toEqual([missing(6, '-y.*')]);
  });

  it('lets --base win and asks for one without merge.into', async () => {
    const repo = openRepo();
    repo.put('a.md', 'git log x');
    repo.commit();
    repo.spec([...DECISIONS, '`git log x`']);
    expect((await repo.proven()).code).toBe(1);
    expect(await repo.proven('--base', 'HEAD')).toMatchObject({ code: 0, out: ['Lo nuevo: nada que ejecutar'] });
    repo.put('.docs/sdd/sdd-kit.json', '{}');
    const { code, err } = await repo.proven();
    expect(code).toBe(2);
    expect(err).toEqual(['spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>', 'uso: sdd spec proven --artifact <spec.md> [--project-root <raíz>] [--base <ref>]']);
  });

  it('reports git failures', async () => {
    const repo = openRepo();
    repo.spec([...DECISIONS, '`git log x`']);
    const { code, out } = await repo.proven('--base', 'no-existe');
    expect(code).toBe(1);
    expect(out).toEqual([expect.stringMatching(/^git dijo: .*no-existe/)]);
  });
});

describe('sdd spec proven, fuera de git', () => {
  it('says what git says', async () => {
    const root = mkdtempSync(join(tmpdir(), 'spec-proven-'));
    roots.push(root);
    writeFileSync(join(root, 'spec.md'), '`git log x`');
    const io = memoryIo();
    expect(await run(['spec', 'proven', '--artifact', join(root, 'spec.md'), '--project-root', root, '--base', 'develop'], io)).toBe(1);
    expect(io.stdout).toEqual([expect.stringMatching(/^git dijo: .*not a git repository/)]);
  });
});

describe('sdd spec proven, en una enmienda', () => {
  const approved = (status: string, extra: string[], and: string, rows: string[] = []) => [
    '---', `status: ${status}`, '---', '`git log a`', '`git log b`', '`git log c`', ...extra, ...(rows.length ? table(...rows) : []),
    '## Delta', '#### ADDED — Uno', '- THEN x', '#### ADDED — Dos', `- AND ${and}`,
  ];
  const rows = ['| Uno · Dos | con el código | a → b |', '| `git log a` `git log b` `git log c` | a → b | c → d |'];

  it.each(['approved', 'implementing', 'done'])('asks only for what changes in a spec committed as %s', async (status) => {
    const repo = openRepo();
    repo.spec(approved(status, [], 'y'));
    repo.commit();
    repo.spec(approved(status, ['`git log d`'], 'z'));
    expect((await repo.proven()).out).toEqual([
      'línea 7 «git log d»: sin fila en «Lo nuevo, ejecutado»',
      'línea 11 «Dos»: sin fila en «Lo nuevo, ejecutado»',
    ]);
  });

  it('asks for a changed row when the ADDED changes', async () => {
    const repo = openRepo();
    repo.spec(approved('approved', [], 'y', rows));
    repo.commit();
    repo.spec(approved('approved', [], 'z', rows));
    expect(await repo.proven()).toMatchObject({ code: 1, out: ['línea 17 «Dos»: ha cambiado y su fila no'] });
    repo.spec(approved('approved', [], 'z', [rows[0]!.replace('a → b', 'a → c'), rows[1]!]));
    expect((await repo.proven()).code).toBe(0);
  });

  it('does not call changed a command that already had its row', async () => {
    const repo = openRepo();
    const withRow = [...rows, '| `git log x` | a → b | c → d |'];
    repo.spec(approved('approved', [], 'y', withRow));
    repo.commit();
    repo.spec(approved('approved', ['`git log x`'], 'y', withRow));
    expect((await repo.proven()).code).toBe(0);
  });

  it('sees a change in the lines under an objective', async () => {
    const spike = (threshold: number) => ['---', 'status: approved', '---', '## Forma spike', '- **Objetivos**: O1 — el veredicto, en este orden.', `  1. mejora si baja ${threshold}`];
    const repo = openRepo();
    repo.spec(spike(5));
    repo.commit();
    repo.spec(spike(4));
    expect((await repo.proven()).out).toEqual(['línea 5 «O1»: sin fila en «Lo nuevo, ejecutado»']);
  });

  it.each(['draft', 'in-review', 'draft   # abierto', '"draft"'])('asks for everything in a spec committed as %s', async (status) => {
    const repo = openRepo();
    repo.spec(approved(status, [], 'y'));
    repo.commit();
    expect((await repo.proven()).out).toHaveLength(5);
  });
});
