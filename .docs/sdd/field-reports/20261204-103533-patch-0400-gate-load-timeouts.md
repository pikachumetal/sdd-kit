---
kit_version: 3.0.6
lane: patch
id: 20261204-103533-patch-0400-gate-load-timeouts
task: 0400
mode:
date: 2026-12-04
---

# Ticket para el kit — patch 0400: topes medidos con la máquina cargada en cli:test y kit:test-headless

## Contexto

- Carril y modo: patch
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-debugging, sdd-tdd, sdd-validate, sdd-verify («Running a gate»), sdd-archive, sdd-feedback
- Proyecto: el propio repo del kit (CLI en TypeScript con Vitest, moon), Windows 11
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (revisión y re-revisión del patch)
- Coste en reloj: 3,17 h frente a 2,08 h estimadas (+52 %)
- Coste en tokens: 19.133.416 del hilo y 1.059.521 de subagentes; 8,45 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. No hay receta para medir «con la máquina cargada», y la ruta obvia para las copias de carga rompe `kit:test-headless`

- **Qué pasó**: la fila pedía medir con «otras dos ramas corriendo su gate». Monté dos worktrees de `origin/develop` en el scratchpad de la sesión y los puse a correr el gate en bucle. Su `kit:test-headless` falló en menos de un segundo con `AssertionError: RUNS_DIR de 119 caracteres (máximo 100)`, así que la carga de las tres primeras corridas no incluía `kit:test-headless`. Una unidad `subst` no sirvió, porque la guarda resuelve la ruta real. Acabé moviendo las copias a `.temp/la` y `.temp/lb` del worktree, fuera del scratchpad. Después escribí dos scripts propios: uno que corre el gate en bucle y otro que lanza `cli:test` y `kit:test-headless` a la vez con reporter JSON.
- **Fuente**: `patch.md` del patch 0400 §1 y §4; salida de `pnpm exec vitest run test/kit/headless/mold-commands.test.ts` con `SDD_KIT_HEADLESS=1` en la copia del scratchpad (PowerShell).
- **Dónde en el kit**: `.docs/sdd/steering/operations.md` §Testing; la fila «Tope del gate de cierre» habla de carga pero no dice cómo reproducirla.
- **Por qué el kit no lo evitó**: ninguna regla dice cómo montar la carga de otras ramas, y la guarda de `RUNS_DIR` no avisa de que una copia en el scratchpad no cabe.
- **Coste**: unos 15 min y tres corridas con carga parcial (sin respaldo para la cifra de minutos; las corridas, en `patch.md` §4).
- **Propuesta**: una línea en §Testing con la receta. Dos `git worktree add --detach .temp/<corto> origin/develop`, cada uno corriendo `moon run kit:test-headless cli:typecheck cli:test --force` en bucle, y la rama midiendo sus dos suites a la vez. Al acabar, los worktrees se borran con `git worktree remove --force`.
- **Verificada**: sí: con esa receta, la línea base dio rojo en 3 de 3 y el fix, verde en 3 de 3 (`patch.md` §4, filas 1 y 6).
- **Criterio de aceptación**: GIVEN un patch que tiene que medir un test con carga WHEN sigue §Testing THEN monta la carga a la primera, sin rojos de `RUNS_DIR` en las copias.

### 2. El tope propio fichero a fichero no cerraba la clase: hizo falta un suelo global

- **Qué pasó**: con el tope propio en `notices`, `gitBase`, `molds` y `mold-commands`, una corrida con carga dio `Test timed out in 5000ms.` en `rulings.test.ts` y en `interviewer-transcript.test.ts`. Las copias de carga daban el mismo rojo de `rulings` en tres pasadas. Hubo que añadir `testTimeout: 20_000` a `cli/vitest.config.ts` y repetir la ronda de tres corridas.
- **Fuente**: `patch.md` del patch 0400 §3 («Decisiones») y §4, filas 5 y 6.
- **Dónde en el kit**: la fila 0400 de `ROADMAP.md` y su fila de `debt.md` proponían «darles un `timeout` propio» solo a los tests que salían en los tickets.
- **Por qué el kit no lo evitó**: los tickets nombraban los tests que habían fallado, no todos los que pasaban de 4 s con carga. Esos solo se ven midiendo la suite entera.
- **Coste**: una ronda más de tres corridas, unos 30 min (respaldo: `patch.md` §4, filas 5 y 6).
- **Propuesta**: cuando una fila proponga topes por test, que el patch mida la suite entera con carga y liste todos los tests por encima del 80 % de su tope antes de elegir valores, no solo los citados.
- **Verificada**: sí: la medida JSON de la fila 6 lista `rulings.test.ts` en 5,7 s sin tope propio.
- **Criterio de aceptación**: GIVEN una fila de timeouts por carga WHEN el patch fija los topes THEN `patch.md` §2 trae la lista de tests por encima del 80 % de su tope con carga, y la verificación no saca ningún timeout fuera de ella.

