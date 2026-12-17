import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { countWords } from '../../src/anchors/words.ts';
import { decisionItems, planSizeReport, specSizeReport } from '../../src/spec/size.ts';

const DECISIONS = '✋ Decisiones que he tomado yo — valida estas';

// Rellena hasta `total` palabras contando la propia línea `##` (cuenta dentro de su sección).
function words(n: number): string {
  return n <= 0 ? '' : Array(n).fill('x').join(' ');
}
function section(name: string, total: number): string {
  const heading = `## ${name}`;
  const filler = total - countWords(heading);
  return filler > 0 ? `${heading}\n${words(filler)}` : heading;
}
function header(total: number): string {
  const title = '# título';
  return `${title}\n${words(total - countWords(title))}`;
}
function decision(k: number, total: number): string {
  return `${k}. ${words(total - 1)}`;
}

describe('specSizeReport', () => {
  it('avisa del total y nombra las tres secciones más largas, más la decisión larga', () => {
    const decisions = [`## ${DECISIONS}`, decision(1, 80), decision(2, 40), words(1670)].join('\n');
    const markdown = [
      header(300),
      section('Intent', 200),
      section('Delta de comportamiento', 2600),
      decisions,
      section('Dónde se prueba', 100),
    ].join('\n');
    expect(countWords(markdown)).toBe(5000);
    expect(specSizeReport(markdown)).toEqual([
      'Aviso: la spec tiene 5000 palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «Delta de comportamiento» (2600), «✋ Decisiones que he tomado yo — valida estas» (1800) y «Intent» (200); recorta dentro de ellas',
      'Aviso: la 1.ª decisión del ✋ tiene 80 palabras; pasa de 65: una línea por decisión',
    ]);
  });

  it('bajo umbral escribe Tamaño y aun así avisa de la decisión larga', () => {
    const decisions = [`## ${DECISIONS}`, decision(1, 80)].join('\n');
    const markdown = [header(4800 - countWords(decisions)), decisions].join('\n');
    expect(countWords(markdown)).toBe(4800);
    expect(specSizeReport(markdown)).toEqual([
      'Tamaño: la spec tiene 4800 palabras, no pasa de 4875,5',
      'Aviso: la 1.ª decisión del ✋ tiene 80 palabras; pasa de 65: una línea por decisión',
    ]);
  });

  it('una spec sin ninguna sección no nombra secciones aunque pase del umbral', () => {
    const markdown = header(4900);
    expect(specSizeReport(markdown)).toEqual([
      'Aviso: la spec tiene 4900 palabras; pasa del umbral medido de 4875,5',
    ]);
  });

  it('cuenta una decisión repartida en continuaciones sangradas e ignora una lista fuera del ✋', () => {
    const decisions = [`## ${DECISIONS}`, '3. ' + words(39), '   ' + words(30)].join('\n');
    const otra = ['## Dónde se prueba', '1. ' + words(200)].join('\n');
    const markdown = [header(100), decisions, otra].join('\n');
    const lines = specSizeReport(markdown);
    expect(lines).toContain('Aviso: la 1.ª decisión del ✋ tiene 70 palabras; pasa de 65: una línea por decisión');
    expect(lines.filter((l) => l.includes('decisión del ✋'))).toHaveLength(1);
  });

  it('rankea solo entre las secciones ## y rompe el empate por orden de aparición', () => {
    const dos = [header(4900), section('Primera', 50), section('Segunda', 50)].join('\n');
    expect(specSizeReport(dos)[0]).toContain('son «Primera» (50) y «Segunda» (50); recorta');
    const uno = [header(4900), section('Sola', 50)].join('\n');
    expect(specSizeReport(uno)[0]).toContain('son «Sola» (50); recorta');
  });

  it('sin la sección ✋ no escribe ninguna línea de decisiones', () => {
    const markdown = [header(100), section('Intent', 200)].join('\n');
    expect(specSizeReport(markdown).some((l) => l.includes('decisión'))).toBe(false);
  });

  it('en el umbral (4875) no avisa; justo encima (4876) sí', () => {
    expect(specSizeReport(header(4875))[0]).toBe('Tamaño: la spec tiene 4875 palabras, no pasa de 4875,5');
    expect(specSizeReport(header(4876))[0]).toContain('Aviso: la spec tiene 4876 palabras');
  });

  it('una decisión en el umbral (65) no avisa; en 66 sí', () => {
    const noAvisa = [header(100), [`## ${DECISIONS}`, decision(1, 65)].join('\n')].join('\n');
    expect(specSizeReport(noAvisa).some((l) => l.includes('decisión del ✋'))).toBe(false);
    const avisa = [header(100), [`## ${DECISIONS}`, decision(1, 66)].join('\n')].join('\n');
    expect(specSizeReport(avisa)).toContain('Aviso: la 1.ª decisión del ✋ tiene 66 palabras; pasa de 65: una línea por decisión');
  });

  it('una línea ## dentro de un fence (``` o ~~~) no abre sección', () => {
    const closed = [header(4900), '## A', '```', '## B', '```', '~~~', '## D', '~~~', '## C'].join('\n');
    const line = specSizeReport(closed)[0];
    expect(line).toContain('«A»');
    expect(line).toContain('«C»');
    expect(line).not.toContain('«B»');
    expect(line).not.toContain('«D»');
  });

  it('un fence sin cerrar deja el resto como código y no abre más secciones', () => {
    const unclosed = [header(4900), '## A', '```', '## B', words(10), '## C'].join('\n');
    const line = specSizeReport(unclosed)[0];
    expect(line).toContain('«A»');
    expect(line).not.toContain('«B»');
    expect(line).not.toContain('«C»');
  });
});

