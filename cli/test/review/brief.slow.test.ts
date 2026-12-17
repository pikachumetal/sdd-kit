import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOLES } from '../../src/review/holes.ts';
import { commitAll, emptyRepo, git, sdd, write } from '../tasks/harness.ts';

const FOLDER = '.docs/sdd/changes/20261210-000000-feature-0010-cancel';
const PLAN = `${FOLDER}/plan.md`;

interface Feature {
  repo: string;
  plan: string;
}

const PLAN_TEXT = [
  '# Plan',
  '',
  '**Eje Arquitectura**: no — solo la app',
  '',
  '## Restricciones globales',
  '',
  '### De código',
  '',
  '- Funciones de 20 líneas como mucho.',
  '',
  '### De proceso',
  '',
  '- Commits en castellano.',
  '',
  '## Review Focus',
  '',
  '- `GET /bookings?status=<x>` → 400 con los estados válidos · Task 1, `Rejects_unknown_status`',
  '- Reserva duplicada → 409 · Task 1, `Rejects_duplicate`',
  '',
  '---',
  '',
  '## 1. Decisiones técnicas',
  '',
].join('\n');

function featureRepo(options: { mode?: string; into?: string | null; root?: string; plan?: string } = {}): Feature {
  const repo = options.root ?? emptyRepo();
  const into = options.into === undefined ? 'develop' : options.into;
  write(join(repo, '.docs/sdd/sdd-kit.json'), JSON.stringify(into === null ? {} : { merge: { into } }));
  write(join(repo, 'README.md'), 'base\n');
  commitAll(repo, 'chore: base');
  git(repo, 'checkout', '-q', '-b', 'develop');
  git(repo, 'checkout', '-q', '-b', 'feature/0010-cancel');
  write(join(repo, FOLDER, 'spec.md'), `---\nmode: ${options.mode ?? 'full'}\n---\n\n# Spec\n`);
  write(join(repo, FOLDER, 'plan.md'), options.plan ?? PLAN_TEXT);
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

const OPERATIONS = ['# Operations', '', '## Testing', '', '- **Flujos core**: cancelar', '- **Retries**: 0', '- **Timeouts**: por defecto', '', '## Entornos', ''].join('\n');
const ADR = ['---', 'status: accepted', 'date: 2026-12-01', 'rutas: [src/**]', '---', '', '# Cancelar reservas', ''].join('\n');
const CONSTITUTION = ['# Constitution', '', '## Art. X — Calidad de código', '', '- Sin comentarios que repitan el código.', '', '## Art. XI — Otro', '', '- otra cosa', ''].join('\n');
const SPEC = `${FOLDER}/spec.md`;

const briefPath = (repo: string, name: string, folder = 'plan') => join(repo, '.temp', 'sdd', folder, name);
const readBrief = (repo: string, name: string, folder = 'plan') => readFileSync(briefPath(repo, name, folder), 'utf8');

function documentedRepo(options: { mode?: string; plan?: string } = {}): Feature {
  const feature = featureRepo(options);
  write(join(feature.repo, '.docs/sdd/steering/operations.md'), OPERATIONS);
  write(join(feature.repo, '.docs/sdd/decisions/0001-cancelar.md'), ADR);
  write(join(feature.repo, '.docs/sdd/steering/constitution.md'), CONSTITUTION);
  commitAll(feature.repo, 'docs: proyecto');
  return feature;
}

function expectFilled(text: string): void {
  for (const hole of Object.keys(HOLES)) expect(text).not.toContain(hole);
}

describe('sdd review brief: encargos', () => {
  it('writes the spec and code briefs with every hole filled', () => {
    const { repo } = documentedRepo();
    write(join(workspace(repo), 'progress.md'), '# SDD ledger — plan: x\n');
    const sha = short(repo);
    const result = brief(repo);
    expect(result.code).toBe(0);
    const spec = readBrief(repo, `review-spec-${sha}.md`);
    const code = readBrief(repo, `review-code-${sha}.md`);
    expect(spec).toContain('Reserva duplicada → 409 · Task 1, `Rejects_duplicate`');
    expect(spec).toContain(join(repo, FOLDER, 'spec.md'));
    expect(spec).toContain(join(repo, FOLDER, 'plan.md'));
    expect(spec).toContain('no es un spike');
    expect(spec).toContain(join(workspace(repo), 'progress.md'));
    expect(spec).toContain('`0001` — Cancelar reservas (accepted)');
    expect(spec).toContain('Sin capacidades');
    expect(code).toContain('- **Flujos core**: cancelar\n- **Retries**: 0\n- **Timeouts**: por defecto');
    expect(code).toContain('ningún comentario cita documentos');
    for (const text of [spec, code]) {
      expect(text).toContain('- Funciones de 20 líneas como mucho.');
      expect(text).not.toContain('Commits en castellano.');
      expect(text).toContain(join(workspace(repo), `review-final-${sha}.diff`));
      expect(text).toContain(worktreeOf(repo, sha));
      expectFilled(text);
    }
    expect(result.out).toContain(`encargo spec: ${briefPath(repo, `review-spec-${sha}.md`)} · sdd-kit:effort-high + opus`);
    expect(result.out).toContain(`encargo code: ${briefPath(repo, `review-code-${sha}.md`)} · sdd-kit:effort-high + sonnet`);
    expect(existsSync(briefPath(repo, `review-architecture-${sha}.md`))).toBe(false);
  });

  it("keeps angle brackets inside the plan's Review Focus", () => {
    const { repo } = documentedRepo();
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    expect(readBrief(repo, `review-spec-${sha}.md`)).toContain('- `GET /bookings?status=<x>` → 400 con los estados válidos');
  });

  it('leaves the Review Focus section out when the plan has none', () => {
    const { repo } = documentedRepo({ plan: PLAN_TEXT.replace(/## Review Focus[\s\S]*?---/, '---') });
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    const spec = readBrief(repo, `review-spec-${sha}.md`);
    expect(spec).not.toContain('## Review Focus');
    expect(spec).not.toContain('Check each line on purpose');
    expect(spec).toContain('## Requirements');
    expectFilled(spec);
  });

  it('says sin E2E declarados without the E2E fields', () => {
    const { repo } = documentedRepo();
    write(join(repo, '.docs/sdd/steering/operations.md'), '# Operations\n\n## Testing\n\n- **Suite**: vitest\n');
    const sha = short(repo, commitAll(repo, 'docs: sin e2e'));
    expect(brief(repo).code).toBe(0);
    expect(readBrief(repo, `review-code-${sha}.md`)).toContain('sin E2E declarados');
  });

  it('adds the architecture brief with --architecture', () => {
    const { repo } = documentedRepo();
    const sha = short(repo);
    const ruling = 'Eje Arquitectura no → sí — dependencia nueva zod';
    const result = brief(repo, '--architecture', ruling);
    expect(result.code).toBe(0);
    const architecture = readBrief(repo, `review-architecture-${sha}.md`);
    expect(architecture).toContain(ruling);
    expect(architecture).toContain('no existe');
    expectFilled(architecture);
    expect(result.out).toContain(`encargo architecture: ${briefPath(repo, `review-architecture-${sha}.md`)} · sdd-kit:effort-high + opus`);
  });

  it('adds the architecture brief with a plan line starting by sí', () => {
    const { repo } = documentedRepo({ plan: PLAN_TEXT.replace('no — solo la app', 'sí — módulo nuevo `pagos`') });
    write(join(repo, '.docs/sdd/steering/architecture.md'), '# Architecture\n');
    const sha = short(repo, commitAll(repo, 'docs: arquitectura'));
    expect(brief(repo).code).toBe(0);
    const architecture = readBrief(repo, `review-architecture-${sha}.md`);
    expect(architecture).toContain('sí — módulo nuevo `pagos`');
    expect(architecture).toContain(join(repo, '.docs/sdd/steering/architecture.md'));
  });

  it('treats an unfilled <sí | no> as no', () => {
    const { repo } = documentedRepo({ plan: PLAN_TEXT.replace('no — solo la app', '<sí — <la frontera que cruza> | no — <motivo>>') });
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    expect(existsSync(briefPath(repo, `review-architecture-${sha}.md`))).toBe(false);
  });

  it('writes only the spec brief in a spike', () => {
    const { repo } = documentedRepo({ mode: 'spike' });
    const sha = short(repo);
    const result = brief(repo);
    expect(result.code).toBe(0);
    expect(readBrief(repo, `review-spec-${sha}.md`)).toContain(join(repo, FOLDER, 'research.md'));
    expect(existsSync(briefPath(repo, `review-code-${sha}.md`))).toBe(false);
    expect(result.out).not.toContain('encargo code');
  });

  it("takes the constitution's code quality section in lite", () => {
    const { repo } = documentedRepo({ mode: 'lite' });
    const sha = short(repo);
    const result = sdd(repo, 'review', 'brief', SPEC);
    expect(result.code).toBe(0);
    const spec = readBrief(repo, `review-spec-${sha}.md`, 'spec');
    expect(spec).toContain('- Sin comentarios que repitan el código.');
    expect(spec).not.toContain('otra cosa');
    expectFilled(spec);
  });

  it('prefers --constraints', () => {
    const { repo } = documentedRepo();
    write(join(repo, 'reglas.md'), '- Nada de clases.\n');
    const sha = short(repo);
    expect(brief(repo, '--constraints', 'reglas.md').code).toBe(0);
    const spec = readBrief(repo, `review-spec-${sha}.md`);
    expect(spec).toContain('- Nada de clases.');
    expect(spec).not.toContain('Funciones de 20 líneas');
  });

  it('refuses lite without that section', () => {
    const { repo } = documentedRepo({ mode: 'lite' });
    write(join(repo, '.docs/sdd/steering/constitution.md'), '# Constitution\n\n## Art. I — Otra\n');
    const sha = short(repo, commitAll(repo, 'docs: sin calidad'));
    const result = sdd(repo, 'review', 'brief', SPEC);
    expect(result.code).toBe(1);
    expect(result.err).toContain('no encuentro el bloque «De código»: pásalo con --constraints <fichero>');
    expect(existsSync(worktreeOf(repo, sha))).toBe(false);
  });

  it('writes the re-review brief with findings and What to Check', () => {
    const { repo } = documentedRepo();
    const from = short(repo);
    write(join(repo, 'src/fix.js'), 'export const fix = 1;\n');
    const sha = short(repo, commitAll(repo, 'fix: arreglo'));
    write(join(repo, 'hallazgos.md'), '- Important (Código): `src/app.js:1` sin test\n');
    const result = brief(repo, '--re-review', from, '--findings', 'hallazgos.md');
    expect(result.code).toBe(0);
    const text = readBrief(repo, `re-review-${sha}.md`);
    expect(text).toContain('- Important (Código): `src/app.js:1` sin test');
    expect(text.split('## What to Check').length - 1).toBe(2);
    expect(text).toContain(join(workspace(repo), `review-${from}..${sha}.diff`));
    expect(text).toContain('- Funciones de 20 líneas como mucho.');
    expect(text).not.toMatch(/\[(FINDINGS|DIFF_FILE|BRIEF_FILE|REPORT_FILE|FIX_BASE_SHA|HEAD_SHA)\]/);
    expectFilled(text);
    expect(result.out).toContain(`encargo re-review: ${briefPath(repo, `re-review-${sha}.md`)} · sdd-kit:effort-high + opus`);
  });

  it('says sin hallazgos abiertos without --findings', () => {
    const { repo } = documentedRepo();
    const from = short(repo);
    write(join(repo, 'src/fix.js'), 'export const fix = 1;\n');
    const sha = short(repo, commitAll(repo, 'fix: arreglo'));
    expect(brief(repo, '--re-review', from).code).toBe(0);
    const text = readBrief(repo, `re-review-${sha}.md`);
    expect(text).toContain('sin hallazgos abiertos');
    expect(text).toContain('## What to Check');
  });

  it('refuses --findings without --re-review', () => {
    const { repo } = documentedRepo();
    write(join(repo, 'hallazgos.md'), '- uno\n');
    expect(brief(repo, '--findings', 'hallazgos.md').code).toBe(2);
    expectUntouched(repo, short(repo));
  });

  it('refuses --architecture with --re-review', () => {
    const { repo } = documentedRepo();
    const from = short(repo, 'HEAD~1');
    expect(brief(repo, '--re-review', from, '--architecture', 'sí — x').code).toBe(2);
    expectUntouched(repo, short(repo));
  });

  it('refuses --architecture in a spike', () => {
    const { repo } = documentedRepo({ mode: 'spike' });
    expect(brief(repo, '--architecture', 'sí — x').code).toBe(2);
    expectUntouched(repo, short(repo));
  });

  it('refuses a missing --findings or --constraints file', () => {
    const { repo } = documentedRepo();
    const from = short(repo, 'HEAD~1');
    const findings = brief(repo, '--re-review', from, '--findings', 'nada.md');
    expect(findings.code).toBe(2);
    expect(findings.err).toContain('no existe el fichero: nada.md');
    const constraints = brief(repo, '--constraints', 'nada.md');
    expect(constraints.code).toBe(2);
    expect(constraints.err).toContain('no existe el fichero: nada.md');
    expectUntouched(repo, short(repo));
  });

  it('runs from dist/ with the built templates', () => {
    const { repo } = documentedRepo();
    const sha = short(repo);
    const bin = fileURLToPath(new URL('../../../dist/cli/bin/sdd.js', import.meta.url));
    const result = spawnSync(process.execPath, [bin, 'review', 'brief', PLAN], { cwd: repo, encoding: 'utf8' });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expectFilled(readBrief(repo, `review-code-${sha}.md`));
  });

  it('reads a CRLF plan like an LF one', () => {
    const { repo } = documentedRepo({ plan: PLAN_TEXT.replace('no — solo la app', 'sí — módulo nuevo').split('\n').join('\r\n') });
    const sha = short(repo);
    expect(brief(repo).code).toBe(0);
    expect(existsSync(briefPath(repo, `review-architecture-${sha}.md`))).toBe(true);
    const spec = readBrief(repo, `review-spec-${sha}.md`);
    expect(spec).toContain('Reserva duplicada → 409');
    expect(spec).toContain('- Funciones de 20 líneas como mucho.');
    expect(spec).not.toContain('Commits en castellano.');
  });
});
