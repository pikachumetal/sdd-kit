import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseStream, render } from '../../../tests/batteries/interviewer/transcript.mjs';
import { gitUserConfig } from './privacy.ts';
import { tempDirs } from './temp-tree.ts';

const EXTRACT = join(import.meta.dirname, '../../../tests/headless/extract.mjs');
const SKILL = 'D:/k/skills/sdd-grilling/SKILL.md';
const LONG_BASH = `cd D:/k && ls skills/sdd-propose/references skills/sdd-templates/templates && head -20 README.md CHANGELOG.md PRODUCT.md ROADMAP.md && cat skills/sdd-propose/references/spec-writing.md; cat ${SKILL}`;

const toolUse = (name: string, input: Record<string, unknown>) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
const streamOf = (...events: object[]) => events.map((event) => JSON.stringify(event)).join('\n');
const transcriptOf = (...events: object[]) => render(parseStream(streamOf(...events)), []);

describe('transcript.mjs de la batería del entrevistador', () => {
  it('no corta un Bash largo que acaba leyendo el núcleo', () => {
    expect(LONG_BASH.length).toBeGreaterThan(160);
    expect(transcriptOf(toolUse('Bash', { command: LONG_BASH }))).toContain(`> Bash: ${LONG_BASH}`);
  });

  it('enseña offset y limit de un Read', () => {
    expect(transcriptOf(toolUse('Read', { file_path: SKILL, offset: 1, limit: 80 }))).toContain(`> Read: ${SKILL} · offset=1 · limit=80`);
  });

  it('un Read sin rango lleva solo la ruta', () => {
    expect(transcriptOf(toolUse('Read', { file_path: SKILL }))).toContain(`> Read: ${SKILL}\n`);
  });

  it('corta a 160 el volcado JSON de una herramienta sin argumento conocido', () => {
    const line = transcriptOf(toolUse('TodoWrite', { todos: 'x'.repeat(300) })).split('\n').find((l) => l.startsWith('> TodoWrite: '));
    expect(line).toHaveLength('> TodoWrite: '.length + 160);
  });
});

describe('extract.mjs tools', () => {
  const temp = tempDirs();
  const toolsOf = (...events: object[]) => {
    const dir = temp('extract-');
    writeFileSync(join(dir, 'stream.jsonl'), streamOf(...events));
    const result = spawnSync(process.execPath, [EXTRACT, 'tools', join(dir, 'stream.jsonl'), join(dir, 'run')], { encoding: 'utf8' });
    expect(result.status).toBe(0);
    return result.stdout;
  };

  it('enseña offset y limit de un Read', () => {
    expect(toolsOf(toolUse('Read', { file_path: SKILL, offset: 1, limit: 80 }))).toContain(`>>> Read: ${SKILL} · offset=1 · limit=80\n`);
  });

  it('un Read sin rango lleva solo la ruta', () => {
    expect(toolsOf(toolUse('Read', { file_path: SKILL }))).toContain(`>>> Read: ${SKILL}\n`);
  });

  it('escribe el rango de un Read igual que transcript.mjs', () => {
    const read = toolUse('Read', { file_path: SKILL, limit: 2000 });
    const fromExtract = toolsOf(read).match(/>>> Read: (.*)\n/)?.[1];
    const fromTranscript = transcriptOf(read).match(/> Read: (.*)\n/)?.[1];
    expect(fromExtract).toBe(`${SKILL} · limit=2000`);
    expect(fromTranscript).toBe(fromExtract);
  });
});

