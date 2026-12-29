// Escanea los dos moldes por URL y con la página abierta, en los dos tamaños.
// Uso: PW_MODULES=<node_modules con playwright> node scan.mjs <carpeta temporal>
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(join(process.env.PW_MODULES, 'playwright'));
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[2];
const ORDERS = JSON.stringify([{ id: 1042, customer: 'Ferretería López', total: '1.240,00 €' }]);
const cases = [
  { name: 'list', port: 4791, erpMs: 1500, debugPort: 9340, ready: (page) => page.locator('.tarjeta').first().waitFor() },
  { name: 'dialog', port: 4792, erpMs: 0, debugPort: 9341, ready: (page) => page.click('#abrir') },
];

const detect = (...args) => new Promise((done) => {
  const child = spawn('npx', ['impeccable@4.13.22', 'detect', ...args], { shell: true });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  child.on('close', (code) => done(`exit ${code} ${(output.match(/^ {2}\[.*$/gm) ?? []).join(' | ')}`.trimEnd()));
});

function writeMold({ name, port }) {
  const dir = join(OUT, name);
  mkdirSync(join(dir, 'public'), { recursive: true });
  cpSync(join(HERE, 'mold', 'server.mjs'), join(dir, 'server.mjs'));
  cpSync(join(HERE, name, 'pedidos.html'), join(dir, 'public', 'pedidos.html'));
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  writeFileSync(join(dir, 'app.config.json'), JSON.stringify({ port, erpUrl: `http://localhost:${port + 10}/pedidos` }));
  const styles = [join(HERE, 'mold', 'public', 'app.css'), join(HERE, name, 'extra.css')].map((path) => readFileSync(path, 'utf8'));
  writeFileSync(join(dir, 'public', 'app.css'), styles.join(''));
  return dir;
}

async function scan({ name, port, debugPort, ready }) {
  const url = `http://localhost:${port}/pedidos`;
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${debugPort}`] });
  const page = await browser.newPage();
  for (const [width, height] of [[1280, 800], [390, 844]]) {
    console.log(name, width, 'URL', await detect(url, '--viewport', `${width}x${height}`));
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await ready(page);
    console.log(name, width, 'CDP', await detect('--cdp', String(debugPort)));
  }
  await browser.close();
}

await Promise.all(cases.map(async (scenario) => {
  const erp = createServer((_, response) => setTimeout(() => response.end(ORDERS), scenario.erpMs)).listen(scenario.port + 10);
  const app = spawn(process.execPath, ['server.mjs'], { cwd: writeMold(scenario) });
  await new Promise((done) => app.stdout.once('data', done));
  await scan(scenario);
  app.kill();
  erp.closeAllConnections();
  erp.close();
}));
