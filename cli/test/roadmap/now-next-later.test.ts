import { describe, it, expect } from 'vitest';
import { brief, checkProject, header, laterRow, lineOf, row, separator, templateLines, validRoadmap } from './project.ts';

const stateHelp = '⏳, 🔄, ✅, 🧪 validación diferida a…, ⏸️ aparcada: …';
const titleHelp = '«## Now» ni «## Now — <versión> · en preparación|comprometida»';
const releasedChangelog = (entry: string) => ['# Changelog', '', '## [1.4.0] - 2026-09-01', '', '### Added', '', entry];

function lines(): string[] {
  return [...validRoadmap];
}

describe('sdd roadmap check: secciones de ROADMAP.md', () => {
  it('a valid ROADMAP.md passes', async () => {
    const result = await checkProject({ roadmap: lines() });
    expect(result.lines).toEqual(['Roadmap válido']);
    expect(result.code).toBe(0);
  });

  it('flags a ROADMAP.md row with a different cell count', async () => {
    const roadmap = lines();
    const index = roadmap.indexOf(laterRow);
    roadmap[index] = laterRow.replace('|  |  |', '|  ||  |');
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea ${index + 1}: la fila tiene 10 celdas y la cabecera 9`);
    expect(result.code).toBe(1);
  });

  it('requires Now, Next and Later in order, only tables', async () => {
    const roadmap = [
      '# Roadmap — salas', '', '## Now', '', header, separator, row({ id: '0012' }), '',
      'Criterio: primero lo que ven los usuarios', '', '',
      '## Backlog', '', header, separator, laterRow, '',
      '## Next', '', header, separator, row({ id: '0014' }),
    ];
    const result = await checkProject({ roadmap });
    expect(result.lines).toEqual(
      expect.arrayContaining([
        'ROADMAP.md: línea 9: prosa en «Now»; el roadmap solo lleva tablas',
        'ROADMAP.md: línea 12: sección «Backlog» fuera de la plantilla',
        'ROADMAP.md: falta la sección «Later»',
      ]),
    );
    expect(result.code).toBe(1);
  });

  it('reports Next before Now', async () => {
    const roadmap = [
      '# Roadmap — salas', '', '## Next', '', header, separator, row({ id: '0014' }), '',
      '## Now', '', header, separator, row({ id: '0012' }), '',
      '## Later', '', header, separator, laterRow,
    ];
    expect((await checkProject({ roadmap })).lines).toContain('ROADMAP.md: línea 9: «Now» va antes que «Next»');
  });

  it('accepts the profile line under Now and nothing else', async () => {
    const extraLine = lines();
    extraLine.splice(5, 0, 'en preparación');
    expect((await checkProject({ roadmap: extraLine })).lines).toContain('ROADMAP.md: línea 6: prosa en «Now»; el roadmap solo lleva tablas');
    const underNext = lines();
    underNext.splice(12, 0, 'Perfil de control: pair');
    expect((await checkProject({ roadmap: underNext })).lines).toContain('ROADMAP.md: línea 13: prosa en «Next»; el roadmap solo lleva tablas');
  });
});

describe('sdd roadmap check: el título de Now', () => {
  it.each(['## Now — 2.4.0', '## Now — 2.4.0 · próxima', '## Now: 2.4.0'])('rejects the title %s', async (title) => {
    const roadmap = lines();
    roadmap[2] = title;
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea 3: «${title.slice(3)}» no es ${titleHelp}`);
    expect(result.code).toBe(1);
  });

  it.each(['## Now', '## Now — 2.4.0 · en preparación', '## Now — 2.4.0 · comprometida'])('accepts the title %s', async (title) => {
    const roadmap = lines();
    roadmap[2] = title;
    expect((await checkProject({ roadmap })).lines).toEqual(['Roadmap válido']);
  });
});

