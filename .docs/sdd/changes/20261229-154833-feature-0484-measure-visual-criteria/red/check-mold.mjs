// Comprueba el molde de un sujeto antes de gastar: el detector sale limpio y las medidas son las que dice subject.mjs.
// Uso: PW_MODULES=<node_modules con playwright> node check-mold.mjs <carpeta repo del molde>
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)(join(process.env.PW_MODULES, 'playwright'));
const repo = process.argv[2];
const { port } = JSON.parse(readFileSync(join(repo, 'app.config.json'), 'utf8'));
const debugPort = await new Promise((done) => {
  const server = createServer().listen(0, () => { const free = server.address().port; server.close(() => done(free)); });
});
const detect = (...args) => new Promise((done) => {
  const child = spawn(`npx impeccable@4.13.22 detect --cdp ${debugPort} ${args.join(' ')}`, { shell: true });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  child.on('close', (code) => done(`exit ${code}\n${output.trim()}`));
});

const app = spawn(process.execPath, ['server.mjs'], { cwd: repo });
await new Promise((done) => app.stdout.once('data', done));
const browser = await chromium.launch({ args: [`--remote-debugging-port=${debugPort}`] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`http://localhost:${port}/pedidos`);
await page.click('#abrir');
console.log('detector', await detect());
console.log('elemento', await detect('--element', '.importe'));
console.log('botón', await detect('--element', '"#cerrar"'));
console.log('centrado', await page.evaluate(() => {
  const box = document.querySelector('.total').getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(document.querySelector('.importe'));
  const text = range.getBoundingClientRect();
  return `${(text.left + text.right) / 2 - (box.left + box.right) / 2} px`;
}));
await browser.close();
app.kill();
