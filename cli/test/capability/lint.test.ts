import { describe, it, expect } from 'vitest';
import { chmodSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readRepoFile, runSdd, sddFolder } from './helpers.ts';

const LIMIT = 120;
const DOCS_LINT = '`node lint.mjs {files}`';
const REJECTED = 'spec.md: el lint de docs rechaza la fusión y no se escribe nada: arregla la línea en el delta; si ya estaba en la capacidad, con un MODIFIED';
const WARNING = 'aviso: «Lint» no tiene una orden «docs:» con {files}: las capacidades se fusionan sin pasar el lint de docs';
const GREEN = 'lint de docs: en verde (bookings.md)';

// Apunta sus argumentos y falla, con el formato de markdownlint, por cada línea que pasa del tope.
const lintScript = `import { appendFileSync, readFileSync } from 'node:fs';
const files = process.argv.slice(2);
appendFileSync('lint.log', JSON.stringify(files) + '\\n');
for (const file of files) {
  readFileSync(file, 'utf8').split(/\\r?\\n/).forEach((line, index) => {
    if (line.length <= ${LIMIT}) return;
    console.error(\`\${file}:\${index + 1}:121 error MD013/line-length Line length [Expected: ${LIMIT}; Actual: \${line.length}]\`);
    process.exitCode = 1;
  });
}
`;

const requirement = (title: string, outcome: string) => [`### ${title}`, '', '- GIVEN la sala Norte', '- WHEN `salas ver Norte`', outcome, ''].join('\n');
const capability = (name: string, ...requirements: string[]) => `# Capacidad — ${name}\n\n## Propósito\n\nSalas.\n\n## Requisitos\n\n${requirements.join('\n')}`;
const bookings = capability('bookings', requirement('Reservar una franja', '- THEN queda reservada'));

const lineOf = (length: number) => '- THEN la franja queda libre'.padEnd(length, 'x');
const longLine = lineOf(LIMIT + 1);

const added = (outcome: string, name = 'bookings') =>
  `### Capacidad: \`${name}\`\n\n#### ADDED — Cancelar una reserva\n\n- GIVEN la reserva Norte\n- WHEN \`salas cancelar Norte\`\n${outcome}\n`;
const spec = (delta: string, declared = '- Modificadas: `bookings` — cancelar') =>
  `# Spec\n\n## Capacidades\n\n${declared}\n\n## Delta de comportamiento\n\n${delta}`;
const operations = (lint: string) => `# Operations\n\n## Testing\n\n- **Gate de cierre**: \`npm test\`\n${lint}\n- **Temporales**: ninguno\n`;

interface Setup {
  lint?: string;
  delta?: string;
  files?: Record<string, string>;
}

function project({ lint = `- **Lint**: \`lint-staged\` · docs: ${DOCS_LINT}`, delta = spec(added(longLine)), files = {} }: Setup = {}): string {
  return sddFolder({
    '../../lint.mjs': lintScript,
    'steering/operations.md': operations(lint),
    'capabilities/bookings.md': bookings,
    'changes/x/spec.md': delta,
    ...files,
  });
}

const merge = (sdd: string, target = sdd) => runSdd(['capability', 'merge', '--path', target, '--artifact', join(sdd, 'changes/x/spec.md')]);
const read = (sdd: string, name: string) => readFileSync(join(sdd, 'capabilities', `${name}.md`), 'utf8');

function lintCalls(sdd: string): string[][] {
  const log = join(sdd, '../../lint.log');
  return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line)) : [];
}

