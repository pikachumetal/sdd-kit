import { afterAll, expect } from 'vitest';
import { installDocsGuard, takeDocsReads, unlistedError } from './docs-guard.ts';

// Los lentos no corren en el pre-commit, y kit:test-headless tampoco: no se vigilan.
const testFile = expect.getState().testPath!;
if (!process.env.SDD_KIT_HEADLESS && !testFile.endsWith('.slow.test.ts')) {
  installDocsGuard();
  takeDocsReads();
  afterAll(() => {
    const error = unlistedError(testFile, takeDocsReads());
    if (error) throw new Error(error);
  });
}
