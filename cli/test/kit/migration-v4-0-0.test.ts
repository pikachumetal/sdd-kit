import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { repoRoot, sddFolder, runSdd } from '../capability/helpers.ts';
import { header, separator } from '../roadmap/project.ts';

const migration = join(repoRoot, 'skills/sdd-upgrade/references/migrations/v4.0.0.md');
const legacyHeader = '| Id | Externo | Tarea | Estado | Tras | Tamaño |';
const legacySeparator = '| --- | --- | --- | --- | --- | --- |';

function legacyRow(id: string, state: string): string {
  return `| ${id} | — | **Aviso ${id}**<br>*Avisa por correo.*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** \`src/avisos.js\`</details> | ${state} | — | M |`;
}

function roadmap(tableHeader: string, tableSeparator: string): string {
  const table = (...rows: string[]) => [tableHeader, tableSeparator, ...rows, ''];
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    ...table(legacyRow('0944', '🔄 Luis')),
    '## Next', '', ...table(legacyRow('0943', '⏳ Ana'), legacyRow('0950', '⏳ Ana')),
    '## Later', '', ...table(),
  ].join('\n');
}

describe('migración v4.0.0', () => {
  it('prescribe sort, el marcador, el sync de las ramas abiertas y su verificación', () => {
    expect(existsSync(migration)).toBe(true);
    const text = readFileSync(migration, 'utf8');
    expect(text).toContain('roadmap sort ROADMAP.md');
    expect(text).toContain('"version": "4.0.0"');
    expect(text).toContain('sdd merge --sync');
    expect(text).toContain('Roadmap válido');
  });

  it('busca las reglas de prioridad del proyecto en un paso que corre siempre, antes del marcador', () => {
    const steps = readFileSync(migration, 'utf8').split(/^(?=\d+\. )/m);
    const at = steps.findIndex((step) => step.includes('.agents/skills/'));
    const marker = steps.findIndex((step) => step.includes('"version": "4.0.0"'));

    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(marker);
    for (const place of ['CLAUDE.md', 'AGENTS.md', 'PRODUCT.md', 'steering/', 'capabilities/', '.claude/skills/', '«Prioridad»', '**gate**']) {
      expect(steps[at]).toContain(place);
    }
    expect(steps[at]).not.toContain('unless it already ran');
  });

  it.each([
    ['seis columnas', legacyHeader, legacySeparator],
    ['lo que deja v3.0.0.md: cabecera de nueve y filas de seis', header, separator],
  ])('pasa los nombres del Estado a «Asignada a» desde %s', async (_name, tableHeader, tableSeparator) => {
    const sdd = sddFolder({});
    const root = dirname(dirname(sdd));
    const file = join(root, 'ROADMAP.md');
    writeFileSync(file, roadmap(tableHeader, tableSeparator));

    const sorted = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);

    expect(sorted.lines.some((line) => line.startsWith('Ana: 2 ⏳ asignadas (0943, 0950)'))).toBe(true);
    expect((await runSdd(['roadmap', 'check', '--path', sdd])).lines).toContain('Roadmap válido');
    const text = readFileSync(file, 'utf8');
    expect(text).toMatch(/^\| 0943 \|.*\| ⏳ \| — \| M \| Ana \| — \| — \|$/m);
    expect(text).toMatch(/^\| 0950 \|.*\| ⏳ \| — \| M \| Ana \| — \| — \|$/m);
    expect(text).toMatch(/^\| 0944 \|.*\| 🔄 \| — \| M \| Luis \| — \| — \|$/m);
    expect(text.indexOf('| 0943 |')).toBeLessThan(text.indexOf('| 0950 |'));
  });
});
