import { afterAll, describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkRoadmap } from '../../src/roadmap/check.ts';
import { workingDaysSince } from '../../src/roadmap/stale.ts';
import { header, row, separator } from './project.ts';

const THURSDAY = '2026-12-24T10:00:00';
const TUESDAY = '2026-12-29T10:00:00';
const TODAY = new Date(2026, 11, 30, 9);
const roots: string[] = [];

afterAll(() => {
  roots.forEach((root) => rmSync(root, { recursive: true, force: true }));
});

describe('workingDaysSince', () => {
  const day = (date: number, hour = 12) => new Date(2026, 11, date, hour);

  it('counts from the day after, without Saturday or Sunday', () => {
    expect([workingDaysSince(day(24), day(30)), workingDaysSince(day(24), day(29)), workingDaysSince(day(26), day(31)), workingDaysSince(day(30), day(30))]).toEqual([4, 3, 4, 0]);
  });

  it('goes by the calendar day, not by the hours', () => {
    expect(workingDaysSince(day(29, 23), day(30, 1))).toBe(1);
  });
});

function gitAt(root: string, date: string, ...args: string[]): void {
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))), GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
  execFileSync('git', ['-c', 'user.name=Ana', '-c', 'user.email=ana@local', ...args], { cwd: root, env, stdio: 'ignore' });
}

const commit = (root: string, date: string, message: string) => gitAt(root, date, 'commit', '-q', '--allow-empty', '-m', message);

function roadmapOf(state: string, assignee: string, id = '0942'): string {
  const started = row({ id, state, assignee });
  const inNow = ['🔄', '✅'].includes(state) || state.startsWith('🧪');
  const inLater = state.startsWith('⏸️');
  const table = (rows: string[]) => ['', header, separator, ...rows, ''];
  return ['# Roadmap', '## Now', ...table(inNow ? [started] : []), '## Next', ...table(state === '⏳' ? [started] : []), '## Later', ...table(inLater ? [started] : [])].join('\n');
}

function project({ state = '🔄', assignee = 'Ana', repo = true } = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'sdd-stale-'));
  roots.push(root);
  mkdirSync(join(root, '.docs/sdd'), { recursive: true });
  writeFileSync(join(root, 'ROADMAP.md'), roadmapOf(state, assignee));
  if (!repo) return root;
  gitAt(root, THURSDAY, 'init', '-q', '-b', 'develop');
  commit(root, THURSDAY, 'docs(roadmap): la 0942 arranca');
  return root;
}

const check = (root: string, today = TODAY) => checkRoadmap(join(root, '.docs/sdd'), today);
const staleWarnings = (root: string, today = TODAY) => check(root, today).warnings.filter((warning) => warning.includes('días laborables'));

describe('sdd roadmap check con una fila en curso', () => {
  it('warns after more than three working days without commits', () => {
    const root = project();
    expect(staleWarnings(root)).toEqual(['ROADMAP.md: aviso: línea 6: la 0942 (Ana) lleva 4 días laborables sin commits']);
    expect(check(root).code).toBe(check(root, new Date(2026, 11, 29)).code);
    expect(staleWarnings(root, new Date(2026, 11, 29))).toEqual([]);
  });

  it('says when nobody is assigned', () => {
    expect(staleWarnings(project({ assignee: '—' }))).toEqual(['ROADMAP.md: aviso: línea 6: la 0942 (sin asignar) lleva 4 días laborables sin commits']);
  });

  it('counts a commit that names the row only in a remote branch', () => {
    const root = project();
    gitAt(root, TUESDAY, 'checkout', '-q', '-b', 'otra');
    commit(root, TUESDAY, 'feat: avisos de la 0942');
    gitAt(root, TUESDAY, 'update-ref', 'refs/remotes/origin/otra', 'HEAD');
    gitAt(root, TUESDAY, 'checkout', '-q', 'develop');
    gitAt(root, TUESDAY, 'branch', '-D', 'otra');
    expect(staleWarnings(root)).toEqual([]);
  });

  it('counts the last commit of the branch of the row, even if it does not name it', () => {
    const root = project();
    gitAt(root, TUESDAY, 'checkout', '-q', '-b', 'feature/0942-x');
    commit(root, TUESDAY, 'feat: avisos');
    gitAt(root, TUESDAY, 'checkout', '-q', 'develop');
    expect(staleWarnings(root)).toEqual([]);
  });

  it('does not take another number for the row', () => {
    const root = project();
    commit(root, TUESDAY, 'fix: el ticket 10942 y el 09421');
    gitAt(root, TUESDAY, 'checkout', '-q', '-b', 'feature/10942-x');
    expect(staleWarnings(root)).toHaveLength(1);
  });

  it('does not warn about a row that has just started', () => {
    const root = project();
    commit(root, '2026-12-30T08:00:00', 'docs(roadmap): la 0942 arranca');
    expect(staleWarnings(root)).toEqual([]);
  });

  it('leaves a malformed id to the validator', () => {
    const root = project();
    writeFileSync(join(root, 'ROADMAP.md'), roadmapOf('🔄', 'Ana', '**0942**'));
    expect(staleWarnings(root)).toEqual([]);
  });

  it('only looks at rows in progress, with a repository and a commit that names them', () => {
    const quiet = ['⏳', '✅', '🧪 validación diferida a la 1.5.0', '⏸️ aparcada: sin fecha'].map((state) => project({ state }));
    const unnamed = project({ repo: false });
    gitAt(unnamed, THURSDAY, 'init', '-q');
    commit(unnamed, THURSDAY, 'feat: base');
    expect([...quiet, project({ repo: false }), unnamed].map((root) => staleWarnings(root))).toEqual([[], [], [], [], [], []]);
  });
});
