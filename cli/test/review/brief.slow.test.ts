import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { commitAll, emptyRepo, git, sdd, write } from '../tasks/harness.ts';

const FOLDER = '.docs/sdd/changes/20261210-000000-feature-0010-cancel';
const PLAN = `${FOLDER}/plan.md`;

interface Feature {
  repo: string;
  plan: string;
}

function featureRepo(options: { mode?: string; into?: string | null; root?: string } = {}): Feature {
  const repo = options.root ?? emptyRepo();
  const into = options.into === undefined ? 'develop' : options.into;
  write(join(repo, '.docs/sdd/sdd-kit.json'), JSON.stringify(into === null ? {} : { merge: { into } }));
  write(join(repo, 'README.md'), 'base\n');
  commitAll(repo, 'chore: base');
  git(repo, 'checkout', '-q', '-b', 'develop');
  git(repo, 'checkout', '-q', '-b', 'feature/0010-cancel');
  write(join(repo, FOLDER, 'spec.md'), `---\nmode: ${options.mode ?? 'full'}\n---\n\n# Spec\n`);
  write(join(repo, FOLDER, 'plan.md'), '# Plan\n\n**Eje Arquitectura**: no — solo la app\n');
  write(join(repo, 'src/app.js'), 'export const cancel = () => true;\n');
  commitAll(repo, 'feat: cancelar');
  return { repo, plan: PLAN };
}

const short = (repo: string, rev = 'HEAD') => git(repo, 'rev-parse', '--short', rev);
const worktreeOf = (repo: string, sha: string) => join(dirname(repo), `review-0010-${sha}`);
const workspace = (repo: string) => join(repo, '.temp', 'sdd', 'plan');
const finalPackage = (repo: string, sha: string) => readFileSync(join(workspace(repo), `review-final-${sha}.diff`), 'utf8');
const brief = (repo: string, ...extra: string[]) => sdd(repo, 'review', 'brief', PLAN, ...extra);

function expectUntouched(repo: string, sha: string): void {
  expect(existsSync(worktreeOf(repo, sha))).toBe(false);
  const files = existsSync(workspace(repo)) ? readdirSync(workspace(repo)) : [];
  expect(files.filter((name) => name.startsWith('review-') || name.startsWith('re-review-'))).toEqual([]);
}

