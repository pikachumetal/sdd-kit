import { afterAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cleanGitEnv } from '../kit/process.ts';
import { runSdd, type Outcome } from './helpers.ts';

const roots: string[] = [];

afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

function tempFolder(): string {
  const root = mkdtempSync(join(tmpdir(), 'sdd-drift-'));
  roots.push(root);
  return root;
}

const capability = (body: string) => `# Capacidad — rooms\n\n## Propósito\n\nSalas.\n\n## Requisitos\n\n### Exportar las salas\n\n${body}\n`;

class Repo {
  readonly root = tempFolder();

  constructor(files: Record<string, string>) {
    this.git('init', '-q', '-b', 'develop');
    this.git('config', 'user.name', 'Test');
    this.git('config', 'user.email', 'test@example.com');
    this.git('config', 'core.autocrlf', 'false');
    this.commit(files);
  }

  git(...args: string[]): string {
    return execFileSync('git', args, { cwd: this.root, env: cleanGitEnv, encoding: 'utf8' }).trim();
  }

  put(files: Record<string, string>): void {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(this.root, path)), { recursive: true });
      writeFileSync(join(this.root, path), content);
    }
  }

  commit(files: Record<string, string> = {}): string {
    this.put(files);
    this.git('add', '-A');
    this.git('commit', '-q', '-m', 'cambio');
    return this.git('rev-parse', '--short', 'HEAD');
  }

  move(from: string, to: string): void {
    mkdirSync(dirname(join(this.root, to)), { recursive: true });
    renameSync(join(this.root, from), join(this.root, to));
  }

  drift(...args: string[]): Promise<Outcome> {
    return runSdd(['capability', 'drift', '--path', join(this.root, '.docs/sdd'), ...args]);
  }

  stamp(): string {
    return `${this.git('rev-parse', '--short', 'HEAD')} (${this.git('log', '-1', '--format=%cs')})`;
  }
}

const ROOMS = '.docs/sdd/capabilities/rooms.md';
const FORMAT = { [ROOMS]: capability('- THEN `--formato` elige el tipo'), 'src/export.js': "const options = ['--formato'];\n" };
const NONE = ['Sin divergencias: 1 capacidades'];

