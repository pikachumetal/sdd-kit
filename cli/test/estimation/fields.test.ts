import { describe, it, expect } from 'vitest';
import { toMoney } from '../../src/estimation/fields.ts';

describe('toMoney', () => {
  it('lee la cifra de una línea de coste con precio prestado', () => {
    expect(toMoney('1,25 $ (hilo 0,95 $ + subagentes 0,30 $) (claude-opus-5-7 con precio de claude-opus-5-6)')).toBe('1.25');
  });
});
