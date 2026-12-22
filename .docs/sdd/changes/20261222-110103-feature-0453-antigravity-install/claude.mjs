// Comprueba que Claude Code arranca un solo SessionStart con dist/, que ahora lleva también el hook de agy.
// Uso: node claude.mjs <dist>   (una sesión en Haiku, ~0,03 $)
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2]);
const project = mkdtempSync(join(tmpdir(), 'sdd-claude-'));
mkdirSync(join(project, '.docs', 'sdd'), { recursive: true });
writeFileSync(join(project, '.docs', 'sdd', 'sdd-kit.json'), '{"version": "99.0.0"}');

try {
  const validation = spawnSync('claude', ['plugin', 'validate', '--strict', dist], { encoding: 'utf8' });
  const args = ['-p', 'Responde solo: ok', '--model', 'haiku', '--plugin-dir', dist, '--setting-sources', '', '--output-format', 'stream-json', '--verbose', '--include-hook-events'];
  const { stdout, stderr, status } = spawnSync('claude', args, { cwd: project, encoding: 'utf8', input: '' });
  const events = stdout.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
  const starts = events.filter((event) => event.subtype === 'hook_response' && event.hook_event === 'SessionStart');
  const result = events.find((event) => event.type === 'result');
  const single = starts.length === 1 && starts[0].stdout.includes('claude plugin update') && !starts[0].stdout.includes('injectSteps');
  const ok = validation.status === 0 && status === 0 && single;
  const report = [
    `$ claude plugin validate --strict dist\n${validation.stdout}${validation.stderr}rc=${validation.status}`,
    `$ claude -p … --plugin-dir dist\nrc=${status} ${stderr}`,
    `hook_response de SessionStart: ${starts.length}`,
    ...starts.map((event) => event.stdout.slice(0, 700)),
    `coste: ${result?.total_cost_usd} $`,
    ok ? 'TODO BIEN' : 'MAL',
  ].join('\n').replaceAll(homedir(), '~');
  mkdirSync(join(import.meta.dirname, 'out'), { recursive: true });
  writeFileSync(join(import.meta.dirname, 'out', 'claude.txt'), `${report}\n`);
  console.log(report);
  process.exitCode = ok ? 0 : 1;
} finally {
  rmSync(project, { recursive: true, force: true });
}