describe('sdd capability drift', () => {
  it('opción quitada en un commit', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': 'const options = [];\n' });
    const result = await repo.drift('--base', 'HEAD^');
    expect(result).toEqual({ lines: ['rooms.md:11 · «Exportar las salas»', `  --formato: estaba en src/export.js, quitado en ${repo.stamp()}`], stderr: [], code: 0 });
    expect(repo.git('status', '--short')).toBe('');
  });

  it('en JSON y desde --project-root', async () => {
    const repo = new Repo(FORMAT);
    const commit = repo.commit({ 'src/export.js': 'const options = [];\n' });
    const { lines, code } = await runSdd(['capability', 'drift', '--project-root', repo.root, '--json']);
    expect(JSON.parse(lines[0])).toMatchObject([{ file: 'rooms.md', line: 11, names: [{ name: '--formato', path: 'src/export.js', commit }] }]);
    expect(code).toBe(0);
  });

  it('orden que ya no se puede escribir', async () => {
    const repo = new Repo({ [ROOMS]: capability('- WHEN `salas exportar --formato csv` y `salas listar`'), 'src/cli.js': 'uso: salas exportar\nuso: salas listar\n' });
    repo.commit({ 'src/cli.js': "const nouns = { salas: ['listar'] };\n" });
    const { lines } = await repo.drift();
    expect(lines).toEqual(['rooms.md:11 · «Exportar las salas»', `  salas exportar: estaba en src/cli.js, quitado en ${repo.stamp()}`]);
  });

  it('nombres que nunca estuvieron', async () => {
    const repo = new Repo({ [ROOMS]: capability('- THEN `--planta`, `src/save.ts`, `SalesTests` y `manifest.json`'), 'manifest.json': '{}\n', 'src/a.js': 'a\n' });
    rmSync(join(repo.root, 'manifest.json'));
    repo.commit({ 'src/a.js': 'b\n' });
    expect(await repo.drift()).toEqual({ lines: NONE, stderr: [], code: 0 });
  });

  describe('una clase y su fichero', () => {
    const PATH = 'tests/bookings/BookingRefreshTests.cs';
    const start = () => new Repo({ [ROOMS]: capability('- THEN lo prueba `BookingRefreshTests`, y crea `Notas.docx`'), [PATH]: 'class BookingRefreshTests {}\n', 'src/a.js': 'Notas.docx\n' });
    const notice = (repo: Repo) => ['rooms.md:11 · «Exportar las salas»', `  BookingRefreshTests: estaba en ${PATH}, borrado en ${repo.stamp()}`];

    it('clase borrada', async () => {
      const repo = start();
      rmSync(join(repo.root, PATH));
      repo.commit({ 'src/a.js': 'nada\n' });
      expect((await repo.drift()).lines).toEqual(notice(repo));
    });

    it('clase renombrada', async () => {
      const repo = start();
      repo.move(PATH, 'tests/bookings/BookingSyncTests.cs');
      repo.commit();
      expect((await repo.drift()).lines).toEqual(notice(repo));
    });

    it('clase que cambia de carpeta', async () => {
      const repo = start();
      repo.move(PATH, 'tests/otra/BookingRefreshTests.cs');
      repo.commit();
      expect((await repo.drift()).lines).toEqual(NONE);
    });
  });

  it.each(['README.md', 'dist/export.js', 'web/dist/export.js', 'package.json', 'yarn.lock', 'test/export.test.js', 'src/ExportTests.cs'])('sigue solo en %s', async (path) => {
    const repo = new Repo({ ...FORMAT, [path]: '--formato\n' });
    repo.commit({ 'src/export.js': 'nada\n' });
    expect((await repo.drift()).lines).toHaveLength(2);
  });

  it('sigue en otro paquete del monorepo', async () => {
    const repo = new Repo({ 'apps/salas/.docs/sdd/capabilities/rooms.md': FORMAT[ROOMS], 'apps/salas/export.js': '--formato\n', 'packages/csv/a.js': '--formato\n' });
    repo.commit({ 'apps/salas/export.js': 'nada\n' });
    const drift = () => runSdd(['capability', 'drift', '--path', join(repo.root, 'apps/salas/.docs/sdd')]);
    expect((await drift()).lines).toEqual(NONE);
    repo.commit({ 'packages/csv/a.js': 'nada\n' });
    expect((await drift()).lines).toHaveLength(2);
  });

  it('una opción más larga no cuenta', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': "const options = ['--formato-largo'];\n" });
    expect((await repo.drift()).lines).toHaveLength(2);
  });

  it.each(['formato: { type: value }', "'formato': { type: value }"])('una opción declarada sin guiones sigue en el código: %s', async (declaration) => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': `const options = { ${declaration} };\n` });
    expect((await repo.drift()).lines).toEqual(NONE);
  });

  it('quitar solo la declaración sin guiones da aviso', async () => {
    const repo = new Repo({ ...FORMAT, 'src/export.js': 'const options = { formato: { type: value } };\n' });
    repo.commit({ 'src/export.js': 'const options = {};\n' });
    expect((await repo.drift()).lines[1]).toBe(`  --formato: estaba en src/export.js, quitado en ${repo.stamp()}`);
  });

  it('el mismo nombre como valor suelto no es la opción', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': "const row = { formato: 'csv', otro_formato: {} };\n" });
    expect((await repo.drift()).lines).toHaveLength(2);
  });

  it('sin commitear', async () => {
    const repo = new Repo({ ...FORMAT, [ROOMS]: capability('- THEN `--formato` y `src/viejo.ts`'), 'src/viejo.ts': 'x\n' });
    repo.put({ 'src/export.js': 'nada\n' });
    rmSync(join(repo.root, 'src/viejo.ts'));
    expect((await repo.drift('--base', 'HEAD')).lines).toEqual([
      'rooms.md:11 · «Exportar las salas»',
      '  --formato: estaba en src/export.js, quitado sin commitear',
      '  src/viejo.ts: estaba en src/viejo.ts, borrado sin commitear',
    ]);
  });

  it('lee la capacidad del árbol de trabajo', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': 'nada\n' });
    repo.put({ [ROOMS]: capability('- THEN crea el fichero') });
    expect((await repo.drift()).lines).toEqual(NONE);
  });

  it('con --base solo mira la rama', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': 'nada\n' });
    repo.git('checkout', '-q', '-b', 'feature/x');
    repo.commit({ 'src/otro.js': 'x\n' });
    expect((await repo.drift('--base', 'develop')).lines).toEqual(NONE);
    expect((await repo.drift()).lines).toHaveLength(2);
  });

  it('ruta con espacios y tilde', async () => {
    const repo = new Repo({ [ROOMS]: FORMAT[ROOMS], 'src/exportación de salas.js': '--formato\n' });
    repo.commit({ 'src/exportación de salas.js': 'nada\n' });
    expect((await repo.drift()).lines[1]).toBe(`  --formato: estaba en src/exportación de salas.js, quitado en ${repo.stamp()}`);
  });

  it.each(['no-existe', '-x', '--output=robado.txt'])('--base %s', async (base) => {
    const repo = new Repo(FORMAT);
    const { lines, stderr, code } = await repo.drift(`--base=${base}`);
    expect(code).toBe(1);
    expect([...lines, ...stderr]).toEqual([expect.stringMatching(/^git dijo: \S/)]);
    expect(repo.git('status', '--short')).toBe('');
  });

  it('fuera de git', async () => {
    const root = tempFolder();
    mkdirSync(join(root, 'capabilities'), { recursive: true });
    writeFileSync(join(root, 'capabilities/rooms.md'), FORMAT[ROOMS]);
    const { lines, stderr, code } = await runSdd(['capability', 'drift', '--path', root]);
    expect(code).toBe(1);
    expect([...lines, ...stderr]).toEqual([expect.stringMatching(/^git dijo: .*not a git repository/)]);
  });

  it('sin capacidades no lee git', async () => {
    expect(await runSdd(['capability', 'drift', '--path', tempFolder()])).toEqual({ lines: ['Sin divergencias: 0 capacidades'], stderr: [], code: 0 });
  });

  it('clon superficial', async () => {
    const repo = new Repo(FORMAT);
    repo.commit({ 'src/export.js': 'nada\n' });
    const clone = join(tempFolder(), 'clon');
    execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(repo.root).href, clone], { env: cleanGitEnv });
    expect(await runSdd(['capability', 'drift', '--path', join(clone, '.docs/sdd')])).toEqual({
      lines: NONE,
      stderr: ['Aviso: historial superficial, la comparación puede quedar incompleta'],
      code: 0,
    });
  });

  it('una nota que no es capacidad no se cuenta', async () => {
    const repo = new Repo({ ...FORMAT, '.docs/sdd/capabilities/nota.md': '# Nota\n\n> No es una capacidad.\n\n## Requisitos\n\n### Algo\n\n- THEN `--formato`\n' });
    repo.commit({ 'src/export.js': 'nada\n' });
    const { lines } = await repo.drift();
    expect(lines).toHaveLength(2);
    expect(readFileSync(join(repo.root, ROOMS), 'utf8')).toBe(FORMAT[ROOMS]);
  });

  it('sin --path sale con 2', async () => {
    expect((await runSdd(['capability', 'drift'])).code).toBe(2);
  });
});
