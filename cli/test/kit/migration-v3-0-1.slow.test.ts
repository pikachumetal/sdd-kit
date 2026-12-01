import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { kitRoot, run } from './process.ts';

const migration = readFileSync(join(kitRoot, 'skills/sdd-upgrade/references/migrations/v3.0.1.md'), 'utf8');
const [moveCode, rewriteCode] = [...migration.matchAll(/^ {3}node -e "(.*)"\r?$/gm)].map((match) => match[1]!);
if (!moveCode || !rewriteCode) throw new Error('v3.0.1.md ya no trae los dos comandos node -e que prueba este fichero');

const FOLDER = '20261001-100000-feature-0079-b';
const EVIDENCE = `[s](../../../../specs/${FOLDER}/spec.md)\n`;
const roots: string[] = [];

afterAll(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

function git(cwd: string, ...args: string[]): string {
  const result = run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd });
  if (result.code !== 0) throw new Error(`git ${args.join(' ')}: ${result.output}`);
  return result.output;
}

function put(root: string, path: string, content: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

function project(): string {
  const root = mkdtempSync(join(tmpdir(), 'sdd-v301-'));
  roots.push(root);
  git(root, 'init', '-q');
  put(root, `.docs/sdd/specs/${FOLDER}/walkthrough.md`, '# w\n');
  put(root, `.docs/sdd/specs/${FOLDER}/red/out/notas.md`, EVIDENCE);
  put(root, '.docs/sdd/changes/20261110-090000-feature-0160-c/spec.md', '# c\n');
  put(root, 'ROADMAP.md', `[walkthrough](.docs/sdd/specs/${FOLDER}/walkthrough.md)\n`);
  put(root, '.docs/sdd/steering/debt.md', `[walkthrough](../specs/${FOLDER}/walkthrough.md)\n`);
  put(root, '.docs/sdd/changelog-cliente.md', `[x](specs/${FOLDER}/walkthrough.md)\n`);
  put(root, 'docs/guia.md', '[api](../specs/api.md)\n');
  put(root, '.gitignore', '*.log\n');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'init');
  return root;
}

const node = (root: string, code: string) => run(process.execPath, ['-e', code], { cwd: root });

describe('migración v3.0.1: los dos comandos de v3.0.1.md', () => {
  it('deja intacto un .md que no es UTF-8', () => {
    const root = project();
    const latin1 = Buffer.concat([Buffer.from(`[a](.docs/sdd/specs/${FOLDER}/walkthrough.md) caf`), Buffer.from([0xe9, 0x0a])]);
    writeFileSync(join(root, 'notas.md'), latin1);
    git(root, 'add', 'notas.md');
    git(root, 'commit', '-qm', 'latin1');
    node(root, moveCode!);
    node(root, rewriteCode!);
    expect(readFileSync(join(root, 'notas.md')).equals(latin1)).toBe(true);
  });

  it('con un fichero ignorado en specs/ no mueve nada y lo nombra', () => {
    const root = project();
    put(root, `.docs/sdd/specs/${FOLDER}/notas.log`, 'x\n');
    expect(node(root, moveCode!)).toEqual({ output: `No se mueve nada; sin versionar: .docs/sdd/specs/${FOLDER}/notas.log`, code: 1 });
    expect(git(root, 'status', '--porcelain')).toBe('');
  });
});
