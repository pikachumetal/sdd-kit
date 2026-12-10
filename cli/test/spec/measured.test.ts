import { afterAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
