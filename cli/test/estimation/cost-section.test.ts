import { describe, it, expect } from 'vitest';
import { build, project } from './helpers.ts';

const walkthrough = (folder: string): string =>
  ['---', `id: ${folder}`, '---', '', '# Walkthrough', '', '## 2. Tiempo y coste: estimado vs real', '', '- Tipo: backend', '- Estimación de implementación (del plan): 1h', '- Esfuerzo real: 2 h', ''].join('\n');

const measured = (name: string, thread: number, usd: number | null, subagents = 0): Record<string, unknown> => ({
  name,
  measured: true,
  threadTokens: thread,
  subagentTokens: subagents,
  threadUsd: usd,
  subagentUsd: usd === null ? null : 0,
  usd,
});

const unmeasured = (name: string): Record<string, unknown> => ({ name, measured: false, reason: 'sin eventos: su coste queda en spec', threadTokens: null, subagentTokens: null, threadUsd: null, subagentUsd: null, usd: null });

const clock = [{ name: 'implementacion', ceremony: false, measured: true, agentSeconds: 900, execSeconds: 2700, waitSeconds: 0, idleSeconds: 0, gateSeconds: 0, estimateHours: 1 }];

const timing = (cost: unknown, withinMargin = true): string => JSON.stringify({ version: 1, measured: true, withinMargin, phases: clock, ...(cost === undefined ? {} : { cost }) });

const folders = {
  a: '20261201-100000-feature-0395-a',
  b: '20261202-100000-feature-0396-b',
  c: '20261203-100000-feature-0398-c',
};

const costA = { measured: true, phases: [measured('spec', 9_400_000, 4.85), unmeasured('plan'), measured('implementacion', 20_000_000, 6), measured('revision', 16_000_000, 9, 2_000_000), measured('cierre', 15_000_000, 4)] };
const costB = { measured: true, phases: [measured('spec', 8_000_000, 3.15), measured('plan', 1_000_000, 0.5), measured('implementacion', 25_000_000, 7), measured('revision', 20_000_000, 10), measured('cierre', 16_000_000, null)] };

function files(costs: { a?: unknown; b?: unknown; c?: unknown }): Record<string, string> {
  return {
    [`changes/${folders.a}/walkthrough.md`]: walkthrough(folders.a),
    [`changes/${folders.a}/timing.json`]: timing(costs.a, false),
    [`changes/${folders.b}/walkthrough.md`]: walkthrough(folders.b),
    [`changes/${folders.b}/timing.json`]: timing(costs.b),
    [`changes/${folders.c}/walkthrough.md`]: walkthrough(folders.c),
    [`changes/${folders.c}/timing.json`]: timing(costs.c),
  };
}

const withCost = (): string => build(project(files({ a: costA, b: costB }))).text;
const lines = (text: string): string[] => text.split('\n');

describe('el log da el coste por fase', () => {
  it('escribe la cabecera tras Tiempos por fase', () => {
    const text = withCost();
    expect(text.indexOf('## Coste por fase')).toBeGreaterThan(text.indexOf('## Tiempos por fase'));
    const all = lines(text);
    expect(all.slice(all.indexOf('## Coste por fase')).find((line) => line.startsWith('|'))).toBe('| Id | spec | plan | implementación | revisión | cierre | Total ($) |');
  });

  it('da una fila por cierre con coste', () => {
    const all = lines(withCost());
    expect(all).toContain('| 0395 | 9.4 M · 4.85 $ | — | 20 M · 6 $ | 18 M · 9 $ | 15 M · 4 $ | 23.85 $ |');
    expect(all).toContain('| 0396 | 8 M · 3.15 $ | 1 M · 0.5 $ | 25 M · 7 $ | 20 M · 10 $ | 16 M · sin precio | sin precio |');
    expect(all.filter((line) => line.startsWith('| 0398 |') && line.includes(' M · '))).toEqual([]);
  });

  it('da la mediana', () => {
    expect(lines(withCost())).toContain('| **Mediana** | 8.7 M · 4 $ | 1 M · 0.5 $ | 22.5 M · 6.5 $ | 19 M · 9.5 $ | 15.5 M · 4 $ | 23.85 $ |');
  });

  it('no cambia las demás secciones', () => {
    const text = withCost();
    const without = build(project(files({}))).text;
    expect(text.slice(0, text.indexOf('\n## Coste por fase'))).toBe(without.slice(0, without.indexOf('\n## Coste por fase')));
  });

  it('sin datos', () => {
    expect(build(project(files({}))).text).toContain('## Coste por fase\n\nSin datos: ningún timing.json lleva coste.');
  });

  it('salta un timing.json de otra versión', () => {
    const future = { ...files({ b: costB }), [`changes/${folders.b}/timing.json`]: JSON.stringify({ ...JSON.parse(timing(costB)), version: 2 }) };
    expect(build(project(future)).text).toContain('## Coste por fase\n\nSin datos: ningún timing.json lleva coste.');
  });

  it('salta un timing.json ilegible', () => {
    const broken = { ...files({ b: costB }), [`changes/${folders.c}/timing.json`]: '{ no es json' };
    const all = lines(build(project(broken)).text);
    expect(all).toContain('| 0396 | 8 M · 3.15 $ | 1 M · 0.5 $ | 25 M · 7 $ | 20 M · 10 $ | 16 M · sin precio | sin precio |');
    expect(all.filter((line) => line.startsWith('| 0398 |') && line.includes(' M · '))).toEqual([]);
  });
});
