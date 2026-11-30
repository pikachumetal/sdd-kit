import { describe, expect, it } from 'vitest';
import { heredocCodeTarget, nodeEvalWritesEscapes } from '../../../.claude/hooks/heredoc-guard.mjs';

const script = (...lines: string[]) => lines.join('\n');

describe('heredocCodeTarget: lo que se para', () => {
  it.each([
    ['cat con delimitador entre comillas', script("cat > x.mjs <<'EOF'", 'const a = 1;', 'EOF'), 'x.mjs'],
    ['cat que añade', script('cat >> x.py <<EOF', 'a = 1', 'EOF'), 'x.py'],
    ['redirección tras el heredoc', script('cat <<EOF > x.ts', 'const a = 1;', 'EOF'), 'x.ts'],
    ['ruta entre comillas', script(`cat > "D:/a b/x.mjs" <<'EOF'`, 'a', 'EOF'), 'D:/a b/x.mjs'],
    ['tee', script('tee x.js <<EOF', 'a', 'EOF'), 'x.js'],
    ['tee en tubería', script('cat <<EOF | tee x.mjs', 'a', 'EOF'), 'x.mjs'],
    ['con <<-', script("cat > x.mjs <<-'EOF'", '\ta', '\tEOF'), 'x.mjs'],
    ['tras otro comando', script("cd a && cat > x.mjs <<'EOF'", 'a', 'EOF', 'node x.mjs'), 'x.mjs'],
    ['segundo heredoc de la orden', script("cat > a.md <<'EOF'", 'a', 'EOF', "cat > x.mjs <<'EOF'", 'b', 'EOF'), 'x.mjs'],
  ])('%s', (_name, command, target) => {
    expect(heredocCodeTarget(command)).toBe(target);
  });

  it.each([
    ['node con ruta literal', script("node <<'EOF'", "const fs = require('fs');", "fs.writeFileSync('cli/src/verbs.ts', text);", 'EOF'), 'cli/src/verbs.ts'],
    ['node con la ruta en una variable', script("node --input-type=module <<'EOF'", "const f = 'tests/subject.mjs';", 'writeFileSync(f, text);', 'EOF'), 'tests/subject.mjs'],
    ['node leído por tubería', script("cat <<'EOF' | node", "writeFileSync('x.js', text);", 'EOF'), 'x.js'],
    ['node con guion y prefijo de entorno', script("A=1 node - <<'EOF'", "fs.appendFileSync('x.mjs', text);", 'EOF'), 'x.mjs'],
    ['python con open', script("python3 <<'EOF'", "open('x.py', 'w').write(text)", 'EOF'), 'x.py'],
    ['python con Path', script("python - <<'EOF'", "Path('x.ts').write_text(text)", 'EOF'), 'x.ts'],
    ['python con Path en una variable', script("py <<'EOF'", "p = Path(r'x.py')", 'p.write_text(text)', 'EOF'), 'x.py'],
    ['variable con más órdenes en su línea', script("node <<'EOF'", "const p = 'x.ts'; let s = readFileSync(p, 'utf8');", 'writeFileSync(p, s);', 'EOF'), 'x.ts'],
    ['intérprete con 2>&1 tras el heredoc', script("python3 - <<'EOF' 2>&1", "open('x.py', 'w').write(text)", 'EOF'), 'x.py'],
    ['intérprete con 2>/dev/null antes del heredoc', script("node 2>/dev/null <<'EOF'", "writeFileSync('x.mjs', a)", 'EOF'), 'x.mjs'],
    ['intérprete con un flag corto', script("python3 -u - <<'EOF'", "open('x.py', 'w').write(text)", 'EOF'), 'x.py'],
  ])('%s', (_name, command, target) => {
    expect(heredocCodeTarget(command)).toBe(target);
  });

  it('nombra una ruta de Windows sin comillas tal como se escribió', () => {
    expect(heredocCodeTarget(script("cat > D:\\code\\x.mjs <<'EOF'", 'a', 'EOF'))).toBe('D:\\code\\x.mjs');
  });
});

