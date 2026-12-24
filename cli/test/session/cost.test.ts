import { describe, it, expect } from 'vitest';
import { priceSource } from '../../src/session/cost.ts';

const table = (...models: string[]) => Object.fromEntries(models.map((model) => [model, {}]));

describe('priceSource', () => {
  it.each([
    ['su propia fila', 'claude-opus-5-6', ['claude-opus-5', 'claude-opus-5-6'], 'claude-opus-5-6'],
    ['la anterior más cercana, no la más reciente', 'claude-opus-5-3', ['claude-opus-5-6', 'claude-opus-4-5', 'claude-opus-5'], 'claude-opus-5'],
    ['las versiones como números', 'claude-opus-5-12', ['claude-opus-5-10', 'claude-opus-5-9'], 'claude-opus-5-10'],
    ['la más antigua si no hay anterior', 'claude-opus-4-8', ['claude-opus-5-6', 'claude-opus-5'], 'claude-opus-5'],
    ['la fecha no es la versión menor', 'claude-sonnet-4-5', ['claude-sonnet-5', 'claude-sonnet-4-20250514'], 'claude-sonnet-4-20250514'],
    ['la primera de dos filas de la misma versión', 'claude-haiku-4-5', ['claude-haiku-4-5-20251001', 'claude-haiku-4-5-20251101'], 'claude-haiku-4-5-20251001'],
    ['otro :fast, no la fila normal más cercana', 'claude-opus-5-7:fast', ['claude-opus-5-6', 'claude-opus-5:fast'], 'claude-opus-5:fast'],
  ])('%s', (_rule, model, rows, expected) => {
    expect(priceSource(model, table(...rows))).toBe(expected);
  });

  it.each([
    ['la familia no está', 'claude-fable-5-2', ['claude-opus-5']],
    ['un :fast con filas normales solamente', 'claude-opus-5-6:fast', ['claude-opus-5-6']],
    ['un modelo normal con filas :fast solamente', 'claude-opus-5-6', ['claude-opus-5-6:fast']],
    ['un id con otra forma', 'claude-3-5-sonnet-20241022', ['claude-sonnet-5']],
  ])('sin precio: %s', (_rule, model, rows) => {
    expect(priceSource(model, table(...rows))).toBeNull();
  });
});
