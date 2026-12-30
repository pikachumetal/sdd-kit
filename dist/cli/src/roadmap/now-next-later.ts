import { lineAt, parseSections, tableBlocks } from './parse.ts';
import type { Block, Section } from './parse.ts';
import { namesId } from './changelog.ts';
import { HEADER, PRIORITIES, PRIORITY_COLUMN, STATE_COLUMN, priorityRank, stateExtra } from './columns.ts';
import { formProseProblems, formSectionProblems } from './structure.ts';
import type { FormRules } from './structure.ts';
import { STATE_HELP, STATE_PREFIXES, headerIs, headerProblem, rowsOf, tableBlockProblems } from './tables.ts';
import type { Row } from './tables.ts';
import { canonicalState, orderedRows, targetKind } from './sort.ts';
import type { Kind, StateSymbol } from './sort.ts';

const NOW_TITLE = /^## Now( — \S+ · (en preparación|comprometida))?$/;
const NOW_TITLE_HELP = '«## Now» ni «## Now — <versión> · en preparación|comprometida»';
const PROFILE_LINE = /^Perfil de control: \S/;
const SEQUENCE_ID = /^(?!0000$)\d{4}$/;
const RETIRED_ID = /^B\d+$/;
const TITLE = /^\*\*.+?\*\*/;
const SIZES = ['S', 'M', 'L'];
const LATER_STATE_PREFIXES = ['⏳', '⏸️ aparcada:'];
const LATER_STATE_HELP = '⏳, ⏸️ aparcada: …';

export type IdsMode = 'sequence' | 'tracker';

interface RowContext {
  known: Set<string>;
  changelogText: string;
  mode: IdsMode;
}

export function kindOf(section: Section): string {
  return /^Now\b/.test(section.title) ? 'Now' : section.title;
}

const RULES: FormRules = {
  names: ['Now', 'Next', 'Later'],
  kindOf,
  subject: 'el roadmap',
  allowedLine: (text, kind) => kind === 'Now' && PROFILE_LINE.test(text),
};

function stateProblems(row: Row, kind: string): string[] {
  const state = row.cells[STATE_COLUMN] ?? '';
  const later = kind === 'Later';
  if ((later ? LATER_STATE_PREFIXES : STATE_PREFIXES).some((prefix) => state.startsWith(prefix))) return [];
  const place = later ? ' en «Later»' : '';
  return [`estado «${state}» no admitido${place}: ${later ? LATER_STATE_HELP : STATE_HELP}`];
}

function personProblems(row: Row): string[] {
  const state = row.cells[STATE_COLUMN] ?? '';
  return stateExtra(state) === '' ? [] : [`estado «${state}» con texto de más: la persona va en «Asignada a»`];
}

const SECTION_LABEL: Record<StateSymbol, string> = { '⏳': '⏳', '🔄': '🔄', '✅': '✅', '🧪': '🧪', '⏸️': '⏸️ aparcada' };

// La sección mal casada de Later ya la da stateProblems («no admitido en «Later»»); aquí, solo Now y Next.
function sectionProblems(row: Row, kind: string): string[] {
  const symbol = canonicalState(row.cells[STATE_COLUMN] ?? '');
  if (!symbol || kind === 'Later') return [];
  const target = targetKind(symbol, kind as Kind);
  if (target === kind) return [];
  return [`la ${row.cells[0] ?? ''} está ${SECTION_LABEL[symbol]}: va en ${target}`];
}

function idProblems(id: string, mode: IdsMode): string[] {
  if (mode === 'sequence') return SEQUENCE_ID.test(id) ? [] : [`el id «${id}» no es de la secuencia: resérvale uno con sdd id next --reserve`];
  return RETIRED_ID.test(id) ? [`el id «${id}» ya no se usa: usa el del ticket o 0000`] : [];
}

function taskProblems(row: Row, kind: string): string[] {
  const [id = '', , task = ''] = row.cells;
  return [
    ...(TITLE.test(task) ? [] : ['la «Tarea» no empieza por «**<título>**»']),
    ...(kind === 'Later' || task.includes('<details>') ? [] : [`la fila ${id} no lleva brief («<details>»)`]),
  ];
}

