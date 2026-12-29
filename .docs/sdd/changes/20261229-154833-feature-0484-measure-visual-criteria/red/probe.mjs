// Mide un elemento tardío (1,5 s) y uno dentro de un diálogo, por URL, con la página abierta y con su HTML guardado.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const css = `body{font:16px sans-serif;margin:40px;background:#fff}
.b{display:flex;align-items:center;justify-content:center;width:160px;height:48px;border:0;padding:0;background:#e5e7eb;color:#8a8f98;font-size:16px}
.b i{display:block;width:40px;height:20px;background:#1d4ed8;position:relative}
dialog{padding:32px;border:1px solid #333;width:320px}`;
const box = (dx) => `<button class="b"><i style="left:${dx}px"></i></button><p class="t" style="color:#8a8f98">Texto</p>`;
const html = (kind, dx) => `<!doctype html><html lang="es"><title>P</title><style>${css}</style><h1>Pedidos</h1>${kind === 'dialog'
  ? `<button id="o" onclick="d.showModal()">Abrir</button><dialog id="d"><h2>Resumen</h2>${box(dx)}</dialog>`
  : `<main id="m"></main><script>setTimeout(()=>{m.innerHTML=${JSON.stringify(box(dx)).replaceAll('</', '<\\/')}},${kind === 'late' ? 1500 : 0})</script>`}</html>`;

const freePort = () => new Promise((done) => {
  const server = createServer().listen(0, () => { const { port } = server.address(); server.close(() => done(port)); });
});
const run = (name, args) => new Promise((done) => {
  const start = Date.now();
  const child = spawn('npx', ['impeccable', ...args], { shell: true });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  child.on('close', (code) => done(`### ${name} :: ${args.join(' ')}\nexit ${code} · ${Date.now() - start} ms\n${output.replace(/^npm notice.*\r?\n/gm, '').slice(0, 1800)}\n`));
});

const server = createServer((request, response) => {
  const [, kind, dx] = request.url.split('/');
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html(kind, dx));
}).listen(0);
await new Promise((done) => server.once('listening', done));
const base = `http://localhost:${server.address().port}`;

async function openCase(kind) {
  const port = await freePort();
  const url = `${base}/${kind}/3`;
  const browser = await chromium.launch({ executablePath: process.env.PW_EXE, args: [`--remote-debugging-port=${port}`] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(url);
  if (kind === 'dialog') await page.click('#o');
  await page.locator('.b').waitFor();
  const out = [
    await run(kind, ['detect', '--element', '.t', '--cdp', String(port)]),
    await run(kind, ['detect', '--element', '.b', '--cdp', String(port)]),
    await run(kind, ['measure', 'align', '--cdp', String(port), '--selector', '.b']),
  ];
  writeFileSync(`${kind}.html`, await page.content());
  await browser.close();
  out.push(await run(`${kind} por URL`, ['measure', 'align', url, '--selector', '.b', '--viewport', '1280x800']));
  out.push(await run(`${kind} guardado`, ['measure', 'align', `${kind}.html`, '--selector', '.b', '--viewport', '1280x800']));
  return out.join('\n');
}
const offsets = async () => {
  const out = [];
  for (const dx of [0, 1, 3, 6, 12]) out.push(await run(`pintada, ${dx} px`, ['measure', 'align', `${base}/now/${dx}`, '--selector', '.b', '--json']));
  return out.join('\n');
};

const results = (await Promise.all([openCase('late'), openCase('dialog'), offsets()])).join('\n');
server.closeAllConnections();
server.close();
writeFileSync('probe.txt', results);
console.log(results);
