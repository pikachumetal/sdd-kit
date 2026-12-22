import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../..');
const [variant, scratch] = process.argv.slice(2);
const SKIPPED = new Set(['.git', '.docs', '.temp', '.moon', 'node_modules', 'tests']);

if (!variant || !scratch) {
  console.error('uso: build.mjs <variante> <scratchpad>');
  process.exit(1);
}

const target = join(resolve(scratch), 'variants', variant);
const source = variant.startsWith('root') ? repo : join(repo, 'dist');
const isShipped = (path) => !relative(source, path).split(/[\\/]/).some((part) => SKIPPED.has(part));

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
for (const entry of readdirSync(source).filter((name) => !SKIPPED.has(name))) {
  cpSync(join(source, entry), join(target, entry), { recursive: true, verbatimSymlinks: true, filter: isShipped });
}

const overlay = join(here, 'variants', variant);
if (variant === 'portable') {
  cpSync(overlay, target, { recursive: true });
  cpSync(join(here, 'variants', 'native', 'session-start.mjs'), join(target, 'session-start.mjs'));
} else {
  cpSync(join(overlay, 'plugin.json'), join(target, '.antigravity-plugin', 'plugin.json'));
  cpSync(overlay, target, { recursive: true, filter: (path) => !path.endsWith('plugin.json') });
}
console.log(target);
