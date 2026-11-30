import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const REFERENCE = /`(sdd-[a-z-]+)`, «([^»]+)»/g;

export function brokenSectionRefs(root: string): string[] {
  const skills = join(root, 'skills');
  if (!existsSync(skills)) return [];
  return markdownUnder(skills).flatMap((path) => fileBrokenRefs(root, path));
}

function fileBrokenRefs(root: string, path: string): string[] {
  const where = relative(root, path).replaceAll('\\', '/');
  return readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .flatMap((line, index) =>
      [...line.matchAll(REFERENCE)]
        .filter(([, skill, section]) => !sectionExists(root, skill, section))
        .map(([reference]) => `${where}:${index + 1}: ${reference}`),
    );
}

function sectionExists(root: string, skill: string, section: string): boolean {
  const dir = join(root, 'skills', skill);
  if (!existsSync(dir)) return false;
  return markdownUnder(dir).some((path) =>
    readFileSync(path, 'utf8')
      .split(/\r?\n/)
      .some((line) => (line.startsWith('#') && line.includes(section)) || line.includes(`**${section}`)),
  );
}

function markdownUnder(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(entry.parentPath, entry.name));
}
