import { describe, it, expect } from 'vitest';
import { repoRoot } from './kit-files.ts';
import { measuredRuleFailures } from './measured-rules.ts';
import { tempDirs, writeTree } from './temp-tree.ts';

const RULE = 'Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».';
const ORIGIN = 'skills/aviso-cierre/SKILL.md';
const DESTINATION = 'skills/cierre-rapido/SKILL.md';
const SPEC = '.docs/sdd/changes/x-feature-0001-a/spec.md';
const makeRoot = tempDirs();

interface Row {
  rule?: string;
  provenance?: string;
  origin?: string;
  destination?: string;
}

function specWith(rows: string[], frontmatter = 'status: approved'): string {
  const table = ['| Regla | Procedencia | Origen | Destino |', '| --- | --- | --- | --- |', ...rows].join('\n');
  return `---\n${frontmatter}\n---\n\n# Spec\n\n## Reglas medidas que se mueven\n\n${table}\n\n## Approach\n\nnada\n`;
}

function row({ rule = RULE, provenance = 'aviso-cierre · c1', origin = ORIGIN, destination = `literal en \`${DESTINATION}\`` }: Row = {}): string {
  return `| «${rule.replaceAll('|', '\\|')}» | ${provenance} | \`${origin}\` | ${destination} |`;
}

function tree(files: Record<string, string>): string {
  const root = makeRoot('measured-rules-');
  writeTree(root, files);
  return root;
}

function skill(body: string): string {
  return `# skill\n\n1. ${body}\n`;
}