describe('sdd capability merge pasa el lint de docs del proyecto', () => {
  it('una línea que pasa del tope para la fusión, la enseña y no escribe nada', async () => {
    const sdd = project();
    const { lines, code } = await merge(sdd);
    const number = lines.map((line) => /bookings\.md:(\d+):121/.exec(line)?.[1]).find(Boolean);
    expect(code).toBe(1);
    expect(lines[0]).toBe(REJECTED);
    expect(lines).toContain(`.docs/sdd/capabilities/bookings.md:${number}:121 error MD013/line-length Line length [Expected: 120; Actual: 121]`);
    expect(lines.at(-1)).toBe(`bookings.md:${number}: ${longLine}`);
    expect(read(sdd, 'bookings')).toBe(bookings);
  });

  it('sobre una copia fuera del proyecto corre desde la raíz donde vive la spec', async () => {
    const sdd = project();
    const copy = sddFolder({});
    cpSync(join(sdd, 'capabilities'), join(copy, 'capabilities'), { recursive: true });
    const { lines, code } = await merge(sdd, copy);
    expect(code).toBe(1);
    expect(lines.at(-1)).toContain(longLine);
    expect(read(copy, 'bookings')).toBe(bookings);
    expect(lintCalls(sdd)).toHaveLength(1);
  });

  it('con la línea en el tope fusiona y lo dice detrás de los cambios', async () => {
    const sdd = project({ delta: spec(added(lineOf(LIMIT))) });
    expect(await merge(sdd)).toMatchObject({ lines: ['bookings.md: añadido «Cancelar una reserva»', GREEN], code: 0 });
    expect(read(sdd, 'bookings')).toContain(lineOf(LIMIT));
  });

  it('en rojo, una capacidad nueva no queda creada y una retirada sigue ahí', async () => {
    const rooms = capability('rooms', requirement('Ver salas', '- THEN las lista'));
    const delta = spec(
      `${added(longLine, 'desks')}\n### Capacidad: \`rooms\`\n\n#### REMOVED — Ver salas\n\n- motivo: sobra\n`,
      '- Nuevas: `desks` — Mesas\n- Retiradas: `rooms` — sobra',
    );
    const sdd = project({ delta, files: { 'capabilities/rooms.md': rooms } });
    expect((await merge(sdd)).code).toBe(1);
    expect(existsSync(join(sdd, 'capabilities/desks.md'))).toBe(false);
    expect(read(sdd, 'rooms')).toBe(rooms);
  });

  it('en rojo, un fichero con CRLF y BOM vuelve con los mismos bytes', async () => {
    const original = `\uFEFF${bookings.replaceAll('\n', '\r\n')}`;
    const sdd = project({ files: { 'capabilities/bookings.md': original } });
    expect((await merge(sdd)).code).toBe(1);
    expect(read(sdd, 'bookings')).toBe(original);
  });

  it('mira también una capacidad que ya estaba fusionada, y ninguna otra', async () => {
    const sdd = project({ delta: spec(added(lineOf(LIMIT))), files: { 'capabilities/rooms.md': capability('rooms', requirement('Ver', longLine)) } });
    await merge(sdd);
    const again = await merge(sdd);
    expect(again).toMatchObject({ lines: ['bookings.md: «Cancelar una reserva» ya estaba', GREEN], code: 0 });
    expect(lintCalls(sdd)).toEqual([['.docs/sdd/capabilities/bookings.md'], ['.docs/sdd/capabilities/bookings.md']]);
  });

  it('una línea que ya estaba mal en la capacidad también para la fusión', async () => {
    const old = capability('bookings', requirement('Reservar una franja', longLine));
    const sdd = project({ delta: spec(added(lineOf(LIMIT))), files: { 'capabilities/bookings.md': old } });
    expect((await merge(sdd)).lines[0]).toBe(REJECTED);
    expect(read(sdd, 'bookings')).toBe(old);
  });

  it('un delta que solo retira capacidades no corre el lint ni lo nombra', async () => {
    const delta = spec('### Capacidad: `bookings`\n\n#### REMOVED — Reservar una franja\n\n- motivo: sobra\n', '- Retiradas: `bookings` — sobra');
    const sdd = project({ delta });
    const { lines, code } = await merge(sdd);
    expect(code).toBe(0);
    expect(lines.join('\n')).not.toContain('lint');
    expect(lintCalls(sdd)).toEqual([]);
  });

  it('si no puede escribir una capacidad, las demás quedan como estaban', async () => {
    const rooms = capability('rooms', requirement('Ver salas', '- THEN las lista'));
    const sdd = project({ delta: spec(`${added(lineOf(LIMIT))}\n${added(lineOf(LIMIT), 'rooms')}`, '- Modificadas: `bookings` — cancelar\n- Modificadas: `rooms` — cancelar'), files: { 'capabilities/rooms.md': rooms } });
    chmodSync(join(sdd, 'capabilities/rooms.md'), 0o444);
    await merge(sdd).catch(() => undefined);
    chmodSync(join(sdd, 'capabilities/rooms.md'), 0o644);
    expect(read(sdd, 'bookings')).toBe(bookings);
    expect(read(sdd, 'rooms')).toBe(rooms);
    expect(lintCalls(sdd)).toEqual([]);
  });

  it('un delta que la fusión rechaza no llega al lint', async () => {
    const sdd = project({ delta: spec(added(longLine).replace('ADDED', 'MODIFIED')) });
    expect((await merge(sdd)).code).toBe(1);
    expect(lintCalls(sdd)).toEqual([]);
  });
});

