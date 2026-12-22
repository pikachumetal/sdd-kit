#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { harnessOf, runAgySessionStart, runSessionStart } from './session-start.js';
import { runSessionEnd } from './session-end.js';
import { nodeVersionProblem, quietOnOldNode } from './node-version.js';

const args = process.argv.slice(2);
const problem = nodeVersionProblem(process.versions.node);

if (args[0] === 'hook' && args[1] === 'session-start') {
  const start = harnessOf(args) === 'agy' ? runAgySessionStart : runSessionStart;
  process.exitCode = start(fileURLToPath(new URL('../..', import.meta.url)));
} else if (args[0] === 'hook' && args[1] === 'session-end') {
  process.exitCode = runSessionEnd();
} else if (problem && quietOnOldNode(args)) {
  process.exitCode = 0;
} else if (problem) {
  process.stderr.write(`${problem}\n`);
  process.exitCode = 2;
} else {
  const { run } = await import('../src/main.ts');
  const { processIo } = await import('../src/cli/io.ts');
  process.exitCode = await run(args, processIo());
}
