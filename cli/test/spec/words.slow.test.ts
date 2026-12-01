import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { isolatedEnv } from '../../src/git/git.ts';

const TEMPLATE = fileURLToPath(new URL('../../../skills/sdd-templates/templates/spec-template.md', import.meta.url));
const KIT_CONFIG = '{"merge":{"into":"develop","noFf":true}}';
const OPERATIONS_ROW = '| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 |';
const ROADMAP_ROW = '| `dist/skills/sdd-roadmap/` | 2800 / 3630 | 830 | sin cambio · saldo ≤ 0 |';

const words = (count: number) => `${Array.from({ length: count }, () => 'w').join(' ')}\n`;

function gitIn(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, env: isolatedEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function put(root: string, path: string, content: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

function commitAll(root: string, message: string): void {
  gitIn(root, 'add', '-A');
  gitIn(root, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', message);
}

// Un repo con develop publicado en origin/develop y una rama de feature desde ahí.
function repo(files: Record<string, string>, project = ''): { top: string; root: string } {
  const top = mkdtempSync(join(tmpdir(), 'spec-words-'));
  const root = project === '' ? top : join(top, project);
  gitIn(top, 'init', '-q', '-b', 'develop');
  Object.entries(files).forEach(([path, content]) => put(root, path, content));
  commitAll(top, 'base');
  gitIn(top, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
  gitIn(top, 'switch', '-q', '-c', 'feature/x');
  return { top, root };
}

function baseFiles(): Record<string, string> {
  return {
    '.docs/sdd/sdd-kit.json': KIT_CONFIG,
    '.docs/sdd/steering/operations.md': words(20907),
    'dist/skills/sdd-roadmap/SKILL.md': words(2800),
    'dist/skills/sdd-roadmap/references/migrations/v1.0.0.md': words(50),
    'dist/skills/sdd-roadmap/subject.mjs': words(30),
  };
}

function specWith(root: string, ...rows: string[]): string {
  const lines = ['# Spec', '', '## Topes de palabras', '', '| Fichero | Medido / tope | Margen | Tope propuesto |', '| --- | --- | --- | --- |', ...rows, ''];
  const path = join(root, '.docs/sdd/changes/x/spec.md');
  put(root, '.docs/sdd/changes/x/spec.md', lines.join('\n'));
  return path;
}

async function specWords(...args: string[]) {
  const io = memoryIo();
  const code = await run(['spec', 'words', ...args], io);
  return { code, out: io.stdout, err: io.stderr };
}

describe('sdd spec words', () => {
  it('fails the 0380 case with both figures', async () => {
    const { root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    put(root, 'dist/skills/sdd-roadmap/SKILL.md', words(2790));
    const result = await specWords('--artifact', specWith(root, OPERATIONS_ROW, ROADMAP_ROW), '--project-root', root);
    expect(result.out).toEqual([
      '.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0',
      'dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630',
      'Topes de palabras: 1 de 2 filas no cumplen',
    ]);
    expect(result.code).toBe(1);
  });

  it('passes without the balance mark', async () => {
    const { root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    const spec = specWith(root, '| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | Sin cambio |', ROADMAP_ROW);
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out.at(-1)).toBe('Topes de palabras: 2 filas, todas cumplen');
    expect(result.code).toBe(0);
  });

  it('checks two rows of the same path', async () => {
    const { root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    const spec = specWith(root, '| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio |', OPERATIONS_ROW);
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out).toEqual([
      '.docs/sdd/steering/operations.md: 20907 → 20920 (+13), tope 20927',
      '.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0',
      'Topes de palabras: 1 de 2 filas no cumplen',
    ]);
  });

  it('counts only markdown in a folder', async () => {
    const { root } = repo(baseFiles());
    put(root, 'dist/skills/sdd-roadmap/subject.mjs', words(900));
    put(root, 'dist/skills/sdd-roadmap/references/migrations/v1.1.0.md', words(900));
    const result = await specWords('--artifact', specWith(root, ROADMAP_ROW), '--project-root', root);
    expect(result.out[0]).toBe('dist/skills/sdd-roadmap/: 2800 → 2800 (0), tope 3630');
  });

  it('reads a folder path with or without trailing slash', async () => {
    const { root } = repo(baseFiles());
    const spec = specWith(root, '| `dist/skills/sdd-roadmap` | 2800 / 3630 | 830 | sin cambio |');
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out[0]).toBe('dist/skills/sdd-roadmap: 2800 → 2800 (0), tope 3630');
  });

  it('counts a new file as 0 at base and a deleted one as 0 now', async () => {
    const { root } = repo(baseFiles());
    put(root, 'docs/nuevo.md', words(40));
    rmSync(join(root, '.docs/sdd/steering/operations.md'));
    const spec = specWith(root, '| `docs/nuevo.md` | 0 / 100 | 100 | sin cambio |', '| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio |');
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out.slice(0, 2)).toEqual(['docs/nuevo.md: 0 → 40 (+40), tope 100', '.docs/sdd/steering/operations.md: 20907 → 0 (-20907), tope 20927']);
  });

  it('fails a row whose path does not exist', async () => {
    const { root } = repo(baseFiles());
    const spec = specWith(root, '| `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio |');
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out).toEqual(['fila 1 «`sdd-archive` `SKILL.md` y total»: sin ruta que exista entre comillas invertidas', 'Topes de palabras: 1 de 1 filas no cumplen']);
    expect(result.code).toBe(1);
  });

  it('measures against the merge-base', async () => {
    const { top, root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    const spec = specWith(root, OPERATIONS_ROW);
    commitAll(top, 'feature');
    gitIn(top, 'switch', '-q', 'develop');
    put(root, '.docs/sdd/steering/operations.md', words(20900));
    commitAll(top, 'develop avanza');
    gitIn(top, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
    gitIn(top, 'switch', '-q', 'feature/x');
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out[0]).toBe('.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0');
  });

  it('honours --base over merge.into', async () => {
    const { top, root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20800));
    commitAll(top, 'main');
    gitIn(top, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    put(root, '.docs/sdd/steering/operations.md', words(20810));
    const result = await specWords('--artifact', specWith(root, OPERATIONS_ROW), '--project-root', root, '--base', 'origin/main');
    expect(result.out[0]).toBe('.docs/sdd/steering/operations.md: saldo +10 (origin/main 20800 → 20810) y la spec promete saldo ≤ 0');
  });

  it('measures a detached worktree', async () => {
    const { top, root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    const spec = specWith(root, OPERATIONS_ROW);
    const copy = join(mkdtempSync(join(tmpdir(), 'spec-words-wt-')), 'wt');
    gitIn(top, 'worktree', 'add', '-q', '--detach', copy, 'HEAD');
    put(copy, '.docs/sdd/steering/operations.md', words(20950));
    const result = await specWords('--artifact', spec, '--project-root', copy);
    expect(result.out).toContain('.docs/sdd/steering/operations.md: saldo +43 (origin/develop 20907 → 20950) y la spec promete saldo ≤ 0');
  });

  it('uses paths relative to a project below the git root', async () => {
    const { root } = repo(baseFiles(), 'apps/web');
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    const result = await specWords('--artifact', specWith(root, OPERATIONS_ROW), '--project-root', root);
    expect(result.out[0]).toBe('.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0');
  });

  it('lists changes without a table', async () => {
    const { root } = repo({ ...baseFiles(), 'PRODUCT.md': words(1799), 'docs/viejo.md': words(25) });
    put(root, 'PRODUCT.md', words(1830));
    rmSync(join(root, 'docs/viejo.md'));
    put(root, 'docs/nuevo.md', words(40));
    put(root, '.docs/sdd/changes/x/plan.md', words(10));
    put(root, '.docs/sdd/changes/x/spec.md', '# Spec\n\n## Scope\n');
    const result = await specWords('--artifact', join(root, '.docs/sdd/changes/x/spec.md'), '--project-root', root);
    expect(result.out).toEqual([
      'Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila',
      'PRODUCT.md: 1799 → 1830 (+31)',
      'docs/nuevo.md: 0 → 40 (+40)',
      'docs/viejo.md: 25 → 0 (-25)',
    ]);
    expect(result.code).toBe(0);
  });

  it('lists only what is below a project in a monorepo', async () => {
    const { top, root } = repo({ ...baseFiles(), 'PRODUCT.md': words(1799) }, 'apps/web');
    put(root, 'PRODUCT.md', words(1830));
    put(top, 'libs/otro.md', words(5));
    put(root, '.docs/sdd/changes/x/spec.md', '# Spec\n');
    const result = await specWords('--artifact', join(root, '.docs/sdd/changes/x/spec.md'), '--project-root', root);
    expect(result.out.slice(1)).toEqual(['PRODUCT.md: 1799 → 1830 (+31)']);
  });

  it('says nothing changed without a table', async () => {
    const { root } = repo(baseFiles());
    put(root, '.docs/sdd/changes/x/spec.md', '# Spec\n');
    const result = await specWords('--artifact', join(root, '.docs/sdd/changes/x/spec.md'), '--project-root', root);
    expect(result.out).toEqual(['Sin tabla «Topes de palabras» y ningún .md cambia frente a origin/develop']);
    expect(result.code).toBe(0);
  });

  it('treats the untouched template section as no table', async () => {
    const { root } = repo(baseFiles());
    put(root, '.docs/sdd/steering/operations.md', words(20920));
    put(root, '.docs/sdd/changes/x/spec.md', `# Spec\n\n${templateSection()}\n`);
    const result = await specWords('--artifact', join(root, '.docs/sdd/changes/x/spec.md'), '--project-root', root);
    expect(result.out).toEqual(['Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila', '.docs/sdd/steering/operations.md: 20907 → 20920 (+13)']);
    expect(result.code).toBe(0);
  });

  it('fails a half-filled template', async () => {
    const { root } = repo(baseFiles());
    const section = templateSection().replace(/^\| <[^\n]*$/m, '| Kit entero | 1 / 2 | 1 | sin cambio |');
    put(root, '.docs/sdd/changes/x/spec.md', `# Spec\n\n${section}\n`);
    const result = await specWords('--artifact', join(root, '.docs/sdd/changes/x/spec.md'), '--project-root', root);
    expect(result.out[0]).toBe('fila 1 «Kit entero»: sin ruta que exista entre comillas invertidas');
    expect(result.code).toBe(1);
  });

  it('asks for a base without merge.into', async () => {
    const { root } = repo({ ...baseFiles(), '.docs/sdd/sdd-kit.json': '{}' });
    const result = await specWords('--artifact', specWith(root, OPERATIONS_ROW), '--project-root', root);
    expect(result.err[0]).toBe('spec words: sin merge.into en sdd-kit.json; pasa --base <ref>');
    expect(result.err[1]).toContain('uso: sdd spec words');
    expect(result.code).toBe(2);
  });

  it('rejects a missing artifact option or file', async () => {
    expect((await specWords()).code).toBe(2);
    const missing = await specWords('--artifact', join(tmpdir(), 'no-existe-spec.md'));
    expect(missing.out).toEqual([`no existe el artefacto: ${join(tmpdir(), 'no-existe-spec.md')}`]);
    expect(missing.code).toBe(1);
  });

  it('reports git failures', async () => {
    const { root } = repo(baseFiles());
    const unknown = await specWords('--artifact', specWith(root, OPERATIONS_ROW), '--project-root', root, '--base', 'origin/nada');
    expect(unknown.out[0]).toMatch(/^git dijo: /);
    expect(unknown.code).toBe(1);
    const plain = mkdtempSync(join(tmpdir(), 'spec-words-plain-'));
    const notRepo = await specWords('--artifact', specWith(plain, OPERATIONS_ROW), '--project-root', plain, '--base', 'origin/develop');
    expect(notRepo.out[0]).toMatch(/^git dijo: /);
    expect(notRepo.code).toBe(1);
  });

  it('resolves a relative artifact from the cwd', async () => {
    const { root } = repo(baseFiles());
    const spec = relative(process.cwd(), specWith(root, OPERATIONS_ROW));
    const result = await specWords('--artifact', spec, '--project-root', root);
    expect(result.out.at(-1)).toBe('Topes de palabras: 1 filas, todas cumplen');
  });
});

function templateSection(): string {
  const text = readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');
  const start = text.indexOf('## Topes de palabras');
  return text.slice(start, text.indexOf('\n## ', start + 1));
}
