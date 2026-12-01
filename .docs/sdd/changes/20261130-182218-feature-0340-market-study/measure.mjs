import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REF = '092623c68';
const CHANGES = '.docs/sdd/changes/';
const SAMPLE = 10;
const ANCHOR = /^(PRODUCT\.md|ROADMAP\.md|\.docs\/sdd\/steering\/[^/]+\.md|\.docs\/sdd\/capabilities\/[^/]+\.md)$/;
const here = dirname(fileURLToPath(import.meta.url));

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const wordsAt = (ref, path) => words(git('show', `${ref}:${path}`));
const listAt = (ref, prefix) => git('ls-tree', '-r', '--name-only', ref, '--', prefix).split('\n').filter(Boolean);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function closedFeatures(files) {
  const closed = files
    .map((f) => f.slice(CHANGES.length).split('/'))
    .filter((parts) => parts.length === 2 && parts[1] === 'walkthrough.md')
    .map((parts) => parts[0]);
  const features = closed.filter((f) => /^\d{8}-\d{6}-feature-\d+-/.test(f)).sort();
  if (features.length < SAMPLE) fail(`solo hay ${features.length} features cerradas en ${REF}: ${features.join(', ')}`);
  return features.slice(-SAMPLE).reverse();
}

function measureFolder(folder, files) {
  const prefix = `${CHANGES}${folder}/`;
  const md = files.filter((f) => f.startsWith(prefix) && f.endsWith('.md'));
  const row = { folder, readFiles: 0, readWords: 0, evidenceFiles: 0, evidenceWords: 0 };
  for (const path of md) {
    const isRead = !path.slice(prefix.length).includes('/');
    const count = wordsAt(REF, path);
    if (isRead) { row.readFiles++; row.readWords += count; } else { row.evidenceFiles++; row.evidenceWords += count; }
  }
  return row;
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const COLUMNS = ['readFiles', 'readWords', 'evidenceFiles', 'evidenceWords'];
const sumOf = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

function featureTable(rows) {
  const line = (label, values) => `| ${label} | ${values.join(' | ')} |`;
  return [
    '| Feature | Lectura: ficheros | Lectura: palabras | Evidencia: ficheros | Evidencia: palabras |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map((r) => line(r.folder, COLUMNS.map((k) => r[k]))),
    line('**Mediana**', COLUMNS.map((k) => median(rows.map((r) => r[k])))),
    line('**Total**', COLUMNS.map((k) => sumOf(rows, k))),
  ].join('\n');
}

function readingByDocument(features, files) {
  const totals = new Map();
  for (const folder of features) {
    const prefix = `${CHANGES}${folder}/`;
    for (const path of files.filter((f) => f.startsWith(prefix) && f.endsWith('.md') && !f.slice(prefix.length).includes('/'))) {
      const name = path.slice(prefix.length);
      const entry = totals.get(name) ?? { features: 0, words: [] };
      entry.features++;
      entry.words.push(wordsAt(REF, path));
      totals.set(name, entry);
    }
  }
  return [
    '| Documento | Features que lo tienen | Palabras: mediana | Palabras: total |',
    '| --- | --- | --- | --- |',
    ...[...totals].sort().map(([name, e]) => `| \`${name}\` | ${e.features} | ${median(e.words)} | ${e.words.reduce((a, b) => a + b, 0)} |`),
  ].join('\n');
}

const OPENSPEC_REF = 'd0ee4513';
const OPENSPEC_ARCHIVE = 'openspec/changes/archive/';

const openSpecGit = (...args) =>
  execFileSync('git', args, { cwd: join(process.env.SDD_UPSTREAM_DIR ?? '', 'OpenSpec'), encoding: 'utf8', maxBuffer: 1 << 28 });
const openSpecMarkdown = (prefix) =>
  openSpecGit('ls-tree', '-r', '--name-only', OPENSPEC_REF, '--', prefix).split('\n').filter((f) => f.endsWith('.md'));
const openSpecWords = (paths) => paths.reduce((total, f) => total + words(openSpecGit('show', `${OPENSPEC_REF}:${f}`)), 0);

function openSpecTable() {
  const files = openSpecMarkdown(OPENSPEC_ARCHIVE);
  const changes = [...new Set(files.map((f) => f.slice(OPENSPEC_ARCHIVE.length).split('/')[0]))].sort().slice(-SAMPLE).reverse();
  const rows = changes.map((change) => {
    const md = files.filter((f) => f.startsWith(`${OPENSPEC_ARCHIVE}${change}/`));
    return { change, files: md.length, words: openSpecWords(md) };
  });
  const specs = openSpecMarkdown('openspec/specs/');
  const specWords = openSpecWords(specs);
  return [
    `Repo \`Fission-AI/OpenSpec\` en \`${OPENSPEC_REF}\`. Estado vivo (\`openspec/specs/\`): ${specs.length} capacidades, ${specWords} palabras.`,
    '',
    `Sus diez últimos cambios archivados, todos sus \`.md\` (propuesta, diseño, tareas y deltas):`,
    '',
    '| Cambio | Ficheros | Palabras |',
    '| --- | --- | --- |',
    ...rows.map((r) => `| ${r.change} | ${r.files} | ${r.words} |`),
    `| **Mediana** | ${median(rows.map((r) => r.files))} | ${median(rows.map((r) => r.words))} |`,
    `| **Total** | ${sumOf(rows, 'files')} | ${sumOf(rows, 'words')} |`,
  ].join('\n');
}

function anchorPeriodStart(oldestFeature) {
  const added = git('log', '--diff-filter=A', '--reverse', '--format=%H', REF, '--', `${CHANGES}${oldestFeature}`).split('\n').filter(Boolean);
  if (!added.length) fail(`no encuentro el commit que abre ${oldestFeature}`);
  return `${added[0]}^`;
}

function anchorTable(fromRef) {
  const anchors = (ref) => listAt(ref, '.').filter((f) => ANCHOR.test(f));
  const paths = [...new Set([...anchors(fromRef), ...anchors(REF)])].sort();
  const known = (ref) => new Set(anchors(ref));
  const before = known(fromRef);
  const after = known(REF);
  const rows = paths.map((p) => {
    const b = before.has(p) ? wordsAt(fromRef, p) : 0;
    const a = after.has(p) ? wordsAt(REF, p) : 0;
    return { p, b, a };
  });
  const total = rows.reduce((t, r) => ({ b: t.b + r.b, a: t.a + r.a }), { b: 0, a: 0 });
  return [
    `Desde \`${git('rev-parse', '--short', fromRef).trim()}\` hasta \`${REF}\`.`,
    '',
    '| Documento | Palabras antes | Palabras después | Diferencia |',
    '| --- | --- | --- | --- |',
    ...rows.map((r) => `| \`${r.p}\` | ${r.b} | ${r.a} | ${r.a - r.b} |`),
    `| **Total** | ${total.b} | ${total.a} | ${total.a - total.b} |`,
  ].join('\n');
}

function folderWordsInOnePass(folder) {
  const blobs = git('ls-tree', '-r', REF, '--', `${CHANGES}${folder}/`)
    .split('\n')
    .filter((line) => line.endsWith('.md'))
    .map((line) => line.split(/\s+/)[2]);
  return { files: blobs.length, words: blobs.reduce((total, sha) => total + words(git('cat-file', 'blob', sha)), 0) };
}

function checkSums(rows) {
  for (const row of rows) {
    const { files, words: total } = folderWordsInOnePass(row.folder);
    if (row.readFiles + row.evidenceFiles !== files) fail(`no cuadra el número de .md de ${row.folder}`);
    if (row.readWords + row.evidenceWords !== total) fail(`no cuadran las palabras de ${row.folder}`);
  }
}

const files = listAt(REF, CHANGES);
const features = closedFeatures(files);
const rows = features.map((f) => measureFolder(f, files));
checkSums(rows);
const tables = [
  '## Features', '', featureTable(rows), '',
  '## Lectura por documento', '', readingByDocument(features, files), '',
  '## OpenSpec, para comparar', '', openSpecTable(), '',
  '## Documentos de anclaje', '', anchorTable(anchorPeriodStart(features.at(-1))), '',
].join('\n');
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', 'tables.md'), tables);
console.log(`features: ${rows.length} · cuadra: sí`);
