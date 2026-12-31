import { configDefaults, defineConfig } from 'vitest/config';
import { relative } from 'node:path';
import { parseCLI } from 'vitest/node';
import { docsTests } from './test/docs-tests.ts';

const headlessOnly = ['run', 'subject', 'molds', 'mold-commands'].map((name) => `test/kit/headless/${name}.test.ts`);

// Vitest no avisa de un fichero pedido y excluido: una task se cerraba en verde sin construir sus moldes (0497).
// Sin filtros calla: cli:test y el pre-commit corren sin ellos a propósito.
function reportSkippedMolds(): void {
  const filters = parseCLI(['vitest', ...process.argv.slice(2)], { allowUnknownOptions: true }).filter.map((filter) =>
    relative(import.meta.dirname, filter.replace(/:\d+$/, '')).replaceAll('\\', '/').toLowerCase(),
  );
  const skipped = headlessOnly.filter((file) => filters.some((filter) => file.includes(filter)));
  if (skipped.length === 0) return;
  const message = `los moldes no han corrido: ${skipped.join(', ')} solo corren con moon run kit:test-headless`;
  if (filters.some((filter) => filter.endsWith('.test.ts') && skipped.some((file) => file.includes(filter)))) throw new Error(message);
  console.warn(`Aviso: ${message}`);
}

if (!process.env.SDD_KIT_HEADLESS) reportSkippedMolds();

export default defineConfig({
  test: {
    globalSetup: ['./test/temp-setup.ts'],
    setupFiles: ['./test/docs-setup.ts'],
    // cli:test-docs: lo que corre el pre-commit en un commit que solo toca documentación.
    ...(process.env.SDD_KIT_DOCS_TESTS ? { include: docsTests.map((name) => `test/${name}`) } : {}),
    // Con otras sesiones corriendo su gate, los tests que lanzan git o node pasan de los 5 s por omisión (patch 0400) y de
    // los 20 s que hubo aquí: 22,9 s en el gate y 29,3 s suelto (patch 0451). Los que tardan más llevan el suyo, medido.
    testTimeout: 60_000,
    // El tope de un describe no cubre su beforeAll: el de done.test.ts agotó los 10 s por omisión (feature 0462).
    hookTimeout: 60_000,
    // molds.test.ts construye un molde por clase a la vez: con las 5 por omisión pasaba de un minuto.
    maxConcurrency: 12,
    // Los tests de test/kit/headless/ que lanzan procesos solo corren dentro de kit:test-headless, que fija
    // SDD_KIT_HEADLESS (0233); los que corren en proceso van también en cli:test y en el pre-commit.
    exclude: process.env.SDD_KIT_HEADLESS
      ? configDefaults.exclude
      : [...configDefaults.exclude, ...headlessOnly],
  },
});
