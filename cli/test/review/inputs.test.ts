import { describe, it, expect } from 'vitest';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { architectureLineOf, codeConstraints, e2eFields, reviewFocusOf } from '../../src/review/inputs.ts';
import { linesOf, sectionOf } from '../../src/review/markdown.ts';

const PLAN_TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'skills', 'sdd-templates', 'templates', 'plan-template.md');

function projectWith(operations: string): string {
  const root = mkdtempSync(join(tmpdir(), 'review-inputs-'));
  mkdirSync(join(root, '.docs', 'sdd', 'steering'), { recursive: true });
  writeFileSync(join(root, '.docs', 'sdd', 'steering', 'operations.md'), operations);
  return root;
}

function planFile(text: string): string {
  const path = join(mkdtempSync(join(tmpdir(), 'review-plan-')), 'plan.md');
  writeFileSync(path, text);
  return path;
}

const MULTILINE_E2E = [
  '# Operations',
  '',
  '## Testing',
  '',
  '- **Suites**: `e2e` · `npm run e2e`',
  '- **Flujos core**:',
  '  - sumar una columna · `e2e/0012-sum-row.spec.ts` › la fila de total suma la columna',
  '  - exportar la hoja a PDF · `e2e/0015-export-pdf.spec.ts` › exporta la hoja a PDF',
  '  - **Títulos heredados**: la fila de total suma la columna',
  '- **Presupuesto E2E**: `10 min`',
  '- **Retries**: `0` en local; `2` en CI',
  '- **Timeouts**: por defecto',
  '',
  '## Entornos',
].join('\n');

describe('e2eFields', () => {
  it('keeps the flows listed one per line under Flujos core', () => {
    const fields = e2eFields(projectWith(MULTILINE_E2E));
    expect(fields).toContain('  - sumar una columna · `e2e/0012-sum-row.spec.ts` › la fila de total suma la columna');
    expect(fields).toContain('  - exportar la hoja a PDF · `e2e/0015-export-pdf.spec.ts` › exporta la hoja a PDF');
    expect(fields).toContain('  - **Títulos heredados**: la fila de total suma la columna');
    expect(fields).toContain('- **Retries**: `0` en local; `2` en CI');
    expect(fields).not.toContain('Presupuesto E2E');
  });

  it('reads the fields of a CRLF operations.md', () => {
    const fields = e2eFields(projectWith(MULTILINE_E2E.replaceAll('\n', '\r\n')));
    expect(fields).toContain('  - exportar la hoja a PDF');
    expect(fields).not.toContain('\r');
  });

  it('says sin E2E declarados without Flujos core or Camino crítico', () => {
    expect(e2eFields(projectWith('# Operations\n\n## Testing\n\n- **Retries**: 0\n'))).toBe('sin E2E declarados');
  });
});

describe('the plan template, untouched', () => {
  it('leaves the architecture line unfilled, which is not a sí', () => {
    expect(architectureLineOf(PLAN_TEMPLATE)?.startsWith('sí')).toBe(false);
  });

  it('gives its De código block, up to De proceso', () => {
    const block = codeConstraints(mkdtempSync(join(tmpdir(), 'review-root-')), PLAN_TEMPLATE, null);
    expect(block).toContain('- <restricción, con el valor exacto de la spec>');
    expect(block).not.toContain('De proceso');
  });

  it('gives its Review Focus with the <…> copied and stops at the rule', () => {
    const focus = reviewFocusOf(PLAN_TEMPLATE) ?? '';
    expect(focus).toContain('- <entrada o condición> → <comportamiento esperado>');
    expect(focus).not.toContain('Phase -1');
    expect(focus).not.toContain('---');
  });
});

describe('a plan filled halfway', () => {
  const half = planFile([
    '# Plan',
    '',
    '**Eje Arquitectura**: sí — módulo nuevo `src/review/`',
    '',
    '## Restricciones globales',
    '',
    '### De código',
    '',
    '- Funciones de 20 líneas como mucho.',
    '',
    '### De proceso',
    '',
    '- <regla de proceso>',
    '',
    '## Review Focus',
    '',
    '- <entrada o condición> → <comportamiento esperado> · Task <n>, `<nombre del test>`',
    '',
    '---',
    '',
    '## 1. Decisiones técnicas',
  ].join('\n'));

  it('raises the architecture axis from its filled line', () => {
    expect(architectureLineOf(half)?.startsWith('sí')).toBe(true);
  });

  it('takes the filled De código and the unfilled Review Focus as they are', () => {
    expect(codeConstraints('.', half, null)).toBe('- Funciones de 20 líneas como mucho.');
    expect(reviewFocusOf(half)).toBe('- <entrada o condición> → <comportamiento esperado> · Task <n>, `<nombre del test>`');
  });

  it('prefers --constraints over the plan', () => {
    expect(codeConstraints('.', half, '  - Dado a mano.\n')).toBe('- Dado a mano.');
  });
});

describe('sectionOf', () => {
  it('ends a section at the next heading of the same or higher level', () => {
    const lines = linesOf('## A\n\nuno\n\n### A.1\n\ndos\n\n## B\n\ntres\n');
    expect(sectionOf(lines, (title) => title === 'A')).toBe('uno\n\n### A.1\n\ndos');
  });
});