describe('heredocCodeTarget: lo que pasa', () => {
  it.each([
    ['mensaje de commit por stdin', script("git commit -F - <<'EOF'", 'docs: cuenta el caso', '', "cat > x.mjs <<'FIN'", 'FIN', 'EOF')],
    ['mensaje de commit con -m y sustitución', script(`git commit -m "$(cat <<'EOF'`, 'dice "cat > x.mjs <<FIN" y (algo)', 'EOF', ')"')],
    ['el texto entre comillas no es una orden', `git commit -m "cat > x.mjs <<EOF"`],
    ['comillas simples con varias líneas', script("echo 'a", "cat > x.mjs <<EOF", "b'")],
    ['un comentario', script("# cat > x.mjs <<'EOF'", 'ls')],
    ['Markdown', script("cat > notas.md <<'EOF'", 'writeFileSync("x.mjs", a)', 'EOF')],
    ['node que lee código y escribe otra cosa', script("node <<'EOF'", "const a = readFileSync('a.ts', 'utf8');", "writeFileSync('b.md', a);", 'EOF')],
    ['node que no escribe', script("node <<'EOF'", "console.log(readFileSync('a.mjs', 'utf8'));", 'EOF')],
    ['ruta calculada', script("node <<'EOF'", "writeFileSync(join(dir, 'x.mjs'), a);", 'EOF')],
    ['ruta calculada con plantilla', script("node <<'EOF'", 'writeFileSync(`${dir}/x.mjs`, a);', 'EOF')],
    ['variable con una ruta derivada', script("python <<'EOF'", "p = Path('cli/x.ts').parent / 'b.md'", 'p.write_text(a)', 'EOF')],
    ['variable reasignada', script("node <<'EOF'", "let f = 'a.ts';", "f = 'b.md';", 'writeFileSync(f, a);', 'EOF')],
    ['delimitador escapado', script('cat > notas.md <<\\EOF', 'a', 'EOF', 'node x.mjs')],
    ['un número suelto no es un descriptor', script("node 2 <<'EOF'", "writeFileSync('x.mjs', a)", 'EOF')],
    ['python que abre para leer', script("python <<'EOF'", "print(open('x.py').read())", 'EOF')],
    ['node con script, el heredoc es su entrada', script("node run.mjs <<'EOF'", "writeFileSync('x.mjs', a)", 'EOF')],
    ['otro programa con su entrada', script("sqlite3 db <<'EOF'", "writeFileSync('x.mjs', a)", 'EOF')],
    ['here-string', 'cat > x.mjs <<< "a"'],
    ['sin heredoc', 'cat a.txt > x.mjs'],
    ['ejecutar un script', 'node x.mjs'],
    ['node -e no es un heredoc', `node -e "require('fs').writeFileSync('x.mjs', a)"`],
    ['comillas sin cerrar', script("cat > x.mjs <<'EOF", 'a', 'EOF')],
    ['orden vacía', ''],
  ])('%s', (_name, command) => {
    expect(heredocCodeTarget(command)).toBeNull();
  });
});

describe('nodeEvalWritesEscapes: lo que se para', () => {
  it.each([
    ['comilla invertida, el caso del ticket 0374', "node -e \"require('fs').writeFileSync('a.ts', `x`)\""],
    ['barra invertida con --eval', String.raw`node --eval "fs.appendFileSync('notas.md', 'a\nb')"`],
    ['--eval= con una ruta de Windows', String.raw`node --eval="require('fs').writeFileSync('D:\code\x.md', s)"`],
    ['tras otro comando', String.raw`cd a && node -e "fs.writeFileSync('x.js', 'a\tb')"`],
    ['entre comillas simples', "node -e 'fs.writeFileSync(\"x.md\", `a`)'"],
  ])('%s', (_name, command) => {
    expect(nodeEvalWritesEscapes(command)).toBe(true);
  });
});

describe('nodeEvalWritesEscapes: lo que pasa', () => {
  it.each([
    ['sin escritura ni escapes', `node -e "console.log(1)"`],
    ['escribe sin escapes', `node -e "require('fs').writeFileSync('a.md', 'x')"`],
    ['escapes sin escritura', 'node -e "console.log(`x`)"'],
    ['otro programa con -e', "grep -e \"writeFileSync('a', `x`)\" a.ts"],
    ['node con script', String.raw`node x.mjs -e "writeFileSync('a', 'a\nb')"`],
    ['comillas sin cerrar', "node -e \"writeFileSync('a', `x`)"],
    ['orden vacía', ''],
  ])('%s', (_name, command) => {
    expect(nodeEvalWritesEscapes(command)).toBe(false);
  });
});

