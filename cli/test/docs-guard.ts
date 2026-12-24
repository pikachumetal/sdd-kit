import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docsTests } from './docs-tests.ts';

// Lo que puede romper un commit de documentación: el pre-commit solo corre ante él los tests de docs-tests.ts.
const testsDir = import.meta.dirname;
const repoRoot = resolve(testsDir, '..', '..');
const SYNC_READS = ['readFileSync', 'readdirSync', 'opendirSync', 'openSync', 'createReadStream', 'existsSync', 'statSync', 'lstatSync', 'accessSync', 'copyFileSync', 'cpSync'];
const ASYNC_READS = ['readFile', 'readdir', 'opendir', 'open', 'stat', 'lstat', 'access', 'copyFile', 'cp'];

// En globalThis: cada fichero de test recarga este módulo, pero node:fs es el mismo en todo el proceso.
const state = ((globalThis as { docsGuard?: { reads: Set<string>; installed: boolean } }).docsGuard ??= { reads: new Set(), installed: false });

const inRepo = (path: string): string => relative(repoRoot, path).split(sep).join('/');

function record(target: unknown): void {
  if (typeof target !== 'string' && !(target instanceof URL) && !Buffer.isBuffer(target)) return;
  const path = inRepo(resolve(target instanceof URL ? fileURLToPath(target) : String(target)));
  if (path === '.docs' || path.startsWith('.docs/') || /^[^/]+\.md$/.test(path)) state.reads.add(path);
}

function watch(module: object, names: string[]): void {
  const functions = module as Record<string, (...args: unknown[]) => unknown>;
  for (const name of names) {
    const original = functions[name]!;
    functions[name] = Object.assign(function (this: unknown, ...args: unknown[]) {
      record(args[0]);
      return original.apply(this, args);
    }, original);
  }
}

export function installDocsGuard(): void {
  if (state.installed) return;
  watch(fs, [...SYNC_READS, ...ASYNC_READS]);
  watch(fsPromises, ASYNC_READS);
  syncBuiltinESMExports();
  state.installed = true;
}

export function takeDocsReads(): string[] {
  const reads = [...state.reads];
  state.reads.clear();
  return reads;
}

export function unlistedError(testFile: string, reads: string[]): string | undefined {
  const test = relative(testsDir, testFile).split(sep).join('/');
  if (reads.length === 0 || docsTests.includes(test)) return undefined;
  return `\`${test}\` lee \`${reads[0]}\`, que es documentación, y no está en \`cli/test/docs-tests.ts\`: añádelo`;
}

export function assertListed(testFile: string): void {
  const error = unlistedError(testFile, takeDocsReads());
  if (error) throw new Error(error);
}