describe('la orden del lint de docs sale de «Lint»', () => {
  it.each([
    ['detrás de una orden de código con {files}', `- **Lint**: \`no-existe --fix {files}\` · docs: ${DOCS_LINT}`],
    ['partida en varias líneas', '- **Lint**: `lint-staged`, al editar\n  y en el pre-commit · docs: `node lint.mjs\n  {files}`'],
    ['detrás de un «ninguno» para el código', `- **Lint**: \`ninguno\` · docs: ${DOCS_LINT}`],
    ['en una viñeta propia', `- **Lint**:\n  - código: \`lint-staged\`\n  - docs: ${DOCS_LINT}`],
  ])('corre la de docs: %s', async (_, lint) => {
    const sdd = project({ lint, delta: spec(added(lineOf(LIMIT))) });
    expect((await merge(sdd)).lines).toContain(GREEN);
  });

  it.each([
    ['sin docs:', '- **Lint**: `lint-staged`'],
    ['una orden de código con {files}', `- **Lint**: ${DOCS_LINT}`],
    ['docs: sin {files}', '- **Lint**: `lint-staged` · docs: `node lint.mjs`'],
    ['docs: sin {files} detrás de un «ninguno»', '- **Lint**: `ninguno` · docs: `node lint.mjs`'],
  ])('fusiona y avisa: %s', async (_, lint) => {
    const sdd = project({ lint });
    const { lines, code } = await merge(sdd);
    expect(code).toBe(0);
    expect(lines.at(-1)).toBe(WARNING);
    expect(lintCalls(sdd)).toEqual([]);
  });

  it.each([
    ['ninguno', '- **Lint**: `ninguno` — no hay lint'],
    ['docs: ninguno', '- **Lint**: `lint-staged` · docs: `ninguno`'],
    ['sin el campo', '- **CI de la base**: `ninguna`'],
  ])('fusiona sin aviso: %s', async (_, lint) => {
    const { lines, code } = await merge(project({ lint }));
    expect({ lines, code }).toEqual({ lines: ['bookings.md: añadido «Cancelar una reserva»'], code: 0 });
  });

  it.each([
    ['no está en el PATH', '`no-existe-0475 {files}`', "no se encuentra 'no-existe-0475' en el PATH"],
    ['encadena comandos', '`node lint.mjs {files} && node lint.mjs {files}`', "encadena comandos con '&&'"],
  ])('una orden que %s no fusiona', async (_, command, reason) => {
    const sdd = project({ lint: `- **Lint**: docs: ${command}`, delta: spec(added(lineOf(LIMIT))) });
    const { lines, code } = await merge(sdd);
    expect(code).toBe(1);
    expect(lines.join('\n')).toContain(reason);
    expect(read(sdd, 'bookings')).toBe(bookings);
  });

  it('una orden con ruta relativa se busca desde la raíz del proyecto', async () => {
    const script = process.platform === 'win32' ? 'lint-docs.cmd' : 'lint-docs';
    const sdd = project({ lint: `- **Lint**: docs: \`./tools/${script} {files}\``, delta: spec(added(lineOf(LIMIT))), files: { [`../../tools/${script}`]: '#!/bin/sh\nexit 0\n' } });
    if (process.platform === 'win32') writeFileSync(join(sdd, '../../tools', script), '@exit /b 0\r\n');
    else chmodSync(join(sdd, '../../tools', script), 0o755);
    expect((await merge(sdd)).lines).toContain(GREEN);
  });

  it('un proyecto sin operations.md no corre el lint del repo que lo contiene', async () => {
    const outer = project();
    const inner = join(outer, '../../molds/salas/.docs/sdd');
    cpSync(outer, inner, { recursive: true, filter: (path) => !path.endsWith('operations.md') });
    const { lines, code } = await merge(inner);
    expect({ code, lint: lines.filter((line) => line.includes('lint')) }).toEqual({ code: 0, lint: [] });
    expect(lintCalls(outer)).toEqual([]);
  });

  it('la plantilla de operations.md lleva una orden que la CLI lee', async () => {
    const line = readRepoFile('skills/sdd-templates/templates/operations-template.md').split('\n').find((text) => text.startsWith('- **Lint**'));
    const sdd = project({ lint: line!.replace('npx markdownlint-cli2 --no-globs', 'node lint.mjs'), delta: spec(added(lineOf(LIMIT))) });
    writeFileSync(join(sdd, '../../lint.mjs'), lintScript);
    expect((await merge(sdd)).lines).toContain(GREEN);
  });
});