describe('reglas medidas que se mueven', () => {
  it('passes while the rule is still in its origin', () => {
    const root = tree({ [ORIGIN]: skill(RULE), [DESTINATION]: skill('otra cosa'), [SPEC]: specWith([row()]) });
    expect(measuredRuleFailures(root)).toEqual([]);
  });

  it('passes once the rule is literal in its destination, line breaks aside', () => {
    const split = RULE.replace(' «cierro la 0011»,', '\n«cierro la 0011»,');
    const root = tree({ [ORIGIN]: skill('nada'), [DESTINATION]: skill(split), [SPEC]: specWith([row()]) });
    expect(measuredRuleFailures(root)).toEqual([]);
  });

  it('fails a paraphrased move naming spec, rule, origin and destination', () => {
    const root = tree({ [ORIGIN]: skill('nada'), [DESTINATION]: skill('Di qué se cierra con su id'), [SPEC]: specWith([row()]) });
    const failures = measuredRuleFailures(root);
    expect(failures).toHaveLength(1);
    for (const part of ['spec.md', 'Di qué se cierra, con su id', ORIGIN, DESTINATION]) expect(failures[0]).toContain(part);
  });

  it('fails a replaced rule whose RED y GREEN path is missing', () => {
    const destination = 'sustituida por «nombra el id» — RED y GREEN `tests/x-green.md`';
    const files = { [ORIGIN]: skill('nada'), [SPEC]: specWith([row({ destination })]) };
    expect(measuredRuleFailures(tree(files))).toHaveLength(1);
    expect(measuredRuleFailures(tree({ ...files, 'tests/x-green.md': 'verde' }))).toEqual([]);
  });

  it('fails an A/B rule whose path is missing', () => {
    const destination = 'sale — A/B `tests/x-ab.md`';
    const files = { [ORIGIN]: skill('nada'), [SPEC]: specWith([row({ destination })]) };
    expect(measuredRuleFailures(tree(files))).toHaveLength(1);
    expect(measuredRuleFailures(tree({ ...files, 'tests/x-ab.md': 'igual' }))).toEqual([]);
  });

  it('fails an unknown Destino form even with the rule in its origin', () => {
    const root = tree({ [ORIGIN]: skill(RULE), [SPEC]: specWith([row({ destination: 'movida a `x.md`' })]) });
    expect(measuredRuleFailures(root)).toHaveLength(1);
  });

  it('fails a discarded measured rule and passes a discarded unmeasured one', () => {
    const destination = 'descartada — sobra';
    const measured = tree({ [ORIGIN]: skill('nada'), [SPEC]: specWith([row({ destination })]) });
    const unmeasured = tree({ [ORIGIN]: skill('nada'), [SPEC]: specWith([row({ destination, provenance: 'sin medir' })]) });
    expect(measuredRuleFailures(measured)).toHaveLength(1);
    expect(measuredRuleFailures(unmeasured)).toEqual([]);
  });

  it('counts a missing origin as out of it', () => {
    const origin = 'skills/borrada/SKILL.md';
    expect(measuredRuleFailures(tree({ [DESTINATION]: skill(RULE), [SPEC]: specWith([row({ origin })]) }))).toEqual([]);
    expect(measuredRuleFailures(tree({ [DESTINATION]: skill('nada'), [SPEC]: specWith([row({ origin })]) }))).toHaveLength(1);
  });

  it('takes the last backtick path of a cell', () => {
    const destination = `literal en \`a\` y luego \`${DESTINATION}\``;
    const root = tree({ [ORIGIN]: skill('nada'), [DESTINATION]: skill(RULE), [SPEC]: specWith([row({ destination })]) });
    expect(measuredRuleFailures(root)).toEqual([]);
  });

  it('reads escaped pipes and nested quotes', () => {
    const rule = 'usa | para separar, no «/»';
    const root = tree({ [ORIGIN]: skill(rule), [SPEC]: specWith([row({ rule })]) });
    expect(measuredRuleFailures(root)).toEqual([]);
  });

  it('reads the rule up to its last closing quote', () => {
    const truncated = 'Di qué se cierra, con su id: «cierro la 0011»';
    const root = tree({ [ORIGIN]: skill('nada'), [DESTINATION]: skill(truncated), [SPEC]: specWith([row()]) });
    expect(measuredRuleFailures(root)).toHaveLength(1);
  });

  it('fails a discarded measured rule while it is still in its origin', () => {
    const root = tree({ [ORIGIN]: skill(RULE), [SPEC]: specWith([row({ destination: 'descartada — sobra' })]) });
    expect(measuredRuleFailures(root)).toHaveLength(1);
  });

  it('fails an origin that is a folder instead of throwing', () => {
    const root = tree({ 'skills/vieja/SKILL.md': skill('nada'), [SPEC]: specWith([row({ origin: 'skills/vieja' })]) });
    expect(measuredRuleFailures(root)).toHaveLength(1);
  });

  it('reads the section when its heading keeps the template suffix', () => {
    const spec = specWith([row()]).replace('## Reglas medidas que se mueven', '## Reglas medidas que se mueven *(si la spec reescribe…)*');
    const root = tree({ [ORIGIN]: skill('nada'), [DESTINATION]: skill('nada'), [SPEC]: spec });
    expect(measuredRuleFailures(root)).toHaveLength(1);
  });

  it('skips closed and cancelled specs', () => {
    const broken = { [ORIGIN]: skill('nada'), [DESTINATION]: skill('nada') };
    const closed = tree({ ...broken, [SPEC]: specWith([row()]), '.docs/sdd/changes/x-feature-0001-a/walkthrough.md': '# W' });
    const cancelled = tree({ ...broken, [SPEC]: specWith([row()], 'status: cancelled') });
    expect(measuredRuleFailures(closed)).toEqual([]);
    expect(measuredRuleFailures(cancelled)).toEqual([]);
  });

  it('ignores an open spec without the section', () => {
    const root = tree({ [SPEC]: '---\nstatus: approved\n---\n\n# Spec\n\n## Approach\n\nnada\n' });
    expect(measuredRuleFailures(root)).toEqual([]);
  });

  it('passes a section with no rows', () => {
    expect(measuredRuleFailures(tree({ [SPEC]: specWith([]) }))).toEqual([]);
  });

  it('fails a row with fewer than four cells', () => {
    const failures = measuredRuleFailures(tree({ [SPEC]: specWith([`| «${RULE}» | aviso-cierre · c1 |`]) }));
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain('fila mal formada');
    expect(failures[0]).toContain('spec.md');
  });

  it('every open spec of the repo keeps its measured rules', () => {
    expect(measuredRuleFailures(repoRoot)).toEqual([]);
  });
});
