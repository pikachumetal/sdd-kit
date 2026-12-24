import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { withoutMoonTask } from '../../src/merge/affected.ts';
import { cleanGitEnv, kitRoot, run } from './process.ts';

describe('hooks de git en Node', () => {
  // Git for Windows lanza el hook con su sh, que resuelve la primera línea: si no supiera, el commit pasaría sin el hook.
  it('git lanza un hook cuya primera línea es #!/usr/bin/env node', () => {
    const repo = mkdtempSync(join(tmpdir(), 'node-hook-'));
    try {
      run('git', ['init', '-q', repo]);
      mkdirSync(join(repo, '.githooks'));
      writeFileSync(join(repo, '.githooks', 'pre-commit'), "#!/usr/bin/env node\nconsole.error('hook de node'); process.exit(1);\n", { mode: 0o755 });
      run('git', ['-C', repo, 'config', 'core.hooksPath', '.githooks']);
      const commit = run('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'x']);
      expect(commit.output).toContain('hook de node');
      expect(commit.code).not.toBe(0);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});

// El gate imita al test del incidente: crea un repo y commitea en él sin limpiar el entorno.
const GATE_WITH_GIT_INIT = (child: string): string => `
const { execFileSync } = require('node:child_process');
const child = ${JSON.stringify(child)};
const git = (...args) => execFileSync('git', ['-C', child, '-c', 'user.name=g', '-c', 'user.email=g@g', ...args], { stdio: 'ignore' });
execFileSync('git', ['init', '-q', child], { stdio: 'ignore' });
git('checkout', '-q', '-b', 'feature/1');
git('commit', '-q', '--allow-empty', '-m', 'ajeno');
`;

describe('.githooks/pre-commit y el entorno de git', () => {
  const shell = 'taskOptions:\n  shell: false\n';
  const moonTask = (task: string, args: string) => `  ${task}:\n    command: node\n    args: [${args}]\n    options:\n      cache: false\n`;
  const tmp = mkdtempSync(join(tmpdir(), 'pre-commit-env-'));
  const hookEnv = withoutMoonTask(cleanGitEnv);
  const gitIn = (dir: string, ...args: string[]) => run('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { env: hookEnv });

  afterAll(() => rmSync(tmp, { recursive: true, force: true }));

  // Un worktree enlazado, como el del incidente: ahí git exporta a sus hooks el GIT_DIR absoluto.
  function newWorktree(name: string, gate: string, criticalPath = ''): { common: string; worktree: string } {
    const common = join(tmp, name);
    const worktree = join(tmp, `${name}-wt`);
    mkdirSync(join(common, '.moon'), { recursive: true });
    mkdirSync(join(common, '.githooks'));
    mkdirSync(join(common, 'cli'));
    copyFileSync(join(kitRoot, '.githooks', 'pre-commit'), join(common, '.githooks', 'pre-commit'));
    copyFileSync(join(kitRoot, '.githooks', 'pre-merge-commit'), join(common, '.githooks', 'pre-merge-commit'));
    writeFileSync(join(common, '.gitignore'), '.moon/cache\n');
    writeFileSync(join(common, '.moon', 'workspace.yml'), 'projects:\n  cli: cli\n  kit: .\nvcs:\n  client: git\n  defaultBranch: main\n');
    const kitTasks = ['roadmap', 'own', 'skill-size', 'copies'].map((task) => moonTask(task, `cli/mark.cjs, ${task}`)).join('');
    writeFileSync(join(common, 'critical-path.cjs'), criticalPath);
    writeFileSync(join(common, 'moon.yml'), `${shell}tasks:\n${kitTasks}${moonTask('critical-path', 'critical-path.cjs')}`);
    writeFileSync(join(common, 'cli', 'gate.cjs'), gate);
    writeFileSync(join(common, 'cli', 'mark.cjs'), "console.log('corre:' + process.argv[2]);\n");
    writeFileSync(join(common, 'cli', 'x.ts'), 'export const x = 1;\n');
    mkdirSync(join(common, 'build'));
    writeFileSync(join(common, 'build', 'dist.ts'), "console.log('corre:dist');\n");
    const cliTasks = moonTask('typecheck', 'mark.cjs, typecheck') + moonTask('test', 'gate.cjs') + moonTask('test-docs', 'mark.cjs, test-docs');
    writeFileSync(join(common, 'cli', 'moon.yml'), `${shell}tasks:\n${cliTasks}`);
    run('git', ['init', '-q', '-b', 'main', common], { env: hookEnv });
    gitIn(common, 'add', '.');
    gitIn(common, 'commit', '-q', '-m', 'base');
    gitIn(common, 'config', 'core.hooksPath', '.githooks');
    gitIn(common, 'worktree', 'add', '-q', '-b', 'work', worktree);
    return { common, worktree };
  }

  it('un gate cuyo hijo hace git init sin limpiar el entorno no toca el repo común', () => {
    const child = join(tmp, 'child');
    const { common, worktree } = newWorktree('dirty-gate', GATE_WITH_GIT_INIT(child));
    const before = gitIn(common, 'rev-parse', 'main', 'work').output;

    const commit = gitIn(worktree, 'commit', '--allow-empty', '-m', 'propio');

    expect(gitIn(common, 'config', 'core.bare').output).toBe('false');
    expect(gitIn(common, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').output.split(/\r?\n/)).toEqual(['main', 'work']);
    expect(gitIn(common, 'log', '--format=%s', `${before.split(/\r?\n/)[1]}..work`).output).toBe('propio');
    expect(gitIn(common, 'rev-parse', 'main').output).toBe(before.split(/\r?\n/)[0]);
    expect(commit.code, commit.output).toBe(0);
    expect(gitIn(child, 'log', '--format=%s', 'feature/1').output).toBe('ajeno');
  });

  it('un gate en rojo sigue bloqueando el commit', () => {
    const { worktree } = newWorktree('red-gate', 'process.exit(1);\n');

    const commit = gitIn(worktree, 'commit', '--allow-empty', '-m', 'propio');

    expect(commit.code).not.toBe(0);
    expect(gitIn(worktree, 'log', '-1', '--format=%s').output).toBe('base');
  });

  it('un commit de cierre con tests fuera del camino crítico se bloquea y nombra el paso del cierre', () => {
    const outside = "console.log('fuera: ids/claim-start.slow.test.ts › marca la fila'); process.exit(1);\n";
    const { worktree } = newWorktree('closing-commit', '', outside);
    mkdirSync(join(worktree, '.docs', 'sdd', 'changes', 'patch-1'), { recursive: true });
    writeFileSync(join(worktree, '.docs', 'sdd', 'changes', 'patch-1', 'timing.json'), '{}\n');
    gitIn(worktree, 'add', '.docs');

    const commit = gitIn(worktree, 'commit', '-m', 'cierre');

    expect(commit.code).not.toBe(0);
    expect(commit.output).toContain('fuera: ids/claim-start.slow.test.ts › marca la fila');
    expect(commit.output).toContain('«With «Camino crítico»» de skills/sdd-archive/references/closing-suite.md');
    expect(gitIn(worktree, 'log', '-1', '--format=%s').output).toBe('base');
  });

  // pre-merge-commit corre antes de que git escriba MERGE_HEAD: el pre-commit no puede saber por él que es un merge.
  it('un merge sin conflictos que trae el cierre de otra rama no corre el camino crítico', () => {
    const outside = "console.log('fuera: ids/claim-start.slow.test.ts › marca la fila'); process.exit(1);\n";
    const { common, worktree } = newWorktree('merge-closing', '', outside);
    mkdirSync(join(common, '.docs', 'sdd', 'changes', 'patch-2'), { recursive: true });
    writeFileSync(join(common, '.docs', 'sdd', 'changes', 'patch-2', 'timing.json'), '{}\n');
    gitIn(common, 'add', '.docs');
    gitIn(common, 'commit', '-q', '--no-verify', '-m', 'cierre ajeno');

    const merge = gitIn(worktree, 'merge', '--no-ff', '-m', 'merge: main en work', 'main');

    expect(merge.code, merge.output).toBe(0);
    expect(gitIn(worktree, 'log', '-1', '--format=%s').output).toBe('merge: main en work');
  });

  const SUITE = "console.log('corre:suite');\n";
  const put = (dir: string, path: string, text = 'x\n'): void => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
    gitIn(dir, 'add', path);
  };
  const expectDocsChecks = (output: string): void => {
    ['test-docs', 'roadmap', 'own', 'skill-size'].forEach((task) => expect(output).toContain(`corre:${task}`));
    expect(output).not.toContain('corre:dist');
    expect(output).not.toContain('corre:typecheck');
    expect(output).not.toContain('corre:suite');
  };
  const expectCodeChecks = (output: string): void => {
    expect(output).toContain('corre:dist');
    expect(output).toContain('corre:typecheck');
    expect(output).toContain('corre:suite');
    expect(output).not.toContain('corre:test-docs');
  };

  it.each([
    ['docs', ['.docs/sdd/field-reports/x.md', 'ROADMAP.md']],
    ['non-ascii', ['.docs/sdd/field-reports/año.md']],
    ['docs-code', ['.docs/mold/x.ts']],
  ])('un commit que solo toca documentación (%s) corre los tests de documentación', (name, paths) => {
    const { worktree } = newWorktree(name, SUITE);
    paths.forEach((path) => put(worktree, path));

    const commit = gitIn(worktree, 'commit', '-m', 'docs');

    expect(commit.code, commit.output).toBe(0);
    expectDocsChecks(commit.output);
  });

  it.each([
    ['mixed', (dir: string) => ['ROADMAP.md', 'cli/src/x.ts'].forEach((path) => put(dir, path))],
    ['nested-md', (dir: string) => put(dir, 'skills/a/SKILL.md')],
    ['rename', (dir: string) => { mkdirSync(join(dir, '.docs')); gitIn(dir, 'mv', 'cli/x.ts', '.docs/x.ts'); }],
    ['empty', () => {}],
  ])('un commit que toca algo más que documentación (%s) corre la suite entera', (name, stage) => {
    const { worktree } = newWorktree(name, SUITE);
    stage(worktree);

    const commit = gitIn(worktree, 'commit', '--allow-empty', '-m', 'codigo');

    expect(commit.code, commit.output).toBe(0);
    expectCodeChecks(commit.output);
  });

  it('un commit con dist/ sin reconstruir se para antes de la suite, y con dist/ al día pasa', () => {
    const { worktree } = newWorktree('stale-dist', SUITE);
    ['build/dist.ts', 'build/errors.ts', 'cli/src/git/git.ts'].forEach((path) => put(worktree, path, readFileSync(join(kitRoot, path), 'utf8')));
    put(worktree, 'skills/a/SKILL.md');

    const stale = gitIn(worktree, 'commit', '-m', 'sin dist');

    expect(stale.code).not.toBe(0);
    expect(stale.output).toContain('ejecuta moon run kit:build');
    expect(stale.output).toContain('dist/skills/a/SKILL.md');
    expect(stale.output).not.toContain('corre:');

    run(process.execPath, ['build/dist.ts'], { cwd: worktree });
    gitIn(worktree, 'add', 'dist');
    const fresh = gitIn(worktree, 'commit', '-m', 'con dist');

    expect(fresh.code, fresh.output).toBe(0);
    expect(fresh.output).toContain('corre:suite');
  });

  it('un commit de cierre de documentación corre además el camino crítico', () => {
    const { worktree } = newWorktree('closing-docs', SUITE, "console.log('corre:critico');\n");
    put(worktree, '.docs/sdd/changes/patch-1/timing.json', '{}\n');

    const commit = gitIn(worktree, 'commit', '-m', 'cierre');

    expect(commit.code, commit.output).toBe(0);
    expectDocsChecks(commit.output);
    expect(commit.output).toContain('corre:critico');
  });

  it('un merge sin conflictos que solo trae documentación corre la suite entera', () => {
    const { common, worktree } = newWorktree('docs-merge', SUITE);
    put(common, '.docs/otra.md');
    gitIn(common, 'commit', '-q', '--no-verify', '-m', 'docs ajenos');

    const merge = gitIn(worktree, 'merge', '--no-ff', '-m', 'merge', 'main');

    expect(merge.code, merge.output).toBe(0);
    expectCodeChecks(merge.output);
  });

  it('un merge con conflicto que solo trae documentación corre la suite entera', () => {
    const { common, worktree } = newWorktree('docs-conflict', SUITE);
    put(common, '.docs/otra.md', 'base\n');
    gitIn(common, 'commit', '-q', '--no-verify', '-m', 'docs ajenos');
    put(worktree, '.docs/otra.md', 'propio\n');
    gitIn(worktree, 'commit', '-q', '--no-verify', '-m', 'docs propios');
    gitIn(worktree, 'merge', '--no-ff', '-m', 'merge', 'main');
    put(worktree, '.docs/otra.md', 'resuelto\n');

    const commit = gitIn(worktree, 'commit', '-m', 'merge resuelto');

    expect(commit.code, commit.output).toBe(0);
    expectCodeChecks(commit.output);
  });
});

describe('.githooks/pre-merge-commit', () => {
  const mergeHook = join(kitRoot, '.githooks', 'pre-merge-commit');

  it('existe, porque git no ejecuta pre-commit en un merge sin conflictos', () => {
    expect(existsSync(mergeHook)).toBe(true);
  });

  it('es ejecutable en git', (context) => {
    if (run('git', ['-C', kitRoot, 'rev-parse', '--git-dir']).code !== 0) context.skip('la raíz del kit no es un repositorio git');
    expect(run('git', ['-C', kitRoot, 'ls-files', '-s', '.githooks/pre-merge-commit']).output).toMatch(/^100755 /);
  });
});
