import { afterAll, expect } from 'vitest';
import { assertListed, installDocsGuard, takeDocsReads } from './docs-guard.ts';

// Los lentos no corren en el pre-commit, y kit:test-headless tampoco: no se vigilan.
const testFile = expect.getState().testPath!;
if (!process.env.SDD_KIT_HEADLESS && !testFile.endsWith('.slow.test.ts')) {
  installDocsGuard();
  takeDocsReads();
  afterAll(() => assertListed(testFile));
}
