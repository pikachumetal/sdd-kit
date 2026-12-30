import { describe, it, expect } from 'vitest';
import { specElements } from '../../src/spec/elements.ts';

const found = (...lines: string[]) => specElements(lines).map(({ kind, text, line }) => [kind, text, line]);
const literals = (...lines: string[]) => specElements(lines).filter(({ kind }) => kind === 'literal').map(({ text }) => text);

describe('specElements', () => {
  it('finds the ADDED and the new regex with their lines', () => {
    const lines = Array.from({ length: 30 }, () => '');
    lines[11] = '1. La regla: `^node "[^"]*sala\\.js"( |$)`.';
    lines[29] = '#### ADDED — El README da una regla de permiso';
    expect(found(...lines)).toEqual([
      ['literal', '^node "[^"]*sala\\.js"( |$)', 12],
      ['added', 'El README da una regla de permiso', 30],
    ]);
  });

  it('keeps the whole requirement as the block of an ADDED', () => {
    const [added] = specElements(['#### ADDED — A', '', '- THEN x', '', '### Capacidad: `b`', '- AND y']);
    expect(added?.block).toBe('#### ADDED — A\n\n- THEN x');
  });

  it.each(['git grep -n', 'CI=1 node a.js', 'git.exe status', '^node .*x', 'a.+b', '[a-z]+', '(?:a)', '(?=a)', '(?!a)', '(?<n>a)', '\\bfin', '\\d', 'fin\\b', 'sala\\d+', 'sala\\d.js', 'v\\d\\.x'])('reads %s', (text) => {
    expect(literals(`- \`${text}\``)).toEqual([text]);
  });

  it.each(['git', 'sdd-kit', 'nodemon x', 'D:\\sdd\\x', 'src\\sala.js', '.claude\\settings.json', '.temp\\sdd\\plan', '%USERPROFILE%\\bin', 'git dijo: «x»', 'src/app.js', '--base'])('leaves %s out', (text) => {
    expect(literals(`- \`${text}\``)).toEqual([]);
  });

  it('reads one or two backticks, also inside guillemets', () => {
    expect(literals('- ``git log `x` ``, «usa `git diff x`» y "git show x"')).toEqual(['git log `x`', 'git diff x']);
  });

  it('skips fenced blocks and the frontmatter', () => {
    expect(found('---', 'title: `git log x`', '---', '```bash', '`git log x`', '#### ADDED — A', '```', '~~~', '`git log x`', '~~~')).toEqual([]);
  });

  it('reads on after a thematic break in the body', () => {
    expect(literals('# Spec', '---', '`git log x`')).toEqual(['git log x']);
  });

  it.each(['Lo que se retira o cambia de forma', 'Reglas medidas que se mueven', 'Topes de palabras *(solo si…)*', 'Previsión de coste', 'Enmiendas', 'Aprobaciones'])('skips «%s»', (heading) => {
    expect(literals(`## ${heading}`, '`git log x`', '## Approach', '`git diff x`')).toEqual(['git diff x']);
  });

  it('skips its own table and reads the next subsection', () => {
    expect(literals('### Lo nuevo, ejecutado', '| `git log x` | a → b | c → d |', '### Decisiones tomadas con el dev-lead', '`git diff x`')).toEqual(['git diff x']);
  });

  it('counts a repeated text once, at its first line', () => {
    expect(found('`git log x`', '`git log x`')).toEqual([['literal', 'git log x', 1]]);
  });

  it('keeps a command in an ADDED title with it', () => {
    expect(found('- `git log x`', '#### ADDED — `git log x` lista los commits')).toEqual([['added', '`git log x` lista los commits', 2]]);
  });

  it('reads the objectives of a spike', () => {
    const lines = ['## Forma spike', '- **Pregunta**: O7', '- **Objetivos**: O1 — la mediana', '- O10 — el máximo', '## Riesgos', '- O3 — fuera'];
    expect(found(...lines)).toEqual([['objective', 'O1', 3], ['objective', 'O10', 4]]);
  });

  it('reads an objective in bold', () => {
    expect(found('## Forma spike', '- **O1** — x')).toEqual([['objective', 'O1', 2]]);
  });

  it('keeps the lines under an objective as its block', () => {
    const lines = ['## Forma spike', '- **Objetivos**: O1 — x', '  1. a', '  - O2 — y', '    - b', '- **Decisión**: z'];
    expect(specElements(lines).map(({ block }) => block)).toEqual(['- **Objetivos**: O1 — x\n  1. a', '  - O2 — y\n    - b']);
  });

  it('skips a block fenced with four backticks', () => {
    expect(specElements(['````md', '`git log x`', '```', '#### ADDED — A', '```', '````'])).toEqual([]);
  });

  it('does not open a fence with inline code', () => {
    expect(literals('```git log``` es la orden', '`git log x`')).toEqual(['git log x']);
  });

  it('keeps a requirement whole over a comment of a fenced block', () => {
    const lines = ['#### ADDED — A', '```bash', '# comentario', '```', '- AND y'];
    expect(specElements(lines)[0]?.block).toBe(lines.join('\n'));
  });

  it('compares an escaped pipe as a pipe', () => {
    expect(literals('| `a.*(b\\|c)` |', '`a.*(b|c)`')).toEqual(['a.*(b|c)']);
  });
});
