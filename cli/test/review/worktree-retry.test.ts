import { describe, it, expect } from 'vitest';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { commitAll, emptyRepo, git, sdd, write } from '../tasks/harness.ts';

const SPEC = '.docs/sdd/changes/20261210-000000-feature-0010-measure/spec.md';
const JUST_WRITTEN = 'error: unable to stat just-written file src/app.js: No such file or directory';

// El filtro smudge corre dentro del checkout de `git worktree add`: si falla, git sale con error y retira la carpeta.
function repoWithFailingCheckout(message: string, failures: number) {
  const repo = emptyRepo();
  write(join(repo, '.gitattributes'), 'src/app.js filter=flaky\n');
  write(join(repo, '.docs/sdd/steering/constitution.md'), '# Constitution\n\n## Calidad de código\n\nSin duplicación.\n');
  commitAll(repo, 'chore: base');
  git(repo, 'checkout', '-q', '-b', 'feature/0010-measure');
  write(join(repo, SPEC), '---\nmode: full\n---\n\n# Spec\n');
  write(join(repo, 'src/app.js'), 'export const free = 1;\n');
  commitAll(repo, 'feat: libres');
  const log = join(dirname(repo), 'attempts.log').replaceAll('\\', '/');
  const script = join(dirname(repo), 'smudge.sh').replaceAll('\\', '/');
  writeFileSync(log, '');
  writeFileSync(script, `echo x >> '${log}'\nif [ $(wc -l < '${log}') -le ${failures} ]; then echo '${message}' >&2; exit 1; fi\ncat\n`);
  git(repo, 'config', 'filter.flaky.smudge', `sh '${script}'`);
  git(repo, 'config', 'filter.flaky.required', 'true');
  return { repo, attempts: () => readFileSync(log, 'utf8').split('\n').length - 1 };
}

const reviewBrief = (repo: string) => sdd(repo, 'review', 'brief', SPEC, '--base', 'main');

describe('sdd review brief when git worktree add fails', { timeout: 60_000 }, () => {
  it('repeats it after «unable to stat just-written file», says so and leaves the package and the briefs', () => {
    const { repo, attempts } = repoWithFailingCheckout(JUST_WRITTEN, 1);
    const { code, out, err } = reviewBrief(repo);
    expect(err).toBe('');
    expect(code).toBe(0);
    expect(attempts()).toBe(2);
    expect(out).toContain(`aviso: git worktree add falló y se repite (intento 2 de 3): ${JUST_WRITTEN}`);
    const written = [...out.matchAll(/^(?:paquete|encargo \w+): (.+?)(?: · .*)?$/gm)].map(([, path]) => path);
    expect(written).toHaveLength(3);
    expect(written.filter((path) => !existsSync(path))).toEqual([]);
  });

  it('gives up with the error of git at the third attempt', () => {
    const { repo, attempts } = repoWithFailingCheckout(JUST_WRITTEN, 9);
    const { code, err } = reviewBrief(repo);
    expect(code).toBe(1);
    expect(err).toContain(`git worktree add: ${JUST_WRITTEN}`);
    expect(attempts()).toBe(3);
  });

  it('does not repeat it when the folder is left behind', () => {
    const { repo, attempts } = repoWithFailingCheckout('', 0);
    const hook = join(repo, '.git/hooks/post-checkout');
    write(hook, `#!/bin/sh\necho '${JUST_WRITTEN}' >&2\nexit 1\n`);
    chmodSync(hook, 0o755);
    const { code, err } = reviewBrief(repo);
    expect(code).toBe(1);
    expect(err).toContain(`git worktree add: ${JUST_WRITTEN}`);
    expect(attempts()).toBe(1);
  });

  it('does not repeat it after any other error', () => {
    const { repo, attempts } = repoWithFailingCheckout('error: disk full', 1);
    const { code, err } = reviewBrief(repo);
    expect(code).toBe(1);
    expect(err).toContain('disk full');
    expect(attempts()).toBe(1);
  });
});