describe('sdd review brief: worktree y paquete', () => {
  it('creates the detached worktree and the package in the plan workspace', () => {
    const { repo } = featureRepo();
    const sha = short(repo);
    const result = brief(repo);
    expect(result.err).toBe('');
    expect(result.code).toBe(0);
    const tree = worktreeOf(repo, sha);
    expect(git(tree, 'rev-parse', '--short', 'HEAD')).toBe(sha);
    expect(result.out).toContain(`worktree: ${tree}`);
    expect(result.out).toContain(`paquete: ${join(workspace(repo), `review-final-${sha}.diff`)}`);
    expect(result.out).toContain(`al volver: git worktree remove "${tree}"`);
    const pack = finalPackage(repo, sha);
    expect(pack).toContain('## Ficheros borrados');
    expect(pack).toContain('src/app.js');
    expect(pack).not.toContain('plan.md');
  });

  it('lists deleted files by name without their body', () => {
    const { repo } = featureRepo();
    git(repo, 'checkout', '-q', 'develop');
    write(join(repo, 'docs/legacy.md'), 'cuerpo del legado\n');
    commitAll(repo, 'docs: legado');
    git(repo, 'checkout', '-q', 'feature/0010-cancel');
    git(repo, 'merge', '-q', '--no-edit', 'develop');
    git(repo, 'rm', '-q', 'docs/legacy.md');
    git(repo, 'commit', '-q', '-m', 'chore: quitar legado');
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    const pack = finalPackage(repo, sha);
    expect(pack).toMatch(/## Ficheros borrados\ndocs\/legacy\.md/);
    expect(pack).not.toContain('cuerpo del legado');
  });

  it('excludes red, green and out under changes, and linguist-generated files', () => {
    const { repo } = featureRepo();
    write(join(repo, '.docs/sdd/changes/x/red/a.jsonl'), 'rojo\n');
    write(join(repo, '.docs/sdd/changes/x/green/b.jsonl'), 'verde\n');
    write(join(repo, '.docs/sdd/changes/x/out/c.md'), 'salida\n');
    write(join(repo, '.gitattributes'), 'docs/gen.md linguist-generated\n');
    write(join(repo, 'docs/gen.md'), 'generado\n');
    write(join(repo, 'docs/plain.md'), 'a mano\n');
    const sha = short(repo, commitAll(repo, 'docs: evidencia'));
    expect(brief(repo).code).toBe(0);
    const pack = finalPackage(repo, sha);
    for (const path of ['red/a.jsonl', 'green/b.jsonl', 'out/c.md']) expect(pack).not.toContain(path);
    expect(pack).not.toContain('diff --git a/docs/gen.md');
    expect(pack).toContain('diff --git a/docs/plain.md');
  });

  it("lets a spike's scripts in", () => {
    const { repo } = featureRepo({ mode: 'spike' });
    write(join(repo, FOLDER, 'steps.mjs'), 'console.log(1);\n');
    write(join(repo, FOLDER, 'research.md'), '# Research\n');
    write(join(repo, FOLDER, 'out/tabla.md'), '| a |\n');
    const sha = short(repo, commitAll(repo, 'spike: medidas'));
    expect(brief(repo).code).toBe(0);
    const pack = finalPackage(repo, sha);
    expect(pack).toContain('steps.mjs');
    for (const path of ['research.md', 'spec.md', 'plan.md', 'out/tabla.md']) expect(pack).not.toContain(path);
  });

  it('reuses the worktree at the same sha and rewrites the package', () => {
    const { repo } = featureRepo();
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    write(join(workspace(repo), `review-final-${sha}.diff`), 'viejo');
    expect(brief(repo).code).toBe(0);
    expect(finalPackage(repo, sha)).toContain('src/app.js');
  });

  it('warns about uncommitted files and goes on', () => {
    const { repo } = featureRepo();
    write(join(repo, 'src/app.js'), 'export const cancel = () => false;\n');
    const result = brief(repo);
    expect(result.code).toBe(0);
    expect(result.out).toContain('aviso: 1 ficheros sin commitear no entran en la revisión');
  });

  it('uses --base over merge.into', () => {
    const { repo } = featureRepo({ into: 'nope' });
    expect(brief(repo, '--base', 'develop').code).toBe(0);
  });

  it('takes the merge-base from main with merge.into main', () => {
    const { repo } = featureRepo({ into: 'main' });
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    expect(finalPackage(repo, sha)).toContain('src/app.js');
  });

  it('refuses without merge.into nor --base', () => {
    const { repo } = featureRepo({ into: null });
    const sha = short(repo);
    const result = brief(repo);
    expect(result.code).toBe(2);
    expect(result.err).toContain('review brief: sin merge.into en sdd-kit.json; pasa --base <ref>');
    expectUntouched(repo, sha);
  });

  it('refuses a worktree at another sha', () => {
    const { repo } = featureRepo();
    const sha = short(repo);
    const other = short(repo, 'HEAD~1');
    git(repo, 'worktree', 'add', '-q', '--detach', worktreeOf(repo, sha), 'HEAD~1');
    const result = brief(repo);
    expect(result.code).toBe(1);
    expect(result.err).toContain(`el worktree ${worktreeOf(repo, sha)} está en ${other}, no en ${sha}`);
    expect(existsSync(join(workspace(repo), `review-final-${sha}.diff`))).toBe(false);
  });

  it('refuses a folder that is not a worktree', () => {
    const { repo } = featureRepo();
    const sha = short(repo);
    mkdirSync(worktreeOf(repo, sha));
    const result = brief(repo);
    expect(result.code).toBe(1);
    expect(result.err).toContain(`${worktreeOf(repo, sha)} existe y no es un worktree de este repo: no la toco`);
    expect(existsSync(join(workspace(repo), `review-final-${sha}.diff`))).toBe(false);
  });

  it('refuses a missing plan', () => {
    const { repo } = featureRepo();
    const result = sdd(repo, 'review', 'brief', `${FOLDER}/nada.md`);
    expect(result.code).toBe(2);
    expect(result.err).toContain(`no existe el plan: ${FOLDER}/nada.md`);
    expectUntouched(repo, short(repo));
  });

  it('refuses a branch without commits over its base', () => {
    const { repo } = featureRepo();
    git(repo, 'checkout', '-q', 'develop');
    git(repo, 'merge', '-q', '--ff-only', 'feature/0010-cancel');
    git(repo, 'checkout', '-q', 'feature/0010-cancel');
    const result = brief(repo);
    expect(result.code).toBe(1);
    expect(result.err).toContain('nada que revisar: la rama no tiene commits sobre develop');
    expectUntouched(repo, short(repo));
  });

  it('refuses a re-review of a commit that does not exist', () => {
    const { repo } = featureRepo();
    const result = brief(repo, '--re-review', 'f0f0f0f');
    expect(result.code).toBe(1);
    expect(result.err).toContain('no existe el commit f0f0f0f');
    expectUntouched(repo, short(repo));
  });

  it('refuses a re-review of HEAD', () => {
    const { repo } = featureRepo();
    const sha = short(repo);
    const result = brief(repo, '--re-review', sha);
    expect(result.code).toBe(1);
    expect(result.err).toContain(`nada que re-revisar: ${sha} es HEAD`);
    expectUntouched(repo, sha);
  });

  it('handles a repo path with spaces', () => {
    const parent = join(dirname(emptyRepo()), 'mis proyectos', 'app');
    mkdirSync(parent, { recursive: true });
    git(parent, 'init', '-q', '-b', 'main');
    const { repo } = featureRepo({ root: parent });
    const sha = short(repo);
    const result = brief(repo);
    expect(result.code).toBe(0);
    expect(result.out).toContain(`al volver: git worktree remove "${worktreeOf(repo, sha)}"`);
    expect(existsSync(worktreeOf(repo, sha))).toBe(true);
  });

  it('builds the re-review package over <from>..HEAD', () => {
    const { repo } = featureRepo();
    const from = short(repo);
    write(join(repo, 'src/fix.js'), 'export const fix = 1;\n');
    const sha = short(repo, commitAll(repo, 'fix: arreglo'));
    const result = brief(repo, '--re-review', from);
    expect(result.code).toBe(0);
    expect(git(worktreeOf(repo, sha), 'rev-parse', '--short', 'HEAD')).toBe(sha);
    const pack = readFileSync(join(workspace(repo), `review-${from}..${sha}.diff`), 'utf8');
    expect(pack).toContain('src/fix.js');
    expect(pack).not.toContain('src/app.js');
  });
});