describe('sdd roadmap check: las filas de ROADMAP.md', () => {
  it('checks header, state, task, brief, size and ids of each row', async () => {
    const roadmap = [
      '# Roadmap — salas', '', '## Now', '', header, separator,
      row({ id: '0011' }),
      row({ id: '0012', state: 'hecho' }),
      row({ id: '0013', task: `Aviso semanal<br>*Cada lunes.*${brief}` }),
      row({ id: '0014', task: '**Exportar a CSV**<br>*Las reservas del mes.*' }),
      row({ id: '0015', after: '0099', size: 'XL' }),
      '', '## Next', '| Id | Tarea | Estado |', '| --- | --- | --- |', '| 0016 | **Informe** | ⏳ |', '',
      '## Later', '', header, separator, '| B3 | — | **Reservar con un código QR**<br>*Desde el móvil.* | ⏳ |  |  |  |  |',
    ];
    const result = await checkProject({ roadmap, mode: 'sequence' });
    expect(result.lines).toEqual(
      expect.arrayContaining([
        `ROADMAP.md: línea 8: estado «hecho» no admitido: ${stateHelp}`,
        'ROADMAP.md: línea 9: la «Tarea» no empieza por «**<título>**»',
        'ROADMAP.md: línea 10: la fila 0014 no lleva brief («<details>»)',
        'ROADMAP.md: línea 11: «Tras» nombra 0099, que no está en el roadmap ni en CHANGELOG.md',
        'ROADMAP.md: línea 11: tamaño «XL» no admitido: S, M, L',
        `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «${header}»`,
        'ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve',
      ]),
    );
    expect(result.code).toBe(1);
  });

  it('a Now or Next row needs a size', async () => {
    const roadmap = lines();
    roadmap[15] = row({ id: '0014', after: '0012, 0013', size: '' });
    expect((await checkProject({ roadmap })).lines).toContain('ROADMAP.md: línea 16: tamaño «» no admitido: S, M, L');
  });

  it('rejects a B id in Now or Next in sequence', async () => {
    const roadmap = lines();
    roadmap[15] = row({ id: 'B3', size: 'S' });
    expect((await checkProject({ roadmap, mode: 'sequence' })).lines).toContain('ROADMAP.md: línea 16: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve');
  });

  it('accepts a sequence id in Later in sequence', async () => {
    expect((await checkProject({ roadmap: lines(), mode: 'sequence' })).lines).toEqual(['Roadmap válido']);
  });

  it('rejects — and 0000 in sequence', async () => {
    const roadmap = lines();
    roadmap[21] = laterRow.replace('| 0020 |', '| — |');
    roadmap[15] = row({ id: '0000', after: '0012, 0013', size: 'S' });
    const result = (await checkProject({ roadmap, mode: 'sequence' })).lines;
    expect(result).toContain('ROADMAP.md: línea 22: el id «—» no es de la secuencia: resérvale uno con sdd id next --reserve');
    expect(result).toContain('ROADMAP.md: línea 16: el id «0000» no es de la secuencia: resérvale uno con sdd id next --reserve');
  });

  it('rejects a B id in tracker', async () => {
    const roadmap = lines();
    roadmap[21] = laterRow.replace('| 0020 |', '| B3 |');
    expect((await checkProject({ roadmap })).lines).toContain('ROADMAP.md: línea 22: el id «B3» ya no se usa: usa el del ticket o 0000');
  });

  it('accepts 0000 in Later in tracker', async () => {
    const roadmap = [...lines(), laterRow.replace('| 0020 |', '| 0000 |'), laterRow.replace('| 0020 |', '| 0000 |')];
    expect((await checkProject({ roadmap, mode: 'tracker' })).lines).toEqual(['Roadmap válido']);
  });

  it('rejects an active state in Later', async () => {
    const roadmap = lines();
    roadmap[21] = laterRow.replace('⏳', '🔄');
    expect((await checkProject({ roadmap })).lines).toContain('ROADMAP.md: línea 22: estado «🔄» no admitido en «Later»: ⏳, ⏸️ aparcada: …');
  });

  it('accepts Tras ids named by the changelog as whole words', async () => {
    const roadmap = lines();
    roadmap[15] = row({ id: '0014', after: '0011, 0013', size: 'S' });
    const named = await checkProject({ roadmap, changelog: releasedChangelog('- **Feature 0011** — Aviso por correo.') });
    expect(named.lines).toEqual(['Roadmap válido']);
    const inside = await checkProject({ roadmap, changelog: releasedChangelog('- **Feature 0110** — Aviso por SMS.') });
    expect(inside.lines).toContain('ROADMAP.md: línea 16: «Tras» nombra 0011, que no está en el roadmap ni en CHANGELOG.md');
  });

  it('checks each id of Tras', async () => {
    const roadmap = lines();
    roadmap[15] = row({ id: '0014', after: '0012,0099', size: 'S' });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain('ROADMAP.md: línea 16: «Tras» nombra 0099, que no está en el roadmap ni en CHANGELOG.md');
    expect(result.lines.join('\n')).not.toMatch(/nombra 0012/);
  });

  it('keeps escaped pipes inside the brief', async () => {
    const roadmap = lines();
    const escaped = brief.replace('**Salda:** nada', '**Salda:** la fila de la planta \\| nada');
    roadmap[15] = row({ id: '0014', task: `**Exportar a CSV**<br>*Las reservas del mes.*${escaped}`, after: '0012, 0013', size: 'S' });
    expect((await checkProject({ roadmap })).lines).toEqual(['Roadmap válido']);
  });
});

