import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WHOLE_LINE_MARK } from '../../build/dist.ts';
import { VERBS } from '../src/cli/verbs.ts';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const scannedRoots = ['skills', '.docs/sdd/capabilities'];
const kitScripts = [
  'Build-EstimationLog',
  'CapabilitySections',
  'Get-CapabilityIndex',
  'Get-NextSddId',
  'Invoke-SddMerge',
  'Measure-SessionTokens',
  'Merge-CapabilityDelta',
  'SddLock',
  'Test-Capabilities',
  'Test-Roadmap',
  'TranscriptPaths',
  'Watch-SubagentSilence',
];
const forbidden: RegExp[] = [
  new RegExp(`(?<!tools/sdd/)\\b(?:${kitScripts.join('|')})\\.ps1\\b`),
  /hooks\/session-start/,
  /(?<!tests\/[\w-]*)\b(?:task-start|task-done|task-brief|review-package|sdd-workspace)\b/,
  /\bcygpath\b/,
  /\bPLAN_FILE\b/,
];

function markdownFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return name.endsWith('.md') ? [path] : [];
  });
}

const describeTheCli = ['cli.md', 'cli-tasks.md'].map((name) => join(repoRoot, '.docs/sdd/capabilities', name));
const files = scannedRoots.flatMap((root) => markdownFiles(join(repoRoot, root))).filter((file) => !describeTheCli.includes(file));

interface Claim {
  where: string;
  tokens: string[];
}

function claimsIn(path: string): Claim[] {
  const claims: Claim[] = [];
  readFileSync(path, 'utf8').split(/\r?\n/).forEach((line, index) => {
    for (const match of line.matchAll(/\bsdd(?:\.js"?)?\s+([^`\n]+)/g)) {
      const tokens = match[1].replace(/"[^"\s]*sdd\.js"/g, 'sdd.js').replace(/(^|\s)"[^"]*"(?=\s|$)/g, '$1valor').trim().split(/\s+/).map((token) => token.replace(/[:;,."]+$/, ''));
      if (!/^[a-z][a-z-]*$/.test(tokens[0])) continue;
      claims.push(...claimsUpToDoubleDash(`${relative(repoRoot, path)}:${index + 1}`, tokens));
    }
  });
  return claims;
}

// `--` termina las opciones del verbo: lo que sigue es el comando que lanza, y solo se comprueba si es otra orden de sdd
function claimsUpToDoubleDash(where: string, tokens: string[]): Claim[] {
  const cut = tokens.indexOf('--');
  if (cut < 0) return [{ where, tokens }];
  const inner = sddOrder(tokens.slice(cut + 1));
  return [{ where, tokens: tokens.slice(0, cut) }, ...(inner ? claimsUpToDoubleDash(where, inner) : [])];
}

function sddOrder(tokens: string[]): string[] | undefined {
  const runner = tokens[0] === 'sdd' ? 1 : tokens[0] === 'node' && /^(?:…|\S*sdd\.js)$/.test(tokens[1] ?? '') ? 2 : 0;
  return runner > 0 && knownNoun(tokens[runner]) ? tokens.slice(runner) : undefined;
}

function findVerb(tokens: string[]) {
  return VERBS.find((verb) => verb.noun === tokens[0] && (verb.verb === undefined || verb.verb === tokens[1]));
}

function knownNoun(noun: string): boolean {
  return VERBS.some((verb) => verb.noun === noun);
}

function problems(claim: Claim): string[] {
  const said = claim.tokens.join(' ');
  const verb = findVerb(claim.tokens);
  if (!verb) return [`verbo inexistente: ${said}`];
  return claim.tokens
    .filter((token) => /^--[a-z][a-z-]*$/.test(token))
    .map((token) => token.slice(2))
    .filter((option) => !Object.keys(verb.options).includes(option))
    .map((option) => `--${option} en ${said}; admite: ${Object.keys(verb.options).join(', ')}`);
}

describe('skills and capabilities name only existing verbs', () => {
  const claims = files.flatMap(claimsIn).filter((claim) => knownNoun(claim.tokens[0]));

  it('finds at least one claim per data verb', () => {
    const named = new Set(claims.map((claim) => claim.tokens.slice(0, 2).join(' ')));
    for (const expected of ['capability index', 'capability check', 'capability merge', 'roadmap check', 'id next']) {
      expect(named.has(expected), expected).toBe(true);
    }
  });

  it.each(claims.map((claim) => [claim.where, claim] as const))(
    'verb and options exist at %s',
    (_where, claim) => {
      expect(problems(claim)).toEqual([]);
    },
  );
});

describe('a claim stops at --', () => {
  const fixture = join(repoRoot, 'cli/test/fixtures/docs-claims/double-dash.md');
  const problemsAtLine = (line: number) =>
    claimsIn(fixture).filter((claim) => claim.where.endsWith(`:${line}`)).flatMap(problems);

  it('checks what follows -- by the inner sdd verb, not as options of the outer one', () => {
    expect(problemsAtLine(1)).toEqual([]);
  });

  it('still fails an option the inner sdd verb does not have', () => {
    expect(problemsAtLine(2)).toEqual([expect.stringMatching(/^--planx en review session /)]);
  });

  it('recognises the inner sdd order by its quoted path to sdd.js', () => {
    expect(problemsAtLine(3)).toEqual([expect.stringMatching(/^--planx en review session /)]);
  });
});

describe('skills and capabilities do not name retired scripts', () => {
  it.each(files.map((file) => [relative(repoRoot, file), file] as const))('%s', (_name, file) => {
    const offending = readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => !WHOLE_LINE_MARK.test(line) && forbidden.some((pattern) => pattern.test(line)))
      .map(({ line, index }) => `${index + 1}: ${line.trim().slice(0, 120)}`);
    expect(offending).toEqual([]);
  });
});
