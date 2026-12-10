---
kit_version: 3.0.6
lane: feature
id: 20261203-164726-feature-0386-critical-path-file-and-duplicates
task: 0386
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0386: la lista del camino crítico llega como fichero y el check falla con una fila repetida

## Contexto

- Carril y modo: feature full, perfil delegate, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-agent-writing, sdd-worktrees, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio repo del kit (Node, CLI y skills), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: opus y sonnet (revisión de spec, ejes de la revisión final, re-revisión); sujetos de batería sonnet
- Coste en reloj: 1,50 h frente a 1,5 h estimadas
- Coste en tokens: hilo 43.587.829; subagentes 3.527.322 en 6 despachos; 18,74 $ de sesión más 2,40 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El gate de cierre en paralelo da timeouts de 5 s en `cli:test`

- **Qué pasó**: dos veces en la sesión, `cli:test` corriendo a la vez que `kit:test-headless` dio `Error: Test timed out in 5000ms.`. La primera fue en el pre-commit de la apertura, con la baseline en paralelo. La segunda, en `moon run kit:test-headless cli:typecheck cli:test --affected --base 18a625f78` (Git Bash), en `notices.test.ts › every file of skills/ is a copy or own`, `notices.test.ts › every skill text is free of source versions` y `critical-path.test.ts › gitBase › con develop atrasado usa origin/develop`. Solos, 54/54 en verde; `kit:test-headless` solo, 868/868.
- **Fuente**: la salida de ese `moon run`, guardada en un log del worktree; walkthrough de la 0386 §5.
- **Dónde en el kit**: `.docs/sdd/steering/operations.md` §Testing, «Gate de cierre»; los `testTimeout` de `cli/vitest.config.ts` para esos tests.
- **Por qué el kit no lo evitó**: el gate junta las dos tareas en un `moon run`, y moon las corre en paralelo; los tests que lanzan git o recorren `skills/` no caben en 5 s bajo esa carga.
- **Coste**: dos tandas repetidas, unos 6 min (sin respaldo).
- **Propuesta**: subir el `timeout` de esos tests, o declarar en el gate que `kit:test-headless` y `cli:test` corren uno tras otro.
- **Verificada**: sí — reproducido con el `moon run` citado en Git Bash, y verde con los dos ficheros solos.
- **Criterio de aceptación**: GIVEN el gate de cierre con las tres tareas en una máquina de desarrollo con Windows, WHEN corre entero, THEN `notices.test.ts` y `critical-path.test.ts` pasan sin timeouts en 3 de 3 corridas.

### 2. `tools.txt` no guarda el contenido de un `Write`, y la carpeta del sujeto se borra

- **Qué pasó**: la fila en prosa `CPT4-F` juzga el contenido del fichero que escribe el sujeto. En `tools.txt` solo está la ruta del `Write`, y el run dir con su scratchpad desaparece al acabar. Hubo que escribir un script que sacara el contenido del `.jsonl` del sujeto. Dos de los cuatro sujetos escribieron con `cp` y `printf >>`, otra forma que tampoco deja el contenido en `tools.txt`.
- **Fuente**: `green/out/cpt4-1.tools.txt` de la carpeta de la 0386; `tests/batteries/sdd-archive/battery.md`, fila `CPT4-F`; re-revisión de la 0386 (dos Minor sobre esa fila).
- **Dónde en el kit**: `tests/headless/lib.mjs`, la extracción de `tools.txt`; `tests/headless/battery.mjs verdict`.
- **Por qué el kit no lo evitó**: el formato de `tools.txt` es la llamada, no lo que escribe, y no hay fila de tipo «contenido escrito en <ruta>».
- **Coste**: unos 15 min y un script temporal (sin respaldo), más una pasada de redacción de `CPT4-F` tras la re-revisión.
- **Propuesta**: que `verdict` guarde junto a `tools.txt` el contenido de cada `Write` y `Edit` del sujeto, o un predicado `written: <ruta> /regex/`.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un sujeto que hace `Write` de `critical-path.proposed.md` en su scratchpad, WHEN corre `battery.mjs verdict`, THEN el contenido escrito se lee en `out/` sin abrir el `.jsonl`.

### 3. El harness de baterías no puede actuar entre el primer turno y `TURN2`

- **Qué pasó**: el Important del eje Spec («la lista copiada va en el commit de cierre») no tuvo escenario que lo reprodujera. Para hacerlo, la copia tiene que estar hecha antes del segundo turno, y `resume` de `lib.mjs` solo manda el mensaje. Se arregló en el texto, verificado solo con la suite, y quedó en 4.3 como no observado.
- **Fuente**: `tests/headless/lib.mjs`, `launch` y `resume`; walkthrough de la 0386, §3 «Decisiones tomadas sin el dev-lead» y §4.3.
- **Dónde en el kit**: `tests/headless/lib.mjs`, `resume`.
- **Por qué el kit no lo evitó**: el molde fija el estado antes de `launch`, y nada lo cambia entre turnos.
- **Coste**: una regla del cierre sin medir (sin respaldo en minutos).
- **Propuesta**: un `s.beforeResume` que el molde pueda fijar y que corra antes de `resume`.
- **Verificada**: sí — contrastado con `tests/headless/lib.mjs`, `launch` (`return s.env.TURN2 ? resume(…) : 0`).
- **Criterio de aceptación**: GIVEN un molde con `s.beforeResume` que copia un fichero, WHEN corre con `TURN2`, THEN el segundo turno ve la copia hecha (RED hoy: la opción no existe).

## Lo que hice por iniciativa propia

- Generé los encargos de los ejes y de la re-revisión con un script que rellena los huecos de `spec-reviewer-prompt.md`, `code-reviewer-prompt.md` y `re-review-prompt.md` y lista los `<…>` que quedan. Funcionó: ningún hueco del encargo quedó sin rellenar.
- Probé la regex de `CPT4-W` contra casos sintéticos (10, con los dos falsos positivos de la revisión) antes de volver al veredicto.

## Funcionó, no tocar

- La revisión final en dos ejes: el de Spec encontró la Important que el de Código no veía (y declinó juzgarla); el de Código, el duplicado de `fila-sin-test`.
- `review.minors: fix` con una sola pasada y una re-revisión: los cinco hallazgos se cerraron sin abrir otra ronda.

## Menores

- `re-review-prompt.md` pide `[REPORT_FILE]`, el informe del fix, y en Native nadie lo escribe: el re-revisor lo señaló como ausente — `skills/sdd-implement-subagent/re-review-prompt.md`.
- La línea «Compactación» del walkthrough se saca de un `Ruling: compactación` del ledger que la compactación de la Task 2 no dejó — `skills/sdd-templates/templates/walkthrough-template.md` §2.
- Un `sed` sobre una fila de batería con `\|` y `\s` rompió sus escapes y hubo que rehacerla con Edit — no localizado.
