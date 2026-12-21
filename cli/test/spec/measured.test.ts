import { afterAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { measuredCandidates, type Battery } from '../../src/spec/measured.ts';
import { runSdd } from '../capability/helpers.ts';

const HEADING = '## Lo que se retira o cambia de forma';
const PLACEHOLDER = '| <qué se retira o cambia de forma> | <fichero:línea, por sitio> | <delta · Scope · decisión N, con su motivo> |';
const ROW_0404 = '| «Política de modelos» | `skills/sdd-validate/SKILL.md:40`, `skills/sdd-templates/templates/spec-template.md:86` | Scope |';

function spec(...rows: string[]): string[] {
  return ['# Spec', '', HEADING, '', '| Qué | Dónde aparece | Destino |', '| --- | --- | --- |', ...rows, '', '## Approach', ''];
}

function battery(skill: string, ...rows: string[]): Battery {
  return { skill, lines: ['# Batería', '', '## Procedencia de las reglas', '', '| Regla | Origen | Escenarios |', '| --- | --- | --- |', ...rows, '', '## Otra', ''] };
}

const BATTERIES_0404: Battery[] = [
  battery(
    'sdd-verify',
    '| Política de modelos: confirma antes de los ejes de sdd-validate | feature 0185 | mp1 |',
    '| Eje Spec: contrasta el research | `tests/spike-lane-red.md` | sv1 |',
  ),
  battery('sdd-validate', '| Cierra con el gate | feature 0100 | va1 |', '| Presenta el guion | feature 0101 | va2 |'),
  battery(
    'sdd-propose',
    '| La spec lleva la tabla | `spec-template.md` y prosa sdd-validate | cr1 |',
    '| Evidencia | `tests/sdd-validate-0001-green.md` | ev1 |',
  ),
];

describe('measuredCandidates', () => {
  it('lists the rows of the 0404 case', () => {
    expect(measuredCandidates(spec(ROW_0404), BATTERIES_0404)).toEqual({
      lines: [
        'sdd-propose · cr1 · «La spec lleva la tabla»',
        'sdd-validate · va1 · «Cierra con el gate»',
        'sdd-validate · va2 · «Presenta el guion»',
        'sdd-verify · mp1 · «Política de modelos: confirma antes de los ejes de sdd-validate»',
      ],
      code: 0,
    });
  });

  it('leaves out a row that names nothing touched', () => {
    const lines = measuredCandidates(spec(ROW_0404), BATTERIES_0404)?.lines.join('\n') ?? '';
    expect(lines).not.toContain('sv1');
    expect(lines).not.toContain('ev1');
  });

  it('matches a touched file cited with a line suffix', () => {
    const result = measuredCandidates(spec('| frase «x y z w» | `skills/sdd-templates/templates/spec-template.md:86` | Scope |'), [
      battery('sdd-propose', '| Regla de plantilla | `spec-template.md` | cr1 |'),
    ]);
    expect(result?.lines).toEqual(['sdd-propose · cr1 · «Regla de plantilla»']);
  });

  it('matches a «Qué» literal after normalizing spaces', () => {
    const result = measuredCandidates(spec('| «Política de modelos» | `a/b.md` | Scope |'), [
      battery('sdd-verify', '| La   Política  de modelos confirma | feature 0185 | mp1 |'),
    ]);
    expect(result?.lines).toEqual(['sdd-verify · mp1 · «La   Política  de modelos confirma»']);
  });

  it('does not match a bare SKILL.md', () => {
    const result = measuredCandidates(spec('| «algo largo» | `skills/a/SKILL.md`, `skills/b/SKILL.md` | Scope |'), [
      battery('sdd-other', '| Regla suelta | `SKILL.md` | x1 |'),
    ]);
    expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('skips a battery without the provenance table', () => {
    const result = measuredCandidates(spec(ROW_0404), [{ skill: 'sdd-validate', lines: ['# Batería', '', '## Escenarios', ''] }]);
    expect(result).toEqual({ lines: ['sin reglas medidas candidatas'], code: 0 });
  });

  it('lists a row once when several rules match', () => {
    const result = measuredCandidates(spec(ROW_0404), [battery('sdd-validate', '| Regla de sdd-validate y Política de modelos | `skills/sdd-validate/SKILL.md` | va1 |')]);
    expect(result?.lines).toEqual(['sdd-validate · va1 · «Regla de sdd-validate y Política de modelos»']);
  });

  it('ignores a short «Qué» literal', () => {
    const result = measuredCandidates(spec('| `mp1` | `a/b.md` | Scope |'), [battery('sdd-verify', '| Regla de mp1 | feature 0185 | mp1 |')]);
    expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('writes no candidates', () => {
    expect(measuredCandidates(spec(PLACEHOLDER), BATTERIES_0404)).toEqual({ lines: ['sin reglas medidas candidatas'], code: 0 });
  });

  it('returns null without the section', () => {
    expect(measuredCandidates(['# Spec', '', '## Scope', '- Entra: x'], BATTERIES_0404)).toBeNull();
  });

  describe('a touched skill named in a row', () => {
    const touchesValidate = spec('| frase «x y z w» | `skills/sdd-validate/SKILL.md:40` | Scope |');
    const verify = (...rows: string[]) => [battery('sdd-verify', ...rows)];

    it('lists a row whose Regla names the skill', () => {
      const result = measuredCandidates(touchesValidate, verify('| Confirma antes de los ejes de sdd-validate | feature 0185 | mp1 |'));
      expect(result?.lines).toEqual(['sdd-verify · mp1 · «Confirma antes de los ejes de sdd-validate»']);
    });

    it('does not match the skill inside a longer name', () => {
      const result = measuredCandidates(touchesValidate, verify('| Confirma antes de sdd-validate-x | feature 0185 | mp1 |'));
      expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
    });

    it('does not match the skill in the prose of Origen', () => {
      const result = measuredCandidates(touchesValidate, verify('| Confirma antes de los ejes | ticket de sdd-validate | mp1 |'));
      expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
    });
  });

  it('skips a provenance table without Origen or Escenarios', () => {
    const sources = { skill: 'sdd-validate', lines: ['## Procedencia de las reglas', '', '| Regla | Fuente | Fallo o motivo |', '| --- | --- | --- |', '| Texto | fuente | motivo |'] };
    expect(measuredCandidates(spec(ROW_0404), [sources])?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('reads a spec and a battery with CRLF line ends', () => {
    const crlf = (lines: string[]) => lines.join('\r\n').split('\n');
    const [verify] = BATTERIES_0404;
    const result = measuredCandidates(crlf(spec(ROW_0404)), [{ skill: verify.skill, lines: crlf(verify.lines) }]);
    expect(result?.lines).toEqual(['sdd-verify · mp1 · «Política de modelos: confirma antes de los ejes de sdd-validate»']);
  });
});

describe('measuredCandidates with Scope lines', () => {
  const withScope = (...scope: string[]) => ['# Spec', '', '## Scope', '', ...scope, '', ...spec(PLACEHOLDER)];
  const CO9 = battery('sdd-propose', '| §1 «What is retired or changes form»: los literales de «Qué» | x | co9 |');
  const VALIDATE = battery('sdd-validate', '| Cierra con el gate | feature 0100 | va1 |', '| Presenta el guion | feature 0101 | va2 |');

  it('lists a row named by a «» literal of a Scope Entra line', () => {
    const result = measuredCandidates(withScope('- Entra: añadir al repaso (§1 «What is retired or changes form») la pasada'), [CO9]);
    expect(result?.lines).toEqual(['sdd-propose · co9 · «§1 «What is retired or changes form»: los literales de «Qué»»']);
  });

  it('lists the battery of a skill named in a Scope Entra line', () => {
    const lines = withScope('- Entra: una frase en `sdd-validate`');
    expect(measuredCandidates(lines, [VALIDATE], (name) => name === 'sdd-validate')?.lines).toEqual([
      'sdd-validate · va1 · «Cierra con el gate»',
      'sdd-validate · va2 · «Presenta el guion»',
    ]);
    expect(measuredCandidates(lines, [VALIDATE], () => false)?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('lists a row whose Origen cites a file of a Scope Entra line', () => {
    const result = measuredCandidates(withScope('- Entra: `skills/x/guide.md`'), [battery('sdd-other', '| Regla de guía | `guide.md` | g1 |')]);
    expect(result?.lines).toEqual(['sdd-other · g1 · «Regla de guía»']);
  });

  it('matches a file named both by its path and by its basename', () => {
    const lines = ['# Spec', '', '## Scope', '', '- Entra: sustituir en `spec-template.md` la frase', '', ...spec('| frase «x y z w» | `skills/sdd-templates/templates/spec-template.md:86` | Scope |')];
    const result = measuredCandidates(lines, [battery('sdd-propose', '| Regla de plantilla | `spec-template.md` | cr1 |')]);
    expect(result?.lines).toEqual(['sdd-propose · cr1 · «Regla de plantilla»']);
  });

  it('ignores a Scope No entra line', () => {
    const result = measuredCandidates(withScope('- No entra: `sdd-validate` ni «What is retired or changes form»'), [CO9, VALIDATE]);
    expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('reads «Entra, si el RED lo exhibe»', () => {
    const result = measuredCandidates(withScope('- Entra, si el RED lo exhibe: «What is retired or changes form»'), [CO9]);
    expect(result?.lines.join('\n')).toContain('co9');
  });

  it('reads only what a Scope Entra line quotes, and no dot as a skill', () => {
    const result = measuredCandidates(withScope('- Entra: `.` y cli/src/x.ts sin comillas'), [battery('sdd-other', '| Una regla . suelta | `x.ts` | d1 |')], () => true);
    expect(result?.lines).toEqual(['sin reglas medidas candidatas']);
  });

  it('joins a Scope Entra line wrapped onto the next line', () => {
    const lines = withScope('- Entra: una frase en', '  `sdd-validate` y nada más');
    expect(measuredCandidates(lines, [VALIDATE], (name) => name === 'sdd-validate')?.lines).toEqual([
      'sdd-validate · va1 · «Cierra con el gate»',
      'sdd-validate · va2 · «Presenta el guion»',
    ]);
  });

  it('writes no candidates with a Scope that names nothing measured', () => {
    expect(measuredCandidates(withScope('- Entra: un verbo nuevo'), [CO9, VALIDATE])).toEqual({ lines: ['sin reglas medidas candidatas'], code: 0 });
  });
});

describe('sdd spec measured', () => {
  const root = mkdtempSync(join(tmpdir(), 'sdd-measured-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'tests/batteries/sdd-verify'), { recursive: true });
  mkdirSync(join(root, 'tests/batteries/empty'), { recursive: true });
  writeFileSync(join(root, 'tests/batteries/sdd-verify/battery.md'), BATTERIES_0404[0].lines.join('\n'));
  const specPath = join(root, 'spec.md');
  writeFileSync(specPath, spec(ROW_0404).join('\n'));
  const bare = join(root, 'bare.md');
  writeFileSync(bare, '# Spec\n\n## Scope\n');

  it('lists the candidates from the batteries of the project root', async () => {
    const outcome = await runSdd(['spec', 'measured', '--artifact', specPath, '--project-root', root]);
    expect(outcome).toMatchObject({ code: 0, lines: ['sdd-verify · mp1 · «Política de modelos: confirma antes de los ejes de sdd-validate»'] });
  });

  it('takes a Scope Entra name as a skill only when its folder exists in the project root', async () => {
    const scoped = join(root, 'scoped.md');
    writeFileSync(scoped, ['# Spec', '', '## Scope', '', '- Entra: `sdd-validate`', '', ...spec(PLACEHOLDER)].join('\n'));
    const listing = () => runSdd(['spec', 'measured', '--artifact', scoped, '--project-root', root]);
    expect(await listing()).toMatchObject({ code: 0, lines: ['sin reglas medidas candidatas'] });
    mkdirSync(join(root, 'skills/sdd-validate'), { recursive: true });
    expect(await listing()).toMatchObject({ code: 0, lines: ['sdd-verify · mp1 · «Política de modelos: confirma antes de los ejes de sdd-validate»'] });
  });

  describe('the paragraph a Scope Entra line rewrites', () => {
    const GRILLING = battery(
      'sdd-grilling',
      '| Descubrimiento abierto, sin recomendación, hipótesis ni menú | RED R5 4 de 4 | g2, g5 |',
      '| Una decisión por turno | RED R1 | g1 |',
    );
    const OTHER = battery('sdd-other', '| Regla de otra skill | feature 0001 | o1 |');
    mkdirSync(join(root, 'tests/batteries/sdd-grilling'), { recursive: true });
    mkdirSync(join(root, 'tests/batteries/sdd-other'), { recursive: true });
    mkdirSync(join(root, 'skills/sdd-spec-writing'), { recursive: true });
    writeFileSync(join(root, 'tests/batteries/sdd-grilling/battery.md'), GRILLING.lines.join('\n'));
    writeFileSync(join(root, 'tests/batteries/sdd-other/battery.md'), OTHER.lines.join('\n'));
    writeFileSync(
      join(root, 'skills/sdd-spec-writing/SKILL.md'),
      [
        '# sdd-spec-writing',
        '',
        '**Get them describing.** While the reason is unknown, keep every question open.',
        "How each question is asked are `sdd-grilling`'s rules.",
        '',
        '**Show, don\'t tell.** How to show the rest is `sdd-other`\'s rule.',
      ].join('\n'),
    );
    const listing = async (entra: string) => {
      const scoped = join(root, 'paragraph.md');
      writeFileSync(scoped, ['# Spec', '', '## Scope', '', entra, '', ...spec(PLACEHOLDER)].join('\n'));
      return runSdd(['spec', 'measured', '--artifact', scoped, '--project-root', root]);
    };

    it('lists the batteries of the skills the paragraph names, and not those of other paragraphs', async () => {
      const outcome = await listing('- Entra: `skills/sdd-spec-writing/SKILL.md`, el párrafo «Get them describing» reescrito');
      expect(outcome).toMatchObject({
        code: 0,
        lines: ['sdd-grilling · g1 · «Una decisión por turno»', 'sdd-grilling · g2, g5 · «Descubrimiento abierto, sin recomendación, hipótesis ni menú»'],
      });
    });

    it('does not read the file without a «» literal', async () => {
      const outcome = await listing('- Entra: `skills/sdd-spec-writing/SKILL.md` reescrito');
      expect(outcome).toMatchObject({ code: 0, lines: ['sin reglas medidas candidatas'] });
    });

    it('does not read a file outside the project root', async () => {
      writeFileSync(join(root, '..', `${basename(root)}-outside.md`), "Get them describing: `sdd-grilling`'s rules.");
      const outcome = await listing(`- Entra: \`../${basename(root)}-outside.md\`, «Get them describing»`);
      rmSync(join(root, '..', `${basename(root)}-outside.md`));
      expect(outcome).toMatchObject({ code: 0, lines: ['sin reglas medidas candidatas'] });
    });
  });

  it('exits 1 without the section', async () => {
    const outcome = await runSdd(['spec', 'measured', '--artifact', bare, '--project-root', root]);
    expect(outcome).toMatchObject({ code: 1, lines: [`${bare}: falta la sección «${HEADING}»`] });
  });

  it('exits 1 with a missing artifact', async () => {
    const missing = join(root, 'nope.md');
    const outcome = await runSdd(['spec', 'measured', '--artifact', missing, '--project-root', root]);
    expect(outcome).toMatchObject({ code: 1, lines: [`no existe el artefacto: ${missing}`] });
  });

  it('exits 2 without --artifact', async () => {
    expect((await runSdd(['spec', 'measured'])).code).toBe(2);
  });

  it('rejects --path', async () => {
    const outcome = await runSdd(['spec', 'measured', '--artifact', specPath, '--path', root]);
    expect(outcome.code).toBe(2);
    expect(outcome.stderr.join('\n')).toContain('la raíz del proyecto va en --project-root');
  });
});