function afterProblems(row: Row, known: Set<string>, changelogText: string): string[] {
  const after = (row.cells[4] ?? '').split(',').map((id) => id.trim()).filter((id) => id !== '' && id !== '—');
  return after
    .filter((id) => !known.has(id) && !namesId(changelogText, id))
    .map((id) => `«Tras» nombra ${id}, que no está en el roadmap ni en CHANGELOG.md`);
}

function sizeProblems(row: Row, kind: string): string[] {
  const size = row.cells[5] ?? '';
  return kind === 'Later' || SIZES.includes(size) ? [] : [`tamaño «${size}» no admitido: ${SIZES.join(', ')}`];
}

const hasKnownPriority = (row: Row) => priorityRank(row.cells) >= 0;

function priorityProblems(row: Row): string[] {
  return hasKnownPriority(row) ? [] : [`prioridad «${row.cells[PRIORITY_COLUMN]}» no admitida: ${PRIORITIES.join(', ')}`];
}

function rowProblems(row: Row, kind: string, { known, changelogText, mode }: RowContext): string[] {
  const problems = [
    ...idProblems(row.cells[0] ?? '', mode),
    ...stateProblems(row, kind),
    ...personProblems(row),
    ...sectionProblems(row, kind),
    ...taskProblems(row, kind),
    ...afterProblems(row, known, changelogText),
    ...sizeProblems(row, kind),
    ...priorityProblems(row),
  ];
  return problems.map((problem) => `línea ${row.index + 1}: ${problem}`);
}

function titleProblems(lines: string[], sections: Section[]): string[] {
  return sections
    .filter((section) => kindOf(section) === 'Now' && !NOW_TITLE.test(lineAt(lines, section.line - 1).trimEnd()))
    .map((section) => `línea ${section.line}: «${section.title}» no es ${NOW_TITLE_HELP}`);
}

function blockProblems(lines: string[], block: Block, context: RowContext): string[] {
  const kind = block.section ? kindOf(block.section) : '';
  if (!RULES.names.includes(kind)) return [];
  const rows = headerIs(lines, block, HEADER) ? rowsOf(lines, block).flatMap((row) => rowProblems(row, kind, context)) : [];
  return [...tableBlockProblems(lines, block), ...headerProblem(lines, block, kind, HEADER), ...rows];
}

const ORDER_MSG: Record<Kind, string> = {
  Now: 'Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas',
  Next: 'Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial',
  Later: 'Later no está ordenada: ⏳ antes de ⏸️',
};

function inSection(row: Row, kind: Kind): boolean {
  const symbol = canonicalState(row.cells[STATE_COLUMN] ?? '');
  return symbol !== null && targetKind(symbol, kind) === kind;
}

// El orden se compara contra `orderedRows` (la misma fuente que `sort`), solo sobre las filas que
// están en la sección de su estado: las descolocadas ya dan el fallo de sección.
function orderProblems(lines: string[], block: Block): string[] {
  const kind = block.section ? kindOf(block.section) : '';
  if ((kind !== 'Now' && kind !== 'Next' && kind !== 'Later') || !headerIs(lines, block, HEADER)) return [];
  const rows = rowsOf(lines, block).filter((row) => inSection(row, kind));
  if (kind === 'Next' && !rows.every(hasKnownPriority)) return [];
  const expected = orderedRows(rows, kind);
  const at = rows.findIndex((row, index) => row.index !== expected[index]?.index);
  return at < 0 ? [] : [`línea ${rows[at]!.index + 1}: ${ORDER_MSG[kind]}`];
}

function knownIds(lines: string[], blocks: Block[]): Set<string> {
  return new Set(blocks.flatMap((block) => rowsOf(lines, block).map((row) => row.cells[0] ?? '')));
}

export function nowNextLaterProblems(lines: string[], changelogText: string, mode: IdsMode): string[] {
  const sections = parseSections(lines);
  const blocks = tableBlocks(lines, sections);
  const context = { known: knownIds(lines, blocks), changelogText, mode };
  return [
    ...(/^# Roadmap\b/i.test(lineAt(lines, 0)) ? [] : ['línea 1: no empieza por «# Roadmap»']),
    ...formSectionProblems(sections, RULES),
    ...titleProblems(lines, sections),
    ...formProseProblems(lines, sections, RULES),
    ...blocks.flatMap((block) => blockProblems(lines, block, context)),
    ...blocks.flatMap((block) => orderProblems(lines, block)),
  ];
}