describe('decisionItems', () => {
  it('cuenta las N. de dentro del texto, sumando continuaciones sangradas', () => {
    const text = ['## x', '1. ' + words(9), '   ' + words(5), 'no cuenta', '2. ' + words(3)].join('\n');
    expect(decisionItems(text)).toEqual([15, 4]);
  });
});

describe('planSizeReport', () => {
  it('avisa sin contar la cabecera ni los ## dentro de fences', () => {
    const tasks = ['## 2. Tasks', '```', '## comentario', '```', words(3000 - countWords('## 2. Tasks') - countWords('```\n## comentario\n```'))].join('\n');
    const markdown = [
      header(400),
      tasks,
      section('4. Self-review', 300),
      section('1. Decisiones técnicas', 200),
    ].join('\n');
    expect(countWords(markdown)).toBe(3900);
    expect(planSizeReport(markdown)).toEqual([
      'Aviso: el plan tiene 3500 palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «2. Tasks» (3000), «4. Self-review» (300) y «1. Decisiones técnicas» (200); recorta dentro de ellas',
    ]);
  });

  it('con el cuerpo en el umbral o por debajo no avisa', () => {
    const at = [header(400), section('2. Tasks', 3210)].join('\n');
    expect(planSizeReport(at)).toEqual(['Tamaño: el plan tiene 3210 palabras sin la cabecera, no pasa de 3210']);
    const under = [header(400), section('2. Tasks', 3200)].join('\n');
    expect(planSizeReport(under)).toEqual(['Tamaño: el plan tiene 3200 palabras sin la cabecera, no pasa de 3210']);
  });

  it('un plan sin ninguna sección ## cuenta 0 palabras sin la cabecera', () => {
    expect(planSizeReport(header(400))).toEqual(['Tamaño: el plan tiene 0 palabras sin la cabecera, no pasa de 3210']);
  });

  it('justo encima del umbral (3211) avisa', () => {
    const over = [header(400), section('2. Tasks', 3211)].join('\n');
    expect(planSizeReport(over)[0]).toContain('Aviso: el plan tiene 3211 palabras sin la cabecera');
  });
});

describe('sdd spec size / sdd plan size (verbo)', () => {
  const roots: string[] = [];
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });
  function tempRoot(prefix: string): string {
    const root = mkdtempSync(join(tmpdir(), prefix));
    roots.push(root);
    return root;
  }
  async function sizeVerb(noun: string, ...args: string[]) {
    const io = memoryIo();
    const code = await run([noun, 'size', ...args], io);
    return { code, out: io.stdout, err: io.stderr };
  }

  it('sale con 0 y avisa sobre un fichero real', async () => {
    const file = join(tempRoot('spec-size-'), 'spec.md');
    writeFileSync(file, header(4900));
    const result = await sizeVerb('spec', '--artifact', file);
    expect(result.code).toBe(0);
    expect(result.out[0]).toContain('Aviso: la spec tiene 4900 palabras');
  });

  it('plan size avisa del cuerpo sin la cabecera y sale con 0', async () => {
    const file = join(tempRoot('plan-size-'), 'plan.md');
    writeFileSync(file, [header(400), section('2. Tasks', 3300)].join('\n'));
    const result = await sizeVerb('plan', '--artifact', file);
    expect(result.code).toBe(0);
    expect(result.out).toEqual([
      'Aviso: el plan tiene 3300 palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «2. Tasks» (3300); recorta dentro de ellas',
    ]);
  });

  it('un artefacto inexistente sale con 1; sin --artifact u opción desconocida, con 2', async () => {
    const missing = await sizeVerb('spec', '--artifact', join(tmpdir(), 'no-existe-spec.md'));
    expect(missing.out).toEqual([`no existe el artefacto: ${join(tmpdir(), 'no-existe-spec.md')}`]);
    expect(missing.code).toBe(1);
    expect((await sizeVerb('plan')).code).toBe(2);
    const file = join(tempRoot('plan-size-'), 'plan.md');
    writeFileSync(file, header(400));
    expect((await sizeVerb('plan', '--artifact', file, '--nope')).code).toBe(2);
  });
});
