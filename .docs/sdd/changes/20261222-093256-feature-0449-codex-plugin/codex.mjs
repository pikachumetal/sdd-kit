import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

const HOST_VARIABLE = /^(CLAUDE|ORCA|ANTHROPIC|OPENAI|CODEX|SDD|MCP|PATH$|HOME$|USERPROFILE$)/i;

function codexEnv(scratch, variant) {
  const [temp, user] = ['tmp', 'user'].map((name) => join(scratch, name));
  for (const folder of [temp, user]) mkdirSync(folder, { recursive: true });
  const shellPaths = process.env.PATH.split(delimiter).filter((path) => !/WindowsApps/i.test(path));
  const inherited = Object.entries(process.env).filter(([name]) => !HOST_VARIABLE.test(name));
  return {
    ...Object.fromEntries(inherited),
    PATH: [dirname(process.execPath), ...shellPaths].join(delimiter),
    TEMP: temp,
    TMP: temp,
    TMPDIR: temp,
    HOME: user,
    USERPROFILE: user,
    CODEX_HOME: join(scratch, 'homes', variant),
  };
}

export function codex({ scratch, variant, cwd }, args) {
  const entry = join(scratch, 'codex-cli', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
  const child = spawn(process.execPath, [entry, ...args], { cwd, env: codexEnv(scratch, variant), stdio: ['ignore', 'pipe', 'pipe'] });
  const output = { stdout: '', stderr: '' };
  child.stdout.setEncoding('utf8').on('data', (data) => { output.stdout += data; });
  child.stderr.setEncoding('utf8').on('data', (data) => { output.stderr += data; });
  return new Promise((done) => child.on('close', (code) => done({ code, ...output })));
}

export function redact(text, scratch) {
  const anyPath = (path) => new RegExp(path.split(/[\\/]+/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\\\/]+'), 'gi');
  return text
    .replace(anyPath(scratch), '<scratch>')
    .replace(anyPath(homedir()), '~')
    .replace(/gAAAA[\w=-]+/g, '<cifrado>')
    .replace(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, '<correo>');
}
