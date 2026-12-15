import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const SKILL = join(REPO_ROOT, 'skills/sdd-spec-writing/SKILL.md');
const SOURCE = 'skills/brainstorming/SKILL.md';
const TAGS = ['v7.0.2', 'v7.1.0'];
const WINDOW = 6;
const MARK = /^\s*<!--.*-->\s*$/;

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

function sourceText(clone, tag) {
  try {
    return execFileSync('git', ['-C', clone, 'show', `${tag}:${SOURCE}`], { encoding: 'utf8' });
  } catch {
    console.error(`falta ${tag} en ${clone}`);
    process.exit(1);
  }
}

function blocksOf(text) {
  const blocks = [];
  let current = null;
  text.split(/\r?\n/).forEach((line, index) => {
    if (line.trim() === '' || MARK.test(line)) {
      current = null;
      return;
    }
    if (!current) blocks.push((current = { start: index + 1, lines: [] }));
    current.lines.push(line);
  });
  return blocks;
}

function windowsOf(words) {
  const windows = [];
  for (let i = 0; i + WINDOW <= words.length; i++) windows.push(words.slice(i, i + WINDOW).join(' '));
  return windows;
}

function literalHits(blocks, sources) {
  return blocks.flatMap((block) =>
    windowsOf(normalize(block.lines.join(' '))).flatMap((window) => {
      const tag = sources.find((source) => source.text.includes(` ${window} `))?.tag;
      return tag ? [`${block.start}: ${window} [${tag}]`] : [];
    }),
  );
}

const upstream = process.env.SDD_UPSTREAM_DIR;
if (!upstream) {
  console.error('falta SDD_UPSTREAM_DIR');
  process.exit(1);
}
const clone = join(upstream, 'superpowers');
const sources = TAGS.map((tag) => ({ tag, text: ` ${normalize(sourceText(clone, tag)).join(' ')} ` }));
const hits = literalHits(blocksOf(readFileSync(SKILL, 'utf8')), sources);
hits.forEach((hit) => console.log(hit));
console.log(`${hits.length} tramos`);
