import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const usage = 'uso: node detector.mjs <carpeta con impeccable 4.13.15> <carpeta con impeccable 4.13.22> <ejecutable de Chrome>';
const repetitions = 3;
const delays = [200, 1500];
const here = dirname(fileURLToPath(import.meta.url));
const card = `<h1>Salas</h1>
<div style="border:1px solid #333;width:300px;background:#fff">
<button class="go" style="color:#bbb;background:#fff;padding:0;border:0;font-size:14px">Guardar la reserva</button>
<p style="margin:0;color:#bbb">Texto pegado al borde de la tarjeta</p>
</div>`;

const page = (body) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Salas</title></head><body>${body}</body></html>`;
const latePage = (delay) => page(`<div id="app"></div><script type="module">
const response = await fetch('/data?ms=${delay}');
document.getElementById('app').innerHTML = await response.text();
</script>`);

function startServer() {
  const server = createServer((request, response) => {
    const { pathname, searchParams } = new URL(request.url, 'http://localhost');
    const delay = Number(searchParams.get('ms') ?? 0);
    const bodies = { '/ready': page(card), '/late': latePage(delay), '/data': card };
    const send = () => {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(bodies[pathname] ?? '');
    };
    setTimeout(send, pathname === '/data' ? delay : 0);
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

function detect(folder, args) {
  return new Promise((done) => {
    const child = spawn('npx', ['impeccable', 'detect', ...args], { cwd: folder, shell: true });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.on('close', (code) => done({ code, findings: (output.match(/^ {2}\[/gm) ?? []).length }));
  });
}

async function repeat(label, folder, args) {
  const runs = [];
  for (let index = 0; index < repetitions; index += 1) runs.push(await detect(folder, args));
  return `${label} | ${runs.map((run) => `${run.code}/${run.findings}`).join(' ')}`;
}

function measureVersion(label, folder, origin) {
  const targets = ['/ready', ...delays.map((delay) => `/late?ms=${delay}`)];
  return targets.reduce(async (previous, target) => [
    ...await previous,
    await repeat(`${label} | ${target}`, folder, [`"${origin}${target}"`]),
  ], Promise.resolve([]));
}

async function devToolsPort(chrome) {
  return new Promise((done, fail) => {
    chrome.stderr.on('data', (chunk) => {
      const match = String(chunk).match(/ws:\/\/127\.0\.0\.1:(\d+)/);
      if (match) done(match[1]);
    });
    chrome.on('exit', () => fail(new Error('Chrome no arrancó')));
  });
}

async function measureAttached(folder, chromePath, origin) {
  const profile = mkdtempSync(join(folder, 'profile-'));
  const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', `--user-data-dir=${profile}`, `${origin}/late?ms=1500`]);
  try {
    const port = await devToolsPort(chrome);
    await new Promise((done) => setTimeout(done, 5000));
    return await repeat('4.13.22 --cdp | /late?ms=1500 ya pintada', folder, ['--cdp', port]);
  } finally {
    chrome.removeAllListeners('exit');
    chrome.kill();
  }
}

async function main(oldFolder, newFolder, chromePath) {
  const server = await startServer();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const [older, newer, attached] = await Promise.all([
    measureVersion('4.13.15', oldFolder, origin),
    measureVersion('4.13.22', newFolder, origin),
    measureAttached(newFolder, chromePath, origin),
  ]);
  server.close();
  const report = ['versión | página | código/hallazgos por repetición', ...older, ...newer, attached].join('\n');
  writeFileSync(join(here, 'out', 'detector.txt'), `${report}\n`);
  console.log(report);
}

const folders = process.argv.slice(2);
if (folders.length !== 3) {
  console.error(usage);
  process.exitCode = 2;
} else {
  await main(resolve(folders[0]), resolve(folders[1]), folders[2]);
}
