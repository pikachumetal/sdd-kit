// Mide dos cosas de Codex sin red ni gasto: quién expande ${CLAUDE_PLUGIN_ROOT} en la orden de un hook,
// y si `marketplace upgrade` + `plugin add` pasan de una versión a otra. GitHub se sustituye por un repo local con insteadOf.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fake, run, sse } from './lib.mjs';

const [repo, work, entry] = process.argv.slice(2);
const root = resolve(work, 'codex update');
rmSync(root, { recursive: true, force: true });
for (const folder of ['home', 'user', 'tmp', 'p']) mkdirSync(join(root, folder), { recursive: true });
const kit = join(root, 'kit');
const cwd = join(root, 'p');
const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=probe', '-c', 'user.email=probe@example.invalid', ...args], { cwd: dir, stdio: 'ignore' });

function writeKit(version) {
  cpSync(join(repo, '.claude-plugin'), join(kit, '.claude-plugin'), { recursive: true });
  for (const folder of ['dist/.codex-plugin', 'dist/skills/using-sdd']) mkdirSync(join(kit, folder), { recursive: true });
  cpSync(join(repo, 'dist/skills/using-sdd'), join(kit, 'dist/skills/using-sdd'), { recursive: true });
  writeFileSync(join(kit, 'dist/.codex-plugin/plugin.json'), JSON.stringify({ name: 'sdd-kit', version, description: 'x', skills: './skills/', hooks: './codex-hooks.json' }));
  writeFileSync(join(kit, 'dist/log.mjs'), `import { appendFileSync } from 'node:fs'; appendFileSync(process.env.HOOK_LOG, JSON.stringify(process.argv.slice(2)) + String.fromCharCode(10));`);
  const command = `node "\${CLAUDE_PLUGIN_ROOT}/log.mjs" ${version} "\${CLAUDE_PLUGIN_ROOT}" "\${PROBE_VAR}" "%PROBE_VAR%" "$PROBE_VAR"`;
  writeFileSync(join(kit, 'dist/codex-hooks.json'), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: 'command', command, timeout: 30 }] }] } }));
}

writeKit('3.2.1');
git(kit, 'init', '-q', '-b', 'main');
git(kit, 'add', '.');
git(kit, 'commit', '-qm', 'a');
git(cwd, 'init', '-q');
const url = `file:///${kit.replaceAll('\\', '/').replaceAll(' ', '%20').replace(/^\//, '')}`;
writeFileSync(join(root, 'gitconfig'), `[url "${url}"]\n\tinsteadOf = https://github.com/pikachumetal/sdd-kit.git\n\tinsteadOf = https://github.com/pikachumetal/sdd-kit\n[protocol "file"]\n\tallow = always\n[safe]\n\tdirectory = *\n`);

const log = join(root, 'log.jsonl');
const inherited = Object.entries(process.env).filter(([name]) => !/^(CLAUDE|ORCA|ANTHROPIC|OPENAI|CODEX|SDD|MCP|PATH$|HOME$|USERPROFILE$)/i.test(name));
const env = {
  ...Object.fromEntries(inherited),
  PATH: [dirname(process.execPath), ...process.env.PATH.split(delimiter).filter((path) => !/WindowsApps/i.test(path))].join(delimiter),
  TEMP: join(root, 'tmp'), TMP: join(root, 'tmp'), TMPDIR: join(root, 'tmp'),
  HOME: join(root, 'user'), USERPROFILE: join(root, 'user'),
  CODEX_HOME: join(root, 'home'), GIT_CONFIG_GLOBAL: join(root, 'gitconfig'), HOOK_LOG: log, PROBE_VAR: 'expandida',
};
const codex = async (...args) => {
  const { code, text } = await run(process.execPath, [entry, ...args], { cwd, env, seconds: 30 });
  console.log(`$ codex ${args.slice(0, 5).join(' ')} -> ${code}\n${text.split('\n').filter((line) => !line.startsWith('WARNING')).join('\n').slice(0, 500)}`);
};
const cached = () => {
  const dir = join(root, 'home/plugins/cache/sdd-kit/sdd-kit');
  return existsSync(dir) ? readdirSync(dir).join(',') : '—';
};

async function session() {
  const server = await fake((request, response) => {
    if (request.method !== 'POST') return response.writeHead(404).end();
    sse(response, [
      { type: 'response.created', response: { id: 'r' } },
      { type: 'response.output_item.done', output_index: 0, item: { type: 'message', id: 'm', role: 'assistant', content: [{ type: 'output_text', text: 'fin' }] } },
      { type: 'response.completed', response: { id: 'r', usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } } },
    ]);
  });
  const settings = { model_provider: '"cap"', 'model_providers.cap.name': '"cap"', 'model_providers.cap.base_url': `"http://127.0.0.1:${server.port}/v1"`, 'model_providers.cap.wire_api': '"responses"' };
  await run(process.execPath, [entry, 'exec', '-m', 'gpt-6.2-sol', '--dangerously-bypass-hook-trust', ...Object.entries(settings).flatMap(([key, value]) => ['-c', `${key}=${value}`]), 'hola'], { cwd, env, seconds: 30 });
  server.close();
}

await codex('plugin', 'marketplace', 'add', 'pikachumetal/sdd-kit');
await codex('plugin', 'add', 'sdd-kit@sdd-kit');
await session();
console.log(`caché: ${cached()}`);
writeKit('3.3.0');
git(kit, 'commit', '-qam', 'b');
await codex('plugin', 'marketplace', 'upgrade', 'sdd-kit');
console.log(`caché tras upgrade: ${cached()}`);
await codex('plugin', 'add', 'sdd-kit@sdd-kit');
console.log(`caché tras add: ${cached()}`);
await session();
console.log(existsSync(log) ? readFileSync(log, 'utf8') : 'sin registro');