### 3. La sesión cayó dos veces a mitad de una ronda de medidas larga

- **Qué pasó**: las dos veces, durante una espera de las corridas con carga, cada una de unos 9 min. La primera fue con un `until grep … sleep 30` bloqueante en Bash con `timeout: 600000`; la segunda, con la ronda en segundo plano. Al volver, la carga estaba muerta (`exit 3221226091` en los logs de las copias) y la ronda hubo que repetirla. No lancé `sdd watch command` para ninguna verificación lenta en segundo plano, y `sdd-validate` lo pide: la regla existía y no la apliqué. No sé si habría evitado la caída, pero sí habría dejado constancia de cuándo se cortó.
- **Fuente**: `patch.md` del patch 0400 §4 (filas 3 y 4, «antes de que cayera la sesión») y §5 (hueco de 711 min); `skills/sdd-validate/SKILL.md`, «Closing drafts».
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Closing drafts» («every slow verification in the background gets its silence watch»). En `sdd-implement`, el paso 1 del patch (`references/patch-flow.md`) no dice nada de las medidas largas de la causa raíz.
- **Por qué el kit no lo evitó**: la vigilancia de silencio está en `sdd-validate`, y las medidas largas corrieron antes, en la causa raíz y la verificación del patch, donde ninguna regla la pide.
- **Coste**: dos rondas perdidas a medias, unos 35 min (respaldo: `patch.md` §5, «Desviación»).
- **Propuesta**: llevar la vigilancia de silencio a toda medida en segundo plano de más de 5 min, también en la causa raíz de un patch, y que cada ronda guarde sus resultados corrida a corrida.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una medida en segundo plano de más de 5 min en la causa raíz de un patch WHEN la sesión se corta THEN la siguiente sesión encuentra el aviso de silencio y las corridas acabadas, sin repetirlas.

## Lo que hice por iniciativa propia

- Medí `cli:test` y `kit:test-headless` a la vez con reporter JSON, en lugar de con `moon run`. Así obtuve la duración de cada test y de cada fichero, y pude dimensionar los topes con su pico real. Funcionó.
- Pasada de topes holgados (`--test-timeout 60000`) antes del fix, para medir la duración real de los tests que daban timeout. Funcionó con `cli:test`, pero no con `molds`: su `vi.setConfig` pisa el flag.

## Funcionó, no tocar

- La revisión Sonnet del patch cazó un Important real: el margen de `notices` tras su pico de 13,8 s, y que §2 atribuía a `listSources` una lectura que hacen otros. La re-revisión cazó un fichero que yo daba por «sin tope propio» y sí lo tenía.
- `sdd merge --sync`, `--verified-at` y `--push` fusionaron sin intervención.

## Menores

- Escribí §5 de `patch.md` («Estimación», «Inicio») después de editar los tests del fix, no al abrir el patch — `skills/sdd-implement/references/patch-flow.md` paso 3.
- Un `Grep` con glob `{kit/subject-output-privacy,tasks/rulings}.test.ts` no dio resultados, y lo tomé por «sin tope propio» en `patch.md`; la re-revisión lo corrigió — no localizado.
- Con esta carga, `kit:test-headless` tardó 450–583 s, por encima del tope de 5 min del gate. Solo, 294 s. Va aquí y no a la deuda, como pide «Tope del gate de cierre» — `.docs/sdd/steering/operations.md` §Testing.
