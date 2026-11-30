---
id: 20261130-115353-patch-0376-heredoc-guard-node-eval
task: 0376
title: Patch — el hook de heredocs para también un `node -e` que escribe ficheros con escapes
type: patch
solution: ticket
status: done
created: 2026-11-30
branch: feature/0376-heredoc-guard-node-eval
commit: ba9051815
---

# Patch 0376 — el hook de heredocs para también un `node -e` que escribe ficheros con escapes

Validación: agente, «Perfil delegate» — un hook de la herramienta del repo: nada que una persona observe que los tests
no midan; el uso real lo valida en campo (`validation.mode: field`).

## Capacidades

- Ninguna, porque ninguna capacidad describe `.claude/hooks/heredoc-guard.mjs`.

## 1. Síntoma

Ticket de la feature 0374 §3: «dos ediciones de código con `node -e "…"` en Git Bash perdieron las barras y las
comillas invertidas. Una dejó en `report.ts` `throw new DomainError()` sin mensaje (`tsc` → `error TS1109: Expression
expected.`)». Tercer caso tras la 0220 (CRLF en `merge-recipe.md`) y la 0227 (`\f` de `\feature` en el roadmap) que
cita `operations.md`, «El texto con escapes…».

## 2. Solución fijada

Fila 0376 del roadmap, del triaje del ticket: «GIVEN `node -e "require('fs').writeFileSync('a.ts', \`x\`)"` WHEN pasa
por el hook THEN lo bloquea y remite a Edit o a un `.mjs` del scratchpad». El prompt de arranque del dev-lead fija lo
abierto: «node -e o node --eval cuyo script lleve una comilla invertida o una barra invertida y llame a writeFileSync,
appendFileSync o similar; el mensaje es el del heredoc y remite a Edit o a un .mjs del scratchpad». Lo que da por
existente, comprobado: `.claude/hooks/heredoc-guard.mjs` es el `PreToolUse` de Bash registrado en
`.claude/settings.json`, su lexer (`CommandReader`) ya separa las palabras de cada orden con el texto crudo de las
comillas, y `JS_WRITE` ya lista las llamadas que escriben.

## 3. Fix

- **Fichero(s)**: `.claude/hooks/heredoc-guard.mjs`, `cli/test/kit/heredoc-guard.test.ts`,
  `cli/test/kit/heredoc-guard.slow.test.ts`, `.docs/sdd/steering/operations.md`
- **Cambio**: `nodeEvalWritesEscapes` reutiliza el lexer del hook, toma el script de `node -e`, `--eval` o `--eval=`
  (antes del primer argumento que no es flag) y lo para si lleva `` ` `` o `\` y una llamada de `JS_WRITE`; el hook
  deniega con su propio mensaje cuando el del heredoc no aplica. `operations.md` («El texto con escapes…») dice ahora
  que el hook también cubre este caso.
- **Decisiones**:
  - Se bloquea `node -e` y `node --eval` (también `--eval=`) cuyo script lleva `` ` `` o `\` y llama a una función de
    `JS_WRITE`, sin mirar la extensión del fichero (dos de los tres casos escribían Markdown) y con cualquier comilla:
    la propuesta no distingue la simple, que bash no altera — ticket y dev-lead
  - El mensaje sigue la forma del del heredoc y remite a Edit o a un `.mjs` del scratchpad — dev-lead

## 4. Verificación

RED antes del fix: `pnpm --dir cli exec vitest run test/kit/heredoc-guard` → 13 fallos (`nodeEvalWritesEscapes` no
existía; el hook dejaba pasar el `node -e`). Después: `Test Files  2 passed (2)` · `Tests  64 passed (64)`. Los tests
del commit son idénticos a la copia RED (`git diff --no-index`, sin diferencias).

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | El `node -e` del ticket → denegado, remite a Edit o a un `.mjs` del scratchpad | ✅ |
| 2 | `node -e "console.log(1)"` → pasa sin salida y con 0 | ✅ |
| 3 | `--eval`, `--eval=`, tras `&&`, comillas simples → se paran | ✅ |
| 4 | Sin escapes, sin escritura, `grep -e`, `node x.mjs -e`, comillas sin cerrar → pasan | ✅ |

Revisor (sonnet, effort medium), sin hallazgos importantes. Los menores:

- `node -p`, `-pe` y `node -r mod -e` no se paran — rechazado: el alcance fijado es `-e` y `--eval`; saber qué flag
  lleva valor pide una tabla de flags de node que nadie pidió.
- Envoltorios (`bash -c`, `pnpm exec node`, `env node`) no se ven — rechazado: mismo límite que el heredoc, fuera del
  alcance.
- Un `node -e` que lee, cambia `\r` con un regex y reescribe se para — aceptado como comportamiento fijado: es justo
  el caso de la 0220.
- `writeFileSync (` con espacio o `renameSync` no cuentan — rechazado: el límite de `JS_WRITE`, compartido con el
  heredoc.
- Faltan tests de `-p` y de precedencia heredoc + `node -e` — rechazado: `-p` no es alcance; la precedencia no cambia
  qué se deniega, solo el texto.
- Cabecera de tabla suelta y una línea de más de 120 columnas en este fichero — arreglado.

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió ·
cli:test: corrió 2648/2663 (15 skipped) · kit:test-headless: saltada (`--affected`: no cambia su entrada) · 39 s

Validación en campo: 2026-11-30 · gate verde · en vivo en esta sesión, el hook denegó
`node -e "require('fs').writeFileSync('…/a.ts', \`x\`)"` con el mensaje nuevo y dejó pasar `node -e "console.log(1)"`

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`)
- Inicio: 2026-11-30T11:53Z
- Esfuerzo real: 0,23 h — reloj de la sesión 0,23 h desde 2026-11-30T11:53Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −60 % frente a 0,58 h; sin esperas ni huecos (0 min): el fix cupo en el lexer que ya tenía el hook
- Coste de sujetos: no aplica