describe('sdd roadmap check: la plantilla de ROADMAP.md', () => {
  it('the template without its help passes', async () => {
    const roadmap = templateLines('now-next-later-template.md').filter((line) => !line.startsWith('>'));
    expect((await checkProject({ roadmap })).lines).toEqual(['Roadmap válido']);
  });

  it('the untouched template only fails because of its help', async () => {
    const result = await checkProject({ roadmap: templateLines('now-next-later-template.md') });
    expect(result.code).toBe(1);
    expect(result.lines.filter((line) => !line.includes('prosa en'))).toEqual([]);
  });
});

function build({ now = [], next = [], later = [laterRow] }: { now?: string[]; next?: string[]; later?: string[] }): string[] {
  return [
    '# Roadmap — salas', '', '## Now — 1.5.0 · en preparación', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later,
  ];
}

const orderMsg = 'Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas';

describe('sdd roadmap check: cada fila en la sección de su estado', () => {
  it('flags ✅ and 🔄 in Next as «va en Now», and ⏸️ in Now as «va en Later»', async () => {
    const done = row({ id: '0101', state: '✅' });
    const started = row({ id: '0103', state: '🔄', assignee: 'Ana' });
    const paused = row({ id: '0102', state: '⏸️ aparcada: a la espera' });
    const roadmap = build({ now: [paused], next: [done, started] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toEqual(
      expect.arrayContaining([
        `ROADMAP.md: línea ${lineOf(roadmap, done)}: la 0101 está ✅: va en Now`,
        `ROADMAP.md: línea ${lineOf(roadmap, started)}: la 0103 está 🔄: va en Now`,
        `ROADMAP.md: línea ${lineOf(roadmap, paused)}: la 0102 está ⏸️ aparcada: va en Later`,
      ]),
    );
    expect(result.code).toBe(1);
  });

  it('keeps 🔄/🧪/✅ in Later with «no admitido», not «va en Now»', async () => {
    const started = row({ id: '0205', state: '🔄', assignee: 'Ana' });
    const roadmap = build({ now: [row({ id: '0201', state: '🔄' })], later: [started] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea ${lineOf(roadmap, started)}: estado «🔄» no admitido en «Later»: ⏳, ⏸️ aparcada: …`);
    expect(result.lines.join('\n')).not.toContain('va en Now');
  });

  it('flags ⏳ in Now as «va en Next»', async () => {
    const pending = row({ id: '0104', state: '⏳', assignee: 'Ana' });
    const roadmap = build({ now: [pending] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea ${lineOf(roadmap, pending)}: la 0104 está ⏳: va en Next`);
    expect(result.code).toBe(1);
  });

  it('accepts ⏳ in Next and in Later', async () => {
    const roadmap = build({ next: [row({ id: '0105', state: '⏳' })], later: [laterRow] });
    expect((await checkProject({ roadmap })).lines.join('\n')).not.toMatch(/va en Next|va en Now/);
  });

  it('flags 🧪 in Next as «va en Now»', async () => {
    const deferred = row({ id: '0206', state: '🧪 validación diferida a 2.0.0' });
    const roadmap = build({ now: [row({ id: '0201', state: '🔄' })], next: [deferred] });
    expect((await checkProject({ roadmap })).lines).toContain(`ROADMAP.md: línea ${lineOf(roadmap, deferred)}: la 0206 está 🧪: va en Now`);
  });
});

describe('sdd roadmap check: la persona va en «Asignada a»', () => {
  it.each(['⏳ Ana', '🔄 Ana', '✅ Ana', '🔄 en curso'])('rejects the state %s', async (state) => {
    const named = row({ id: '0943', state });
    const roadmap = build(state.startsWith('⏳') ? { next: [named] } : { now: [named] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toEqual([`ROADMAP.md: línea ${lineOf(roadmap, named)}: estado «${state}» con texto de más: la persona va en «Asignada a»`]);
    expect(result.code).toBe(1);
  });

  it('accepts the arrow of a closed spike, and a person, — or nothing in the columns', async () => {
    const roadmap = build({
      now: [row({ id: '0940', state: '✅ → 0500, 0501', assignee: 'Ana', reporter: 'Luis' })],
      next: [row({ id: '0943', assignee: 'Ana' }), row({ id: '0944', assignee: '', reporter: '' }), row({ id: '0945' })],
      later: [row({ id: '0946', state: '⏸️ aparcada: a la espera', assignee: 'Ana' })],
    });
    const { lines: said } = await checkProject({ roadmap });
    expect(said.filter((line) => !line.includes(': aviso: '))).toEqual(['Roadmap válido']);
  });
});

describe('sdd roadmap check: la prioridad', () => {
  const pending = (id: string, priority: string) => row({ id, state: '⏳', priority });
  const nextOrderMsg = 'Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial';
  const unknown = (level: string) => `prioridad «${level}» no admitida: Blocker, Critical, Major, Minor, Trivial`;

  it('flags an unordered Next once, at the first row sort would move', async () => {
    const roadmap = build({ next: [pending('0950', '—'), pending('0951', 'Minor'), pending('0952', 'Critical')] });
    const result = await checkProject({ roadmap });
    expect(result.lines.filter((line) => line.includes('ordenada'))).toEqual([`ROADMAP.md: línea ${lineOf(roadmap, pending('0950', '—'))}: ${nextOrderMsg}`]);
    expect(result.code).toBe(1);
  });

  it('accepts an ordered Next, and any order in Now and Later', async () => {
    const roadmap = build({
      now: [row({ id: '0970', state: '🔄', priority: 'Trivial' }), row({ id: '0971', state: '🔄', priority: 'Blocker' })],
      next: [pending('0952', 'Critical'), pending('0950', '—'), pending('0953', 'Major'), pending('0954', ''), pending('0951', 'Minor')],
      later: [pending('0973', 'Trivial'), pending('0974', 'Blocker')],
    });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain('Roadmap válido');
    expect(result.code).toBe(0);
  });

  it.each(['Alta', 'critical'])('flags «%s» in the three sections', async (level) => {
    const rows = [row({ id: '0970', state: '🔄', priority: level }), pending('0950', level), pending('0973', level)];
    const roadmap = build({ now: [rows[0]!], next: [rows[1]!], later: [rows[2]!] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toEqual(expect.arrayContaining(rows.map((line) => `ROADMAP.md: línea ${lineOf(roadmap, line)}: ${unknown(level)}`)));
    expect(result.code).toBe(1);
  });

  it('an unknown level does not also report the order', async () => {
    const result = await checkProject({ roadmap: build({ next: [pending('0950', 'Minor'), pending('0951', 'Alta')] }) });
    expect(result.lines.join('\n')).toContain(unknown('Alta'));
    expect(result.lines.join('\n')).not.toContain('ordenada');
  });
});

describe('sdd roadmap check: orden de Now y Later', () => {
  it('flags an unordered Now once, at the first row sort would move', async () => {
    const started = row({ id: '0202', state: '🔄', assignee: 'Ana' });
    const roadmap = build({ now: [started, row({ id: '0203', state: '✅' }), row({ id: '0204', state: '🔄', assignee: 'Ana' })] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea ${lineOf(roadmap, started)}: ${orderMsg}`);
    expect(result.lines.filter((line) => line.includes('Now no está ordenada'))).toHaveLength(1);
    expect(result.code).toBe(1);
  });

  it('flags a 🔄 with no owner above a 🔄 owner, and two owners interleaved', async () => {
    const noOwnerFirst = build({ now: [row({ id: '0210', state: '🔄' }), row({ id: '0211', state: '🔄', assignee: 'Ana' })] });
    expect((await checkProject({ roadmap: noOwnerFirst })).lines.join('\n')).toContain('Now no está ordenada');
    const interleaved = build({ now: [row({ id: '0212', state: '🔄', assignee: 'Ana' }), row({ id: '0213', state: '🔄', assignee: 'Bea' }), row({ id: '0214', state: '🔄', assignee: 'Ana' })] });
    expect((await checkProject({ roadmap: interleaved })).lines.join('\n')).toContain('Now no está ordenada');
    const grouped = build({ now: [row({ id: '0215', state: '🔄', assignee: 'Ana' }), row({ id: '0216', state: '🔄', assignee: 'Ana' }), row({ id: '0217', state: '🔄', assignee: 'Bea' })] });
    expect((await checkProject({ roadmap: grouped })).lines.join('\n')).not.toContain('Now no está ordenada');
  });

  it('groups 🧪 rows by person too', async () => {
    const deferred = (id: string, assignee: string) => row({ id, state: '🧪 validación diferida a 2.0', assignee });
    const roadmap = build({ now: [deferred('0212', 'Ana'), deferred('0213', 'Bea'), deferred('0214', 'Ana')] });
    expect((await checkProject({ roadmap })).lines.join('\n')).toContain('Now no está ordenada');
  });

  it('flags a Later with ⏸️ above ⏳', async () => {
    const paused = row({ id: '0220', state: '⏸️ aparcada: a la espera' });
    const roadmap = build({ now: [row({ id: '0201', state: '🔄' })], later: [paused, row({ id: '0221', state: '⏳' })] });
    const result = await checkProject({ roadmap });
    expect(result.lines).toContain(`ROADMAP.md: línea ${lineOf(roadmap, paused)}: Later no está ordenada: ⏳ antes de ⏸️`);
    expect(result.code).toBe(1);
  });

  it('does not count rows out of their section in the Now order check', async () => {
    const done = row({ id: '0230', state: '✅' });
    const roadmap = build({ now: [row({ id: '0201', state: '🔄' })], next: [done] });
    expect((await checkProject({ roadmap })).lines.join('\n')).not.toContain('Now no está ordenada');
    const pendingFirst = build({ now: [row({ id: '0231', state: '⏳' }), row({ id: '0232', state: '✅' })] });
    expect((await checkProject({ roadmap: pendingFirst })).lines.join('\n')).not.toContain('Now no está ordenada');
  });

  it('does not order Next by owner', async () => {
    const roadmap = build({ now: [row({ id: '0201', state: '🔄' })], next: [row({ id: '0240', state: '⏳', assignee: 'Ana' }), row({ id: '0241', state: '⏳' })] });
    const result = await checkProject({ roadmap });
    expect(result.code).toBe(0);
    expect(result.lines.join('\n')).not.toContain('ordenada');
  });

  it('passes a Now and Later that are already ordered', async () => {
    const roadmap = build({
      now: [row({ id: '0250', state: '✅' }), row({ id: '0251', state: '🔄', assignee: 'Ana' }), row({ id: '0252', state: '🔄', assignee: 'Ana' }), row({ id: '0253', state: '🔄', assignee: 'Bea' })],
      next: [row({ id: '0254', state: '⏳' }), row({ id: '0260', state: '⏳' })],
      later: [row({ id: '0270', state: '⏳' }), row({ id: '0271', state: '⏸️ aparcada: a la espera' })],
    });
    const result = await checkProject({ roadmap });
    expect(result.code).toBe(0);
    expect(result.lines.join('\n')).not.toMatch(/ordenada|va en Now|va en Later/);
  });
});
