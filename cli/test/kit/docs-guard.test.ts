import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { access, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { assertListed, takeDocsReads, unlistedError } from '../docs-guard.ts';
import { docsTests } from '../docs-tests.ts';
import { repoRoot } from './kit-files.ts';

const inRepo = (path: string): string => join(repoRoot, path);
const attempt = (read: () => unknown): void => {
  try {
    read();
  } catch {
    // La lectura cuenta aunque falle: los nombres no existen para que el test no dependa de ningún documento.
  }
};

describe('vigilancia de lecturas de documentación', () => {
  beforeEach(() => {
    takeDocsReads();
  });

  it.each([
    ['readFileSync', 'no-existe.md', () => readFileSync(inRepo('no-existe.md'))],
    ['readdirSync', '.docs', () => readdirSync(inRepo('.docs'))],
    ['existsSync', 'no-existe.md', () => existsSync(inRepo('no-existe.md'))],
    ['statSync', '.docs/no-existe', () => statSync(inRepo('.docs/no-existe'), { throwIfNoEntry: false })],
  ])('anota %s por import con nombre', (_name, expected, read) => {
    attempt(read);

    expect(takeDocsReads()).toEqual([expected]);
  });

  it.each([
    ['readFile', () => readFile(inRepo('no-existe.md'))],
    ['access', () => access(inRepo('no-existe.md'))],
  ])('anota %s asíncrono', async (_name, read) => {
    await read().catch(() => {});

    expect(takeDocsReads()).toEqual(['no-existe.md']);
  });

  it('no anota listar la raíz, ni código, ni el .docs/ de un temporal', () => {
    const toy = mkdtempSync(join(tmpdir(), 'docs-guard-'));

    readdirSync(repoRoot);
    existsSync(inRepo('cli/no-existe.md'));
    existsSync(join(toy, '.docs/sdd'));
    existsSync(join(toy, 'PRODUCT.md'));
    rmSync(toy, { recursive: true, force: true });

    expect(takeDocsReads()).toEqual([]);
  });

  it('un test fuera de la lista que lee documentación da el error que dice qué añadir', () => {
    const testFile = resolve(import.meta.dirname, 'nuevo.test.ts');

    expect(unlistedError(testFile, ['PRODUCT.md'])).toBe('`kit/nuevo.test.ts` lee `PRODUCT.md`, que es documentación, y no está en `cli/test/docs-tests.ts`: añádelo');
  });

  it('no hay error si el test está en la lista o no lee documentación', () => {
    const listed = resolve(import.meta.dirname, '..', docsTests[0]!);

    expect(unlistedError(listed, ['PRODUCT.md'])).toBeUndefined();
    expect(unlistedError(resolve(import.meta.dirname, 'nuevo.test.ts'), [])).toBeUndefined();
  });

  it('pone rojo el fichero de un test sin apuntar que ha leído documentación', () => {
    attempt(() => readFileSync(inRepo('no-existe.md')));

    expect(() => assertListed(resolve(import.meta.dirname, 'nuevo.test.ts'))).toThrow('añádelo');
  });

  // Solo lee documentación con evidencia staged: ni la medida ni la vigilancia lo ven en una pasada normal.
  it('el control de fugas de la evidencia está en la lista', () => {
    expect(docsTests).toContain('kit/subject-output-privacy.test.ts');
  });

  // vitest ignora en silencio un include que no existe.
  it('cada nombre de la lista es un fichero', () => {
    expect(docsTests.filter((name) => !existsSync(resolve(import.meta.dirname, '..', name)))).toEqual([]);
  });
});
