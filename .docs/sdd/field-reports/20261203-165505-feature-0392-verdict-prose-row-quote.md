---
kit_version: 3.0.6
lane: feature
id: 20261203-165505-feature-0392-verdict-prose-row-quote
task: 0392
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0392: `verdict` exige cita literal para dar por leída una fila en prosa

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-worktrees, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en TypeScript, arnés de baterías en Node, moon), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: sonnet (revisores de la spec, eje Código), opus (eje Spec, re-revisión)
- Coste en reloj: 1,06 h de esfuerzo frente a 2,9 h estimadas (sin medir aún el final del cierre)
- Coste en tokens: 32,7 M del hilo y 3,2 M de subagentes, 13,97 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Los gates con dos tareas pesadas en paralelo dan rojos de carga que no se repiten, por segunda y tercera vez en la sesión

- **Qué pasó**: en el gate de cierre sobre el commit de la task, `kit:test-headless` dio 9 rojos (`mold-commands`, `molds` con `extract.mjs salió con 1`, `run` por timeout) y los tres ficheros solos dieron 503/503. En el gate sobre el merge de sincronización, `cli:test` dio 3 timeouts de 5 s en `critical-path.test.ts > gitBase` mientras `kit:test-headless` corría a la vez, y el fichero solo dio 32/32 en la rama y en `origin/develop`. Antes, un timeout de `notices.test.ts`, ya en la deuda. Cada rojo pidió un contraste y una pasada nueva de `kit:test-headless` (~2 min cada una), y moon cortó `kit:test-headless` en las dos pasadas rojas, así que hubo que relanzarla entera.
- **Fuente**: `walkthrough.md` de la 0392 §4.1; logs `.temp/sdd/watch/20261203-162253-96868.log` (`Tests  3 failed | 2844 passed`) y `.temp/sdd/watch/20261203-162652-78128.log` (`Tests  882 passed`); filas de `.docs/sdd/steering/debt.md` de `molds.test.ts` bajo carga, de `notices.test.ts` y de `critical-path.test.ts`
- **Dónde en el kit**: `.docs/sdd/steering/operations.md` línea 9 («Gate de cierre»), y los tests con git y subprocesos de `cli/test/kit/`
- **Por qué el kit no lo evitó**: el gate corre `kit:test-headless` y `cli:test` a la vez en una máquina con otras sesiones, y varios tests con git mantienen el tope de 5 s de vitest
- **Coste**: ~25 min de contrastes y relanzamientos en dos pasadas (walkthrough §4.1); una fila nueva de deuda
- **Propuesta**: subir el `testTimeout` de los ficheros que lanzan git o subprocesos (`critical-path.test.ts`, `notices.test.ts`) a 30 s, como ya tiene `run.test.ts`, o serializar en el gate `kit:test-headless` y `cli:test`
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN otra sesión corriendo una batería WHEN corre el gate de cierre THEN `critical-path.test.ts` no da timeout en 3 pasadas seguidas

### 2. Esperar la CI de la rama con `gh run list --commit <sha corto>` no encuentra el run nunca

- **Qué pasó**: para la regla 7 (mirar la CI de la rama antes del `sdd merge`), vigilé `gh run list --workflow ci.yml --commit 70597b97c`, que devuelve `[]` siempre: `--commit` solo casa con el sha entero. La vigilancia estuvo 20 min sin salida hasta el aviso de silencio; con `--branch <rama>` salió el run con `success` en el momento.
- **Fuente**: `.temp/sdd/watch/20261203-163309-123188.log` (`lleva 20 min sin escribir`); `gh run list --branch feature/0392-verdict-prose-row-quote` → `"conclusion":"success","headSha":"70597b97cd5c…"`
- **Dónde en el kit**: `CLAUDE.md` del repo, regla 7 («espera el run de `ci.yml` de ese commit»), sin la orden para leerlo; `skills/sdd-archive/references/merge-recipe.md` «The base's CI» remite a la orden de «CI de la base»
- **Por qué el kit no lo evitó**: la regla dice qué esperar pero no con qué orden, y el sha corto es el que imprime `git log --oneline`
- **Coste**: 20 min de reloj parado
- **Propuesta**: que la regla 7 dé la orden con el sha entero, `gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)"`, o que `sdd merge --check` lea la CI de la rama
- **Verificada**: sí — reproducido con `gh run list --workflow ci.yml --commit 70597b97c` en Git Bash (`[]`) frente a `--branch` (run encontrado)
- **Criterio de aceptación**: GIVEN una rama recién empujada WHEN el hilo sigue la regla 7 THEN su orden devuelve el run del commit, sin vigilancia vacía

## Lo que hice por iniciativa propia

- Pasé el guion de la spec por una copia real de la salida de la batería de la 0387 antes de la revisión final: confirmó el caso de campo (`sin leer: CO2P en co2p-2`) sin gastar sujetos.

## Funcionó, no tocar

- La revisión final por ejes con la pasada de fix única y una re-revisión opus: 9 hallazgos cerrados en una pasada, re-revisión limpia.
- `sdd merge --sync` y el contraste del rojo de la receta: dejaron claro en minutos que el rojo no era de la rama.

## Menores

- `printf` con `\0` en el mensaje de commit hizo fallar el commit (`a NUL byte in commit log message not allowed`) después de que el pre-commit pasara entero (~1 min) — no localizado
- El hook del repo bloqueó dos veces un heredoc y un `node -e` que escribían ficheros; la regla ya existía y no la apliqué — `.claude/hooks/`
