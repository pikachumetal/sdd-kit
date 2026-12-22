import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codex, redact } from './codex.mjs';
import { createProject } from './project.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const [label, variant, scratchArgument, kitVersion, ...extra] = process.argv.slice(2);
if (!scratchArgument) {
  console.error('uso: capture.mjs <etiqueta> <variante> <scratchpad> [versión del marcador] [opciones de codex exec]');
  process.exit(1);
}

const scratch = resolve(scratchArgument);
const requests = [];

function listen() {
  const server = createServer((request, response) => {
    let body = '';
    request.setEncoding('utf8').on('data', (data) => { body += data; });
    request.on('end', () => {
      if (request.method === 'POST') requests.push(body);
      response.writeHead(400, { 'content-type': 'application/json' }).end('{"error":{"message":"captura"}}');
    });
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

function providerOptions(port) {
  const settings = {
    model_provider: '"capture"',
    'model_providers.capture.name': '"capture"',
    'model_providers.capture.base_url': `"http://127.0.0.1:${port}/v1"`,
    'model_providers.capture.wire_api': '"responses"',
    'model_providers.capture.request_max_retries': '0',
    'model_providers.capture.stream_max_retries': '0',
  };
  return Object.entries(settings).flatMap(([key, value]) => ['-c', `${key}=${value}`]);
}

function sentTexts(body) {
  const { model, input } = JSON.parse(body);
  const texts = input.flatMap((item) => item.content ?? []).map((part) => part.text ?? '');
  return { model, texts: texts.filter((text) => /<skills_instructions>|using-sdd|Código inicial/.test(text)) };
}

const hookLog = join(scratch, 'tmp', 'hook-log');
rmSync(hookLog, { recursive: true, force: true });
const { stdout: version } = await codex({ scratch, variant, cwd: scratch }, ['--version']);
const cwd = createProject(scratch, `capture-${label}`, kitVersion);
const server = await listen();
const args = ['exec', '--json', '-m', 'gpt-6.2-sol', ...extra, ...providerOptions(server.address().port), 'hola'];
const { code, stdout, stderr } = await codex({ scratch, variant, cwd }, args);
server.close();
const { model, texts } = requests.length ? sentTexts(requests[0]) : { model: '—', texts: [] };
const hookRecords = existsSync(hookLog) ? readdirSync(hookLog).map((file) => readFileSync(join(hookLog, file), 'utf8')) : ['sin registro'];
const header = `${version.trim()}\n$ codex ${args.join(' ')}\n[código ${code}] peticiones: ${requests.length}; modelo: ${model}\n`;
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', `capture-${label}.txt`), redact([header, stdout, stderr, `registro del hook:\n${hookRecords.join('')}`, ...texts].join('\n-----\n'), scratch));
console.log(`${label}: ${requests.length} peticiones, ${texts.length} textos con el kit`);
