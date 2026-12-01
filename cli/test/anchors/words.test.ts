import { describe, it, expect } from 'vitest';
import { countWords, documentRows, renderAnchors } from '../../src/anchors/words.ts';

const before = new Map([['PRODUCT.md', 800], ['.docs/sdd/capabilities/salas.md', 1200], ['.docs/sdd/steering/debt.md', 500]]);
const after = new Map([['PRODUCT.md', 845], ['.docs/sdd/capabilities/salas.md', 1470], ['.docs/sdd/capabilities/avisos.md', 300]]);

describe('anchor words, sin git', () => {
  it('orders by code units and fills what is missing with 0', () => {
    expect(documentRows(before, after)).toEqual([
      { path: '.docs/sdd/capabilities/avisos.md', before: 0, after: 300 },
      { path: '.docs/sdd/capabilities/salas.md', before: 1200, after: 1470 },
      { path: '.docs/sdd/steering/debt.md', before: 500, after: 0 },
      { path: 'PRODUCT.md', before: 800, after: 845 },
    ]);
  });

  it('leaves before as null without a previous release', () => {
    expect(documentRows(null, new Map([['PRODUCT.md', 10]]))).toEqual([{ path: 'PRODUCT.md', before: null, after: 10 }]);
  });

  it('renders the table with signed differences and the total', () => {
    const lines = renderAnchors({ from: 'v1.3.0', version: '1.4.0', documents: documentRows(before, after) });
    expect(lines.slice(0, 6)).toEqual(['## Documentos de anclaje', '', 'Desde `v1.3.0` hasta la 1.4.0.', '', '| Documento | Antes | Después | Diferencia |', '| --- | --- | --- | --- |']);
    expect(lines).toContain('| `.docs/sdd/steering/debt.md` | 500 | 0 | -500 |');
    expect(lines.at(-1)).toBe('| **Total** | 2500 | 2615 | +115 |');
  });

  it('renders a dash without a previous release', () => {
    const lines = renderAnchors({ from: null, version: '1.4.0', documents: documentRows(null, new Map([['PRODUCT.md', 845]])) });
    expect(lines[2]).toBe('Sin release anterior: ningún tag v* antes de la 1.4.0.');
    expect(lines.slice(-2)).toEqual(['| `PRODUCT.md` | — | 845 | — |', '| **Total** | — | 845 | — |']);
  });

  it('keeps an unchanged document with a zero difference', () => {
    const lines = renderAnchors({ from: 'v1.3.0', version: '1.4.0', documents: documentRows(new Map([['ROADMAP.md', 0]]), new Map([['ROADMAP.md', 0]])) });
    expect(lines).toContain('| `ROADMAP.md` | 0 | 0 | 0 |');
  });

  it('says there are no anchor documents', () => {
    expect(renderAnchors({ from: null, version: '1.4.0', documents: [] })).toEqual(['Sin documentos de anclaje']);
  });

  it('counts CRLF like LF', () => {
    expect(countWords('a\r\nb\r\n\r\nc')).toBe(countWords('a\nb\n\nc'));
  });
});