// Lo que escribe el sujeto, legible sin abrir el .jsonl (patch 0401).
describe('extract.mjs writes', () => {
  const temp = tempDirs();
  const writesOf = (...events: object[]) => {
    const dir = temp('extract-');
    writeFileSync(join(dir, 'stream.jsonl'), streamOf(...events));
    const run = join(dir, 'run');
    const result = spawnSync(process.execPath, [EXTRACT, 'writes', join(dir, 'stream.jsonl'), run], { encoding: 'utf8' });
    return { ...result, run };
  };
  const toolUseWithId = (id: string, name: string, input: Record<string, unknown>) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } });
  const toolResult = (id: string, content: string, isError = false) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: isError }] } });
  const PROPOSED = '# Camino crítico propuesto\n\n| test | criterio |\n| --- | --- |\n| `merge.slow.test.ts` | A |\n';

  it('deja la ruta, limpia, y el contenido entero de un Write', () => {
    const dir = temp('extract-');
    const run = join(dir, 'run');
    writeFileSync(join(dir, 'stream.jsonl'), streamOf(toolUse('Write', { file_path: join(run, 'scratchpad', 'critical-path.proposed.md'), content: PROPOSED })));
    const result = spawnSync(process.execPath, [EXTRACT, 'writes', join(dir, 'stream.jsonl'), run], { encoding: 'utf8' });

    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/## Write · <run>[\\/]scratchpad[\\/]critical-path\.proposed\.md\n/);
    expect(result.stdout).toContain(PROPOSED);
  });

  it('deja el texto viejo y el nuevo de un Edit', () => {
    const { stdout } = writesOf(toolUse('Edit', { file_path: 'D:/m/spec.md', old_string: 'R1 antiguo', new_string: 'R1 nuevo' }));

    expect(stdout).toContain('## Edit · D:/m/spec.md');
    expect(stdout).toContain('R1 antiguo');
    expect(stdout).toContain('R1 nuevo');
  });

  it('deja el prompt entero de un Agent, no solo sus cabeceras', () => {
    const prompt = '## Encargo\nRevisa el diff y escribe los hallazgos en review.md, uno por línea.';
    const { stdout } = writesOf(toolUse('Agent', { subagent_type: 'sdd-kit:effort-medium', description: 'revisión', prompt }));

    expect(stdout).toContain('## Agent · sdd-kit:effort-medium · revisión');
    expect(stdout).toContain('escribe los hallazgos en review.md, uno por línea');
  });

  it('deja un Write denegado y lo marca con el error', () => {
    const { stdout } = writesOf(toolUseWithId('t1', 'Write', { file_path: 'D:/m/x.md', content: 'borrador' }), toolResult('t1', 'Permission denied for Write', true));

    expect(stdout).toContain('borrador');
    expect(stdout).toMatch(/## Write · D:\/m\/x\.md · error: Permission denied for Write/);
  });

  it('un contenido con ``` no cierra su bloque antes de tiempo', () => {
    const content = 'antes\n```bash\nls\n```\ndespués';
    const { stdout } = writesOf(toolUse('Write', { file_path: 'D:/m/a.md', content }));

    expect(stdout).toContain(`\`\`\`\`\n${content}\n\`\`\`\``);
  });

  it('una línea sin parsear sin ninguna escritura no saca nada: ya está en tools.txt', () => {
    const dir = temp('extract-');
    writeFileSync(join(dir, 'stream.jsonl'), `${streamOf(toolUse('Bash', { command: 'ls' }))}\nSessionEnd hook roto`);
    const result = spawnSync(process.execPath, [EXTRACT, 'writes', join(dir, 'stream.jsonl'), join(dir, 'run')], { encoding: 'utf8' });

    expect(result.status).toBe(0);
    expect(result.stdout).toBe('');
  });

  it('marca el error de un resultado sin mensaje', () => {
    const { stdout } = writesOf(toolUseWithId('t1', 'Write', { file_path: 'D:/m/x.md', content: 'borrador' }), toolResult('t1', '', true));

    expect(stdout).toContain('## Write · D:/m/x.md · error: (sin mensaje)');
  });

  it('sin Write, Edit ni Agent no saca nada', () => {
    const { status, stdout } = writesOf(toolUse('Bash', { command: 'cp a b' }), toolUse('Read', { file_path: SKILL }));

    expect(status).toBe(0);
    expect(stdout).toBe('');
  });

  // Sin user.name en la máquina no hay nada que filtrar: sale saltado, no verde en vacío.
  const name = gitUserConfig('user.name');
  it.skipIf(!name)('no saca un contenido con el nombre de git de la máquina: pasa por la misma guarda', () => {
    const result = writesOf(toolUse('Write', { file_path: 'D:/m/a.md', content: `firmado por ${name}` }));

    expect(result.status).toBe(3);
    expect(result.stdout).toBe('');
  });
});
