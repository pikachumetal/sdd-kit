import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { catFileBatch, gitSync } from '../git/git.ts';

const ANCHOR_DOCUMENTS = [
  'PRODUCT.md',
  'ROADMAP.md',
  '.docs/sdd/steering/constitution.md',
  '.docs/sdd/steering/operations.md',
  '.docs/sdd/steering/architecture.md',
  '.docs/sdd/steering/debt.md',
];
const CAPABILITIES = '.docs/sdd/capabilities/';
const CAPABILITY_FILE = /^\.docs\/sdd\/capabilities\/[^/]+\.md$/;
const NONE = '—';

export interface AnchorRow {
  path: string;
  before: number | null;
  after: number;
}

export interface AnchorReport {
  from: string | null;
  version: string;
  documents: AnchorRow[];
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

const isAnchor = (path: string): boolean => ANCHOR_DOCUMENTS.includes(path) || CAPABILITY_FILE.test(path);

function anchorsOnDisk(root: string): string[] {
  const capabilities = join(root, CAPABILITIES);
  const listed = existsSync(capabilities)
    ? readdirSync(capabilities, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => `${CAPABILITIES}${entry.name}`)
    : [];
  return [...ANCHOR_DOCUMENTS.filter((path) => existsSync(join(root, path))), ...listed.filter(isAnchor)];
}

function wordsOnDisk(root: string): Map<string, number> {
  return new Map(anchorsOnDisk(root).map((path) => [path, countWords(readFileSync(join(root, path), 'utf8'))]));
}

function previousTag(root: string, version: string): string | null {
  const args = ['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', '--exclude', `v${version}`, '--exclude', 'v*-*', 'HEAD'];
  return gitSync(root, args)?.[0] ?? null;
}

// git en la raíz del proyecto: ls-tree da rutas relativas a ella y `<tag>:./<ruta>` las resuelve igual, aunque el repo empiece más arriba.
function wordsAtTag(root: string, tag: string): Map<string, number> {
  const paths = (gitSync(root, ['ls-tree', '-r', '--name-only', tag, '--', ...ANCHOR_DOCUMENTS, CAPABILITIES]) ?? []).filter(isAnchor);
  const contents = catFileBatch(root, paths.map((path) => `${tag}:./${path}`));
  return new Map(paths.map((path, index) => {
    const content = contents?.[index];
    if (content == null) throw new Error(`anchor words: git no pudo leer ${path} en ${tag}`);
    return [path, countWords(content)];
  }));
}

export const byCodeUnits = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export function documentRows(before: Map<string, number> | null, after: Map<string, number>): AnchorRow[] {
  const paths = [...new Set([...(before?.keys() ?? []), ...after.keys()])].sort(byCodeUnits);
  return paths.map((path) => ({ path, before: before === null ? null : (before.get(path) ?? 0), after: after.get(path) ?? 0 }));
}

export const signed = (difference: number): string => (difference > 0 ? `+${difference}` : String(difference));

function row(label: string, before: number | null, after: number): string {
  const difference = before === null ? NONE : signed(after - before);
  return `| ${label} | ${before ?? NONE} | ${after} | ${difference} |`;
}

export function renderAnchors(report: AnchorReport): string[] {
  if (report.documents.length === 0) return ['Sin documentos de anclaje'];
  const since = report.from === null
    ? `Sin release anterior: ningún tag v* antes de la ${report.version}.`
    : `Desde \`${report.from}\` hasta la ${report.version}.`;
  const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
  const before = report.from === null ? null : sum(report.documents.map((document) => document.before ?? 0));
  return [
    '## Documentos de anclaje',
    '',
    since,
    '',
    '| Documento | Antes | Después | Diferencia |',
    '| --- | --- | --- | --- |',
    ...report.documents.map((document) => row(`\`${document.path}\``, document.before, document.after)),
    row('**Total**', before, sum(report.documents.map((document) => document.after))),
  ];
}

export function anchorWords(root: string, version: string): AnchorReport {
  const from = previousTag(root, version);
  return { from, version, documents: documentRows(from === null ? null : wordsAtTag(root, from), wordsOnDisk(root)) };
}
