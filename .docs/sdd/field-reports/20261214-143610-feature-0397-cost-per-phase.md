---
kit_version: 3.1.0
lane: feature
id: 20261214-143610-feature-0397-cost-per-phase
task: 0397
mode: full
date: 2026-12-14
---

# Ticket para el kit — feature 0397: coste por fase en timing.json, remedido en sdd merge

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate` (con `sdd review session`), `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio repo del kit (CLI en TypeScript, Vitest, moon), una persona
- Modelo del hilo: Opus 5.5; la revisión final, en una sesión `claude -p` con Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de spec y eje Código), Opus 5.5 (ejes Spec y Arquitectura, re-revisión)
- Coste en reloj: 2,89 h frente a 1,5 h de implementación estimada (+93 %)
- Coste en tokens: hilo 61.658.882, subagentes 7.519.907 en 8 despachos, 28,34 $; la sesión de revisión, 12,24 $ según su informe

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La spec no vio el commit de limpieza de registros de `sdd merge`, que ya documentaba otra capacidad

- **Qué pasó**: la spec fijó que el `cost` remedido se enmienda en «el commit de merge». La revisión final halló que, cuando `sdd merge` añade su commit `docs(registros): quita las filas repetidas del merge` encima, la remedición no ocurría (`timing: no remedido (merge en fast-forward)`). La pasada de fix lo arregló enmendando `HEAD`, y eso fue un desvío de la spec: parada del dev-lead, un revisor más sobre la enmienda y 9 hallazgos de coherencia de texto que plegar. Ese commit está descrito en `capabilities/merge-records.md`, «Tras fusionar, las filas repetidas de los registros se limpian», que ni la spec ni sus tres revisores leyeron: la spec solo declaró `estimation` y `closing-merge`.
- **Fuente**: `.docs/sdd/capabilities/merge-records.md:70-74`; `.docs/sdd/changes/20261214-114558-feature-0397-cost-per-phase/spec.md` §Enmiendas; `tasks.md` de la misma carpeta (`Pasada de fix: juntada en el cierre, 7 hallazgos RED→GREEN`); `sdd session tokens` → despacho «Revisión enmienda spec 0397» 257.863 tokens
- **Dónde en el kit**: `skills/sdd-propose/SKILL.md` paso 1 («read only those that, by their purpose, the change will touch»); `skills/sdd-spec-review/references/reviewer-brief.md` (el revisor lee solo las capacidades tocadas)
- **Por qué el kit no lo evitó**: el índice de capacidades separa `closing-merge` y `merge-records`, que describen el mismo verbo, `sdd merge`; elegí por propósito y dejé fuera la segunda. La regla existía y la apliqué mal: el nombre del verbo no apareció en la elección.
- **Coste**: una parada del dev-lead y una ronda de enmienda (~0,8 $ de revisor y ~15 min de hilo, sin respaldo los minutos); la pasada de fix entera fue de la revisión final (`tasks.md`)
- **Propuesta**: que `sdd capability index` acepte un término (`--grep "sdd merge"`) y liste las capacidades que lo nombran en sus requisitos, y que el paso 1 de `sdd-propose` lo corra con cada verbo o fichero que el cambio toca, en vez de elegir por el propósito escrito.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `capabilities/` con `closing-merge.md` y `merge-records.md`, los dos con requisitos que nombran `sdd merge` WHEN se corre `sdd capability index --path .docs/sdd --grep "sdd merge"` THEN salen las dos.

### 2. La revisión final es la fase más cara, y aquí se pagó dos veces

- **Qué pasó**: el `timing.json` de esta feature (el primero con coste por fase) da a `revision` 36,1 M de tokens y 15,28 $ de 28,34 $ de la sesión del worktree. Además, la sesión `claude -p` de `sdd review session` informó 12,24 $ propios. El cierre, medido en el merge, pasa de 0,25 $ a 4,44 $.
- **Fuente**: `git show origin/develop:.docs/sdd/changes/20261214-114558-feature-0397-cost-per-phase/timing.json` (`cost`); salida de `sdd review session` → `coste de la sesión: 12.24 $`
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` («Order», sesión de revisión); `cli/src/review/`
- **Por qué el kit no lo evitó**: no es un fallo: es el dato que la 0397 deja medido. Hace falta saber si los 12,24 $ de la sesión `claude -p` están dentro o fuera de los 15,28 $ de `revision` (su transcript vive en la carpeta del mismo worktree).
- **Coste**: 15,28 $ de revisión en `timing.json`; 12,24 $ de la sesión de revisión, sin respaldo de si se solapan
- **Propuesta**: comprobar si `sdd session tokens` cuenta el transcript de la sesión `claude -p` (dos sesiones en «reloj de 2 sesiones» sugiere que sí) y decirlo en la capacidad `estimation`, para que el coste por fase de la revisión no se lea doble.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una feature cerrada con `sdd review session` WHEN se corre `sdd session tokens` THEN el informe dice si el coste de esa sesión está dentro, y la cifra cuadra con el `coste de la sesión` que imprimió el verbo.

## Lo que hice por iniciativa propia

- El cruce con el script de la research (`cross-check.mjs`) usa una copia literal del script con `export` y sin `main()`, porque el original escribe en `out/` de un artefacto de evento. Funcionó: 10/10 en tokens y en dólares.

## Funcionó, no tocar

- `sdd merge` de esta misma feature remidió su propio `cost`: la salida dijo `timing: remedido hasta el merge (20261214-114558-feature-0397-cost-per-phase)` y el cierre en `develop` pasó de 0,9 M · 0,25 $ a 17,9 M · 4,44 $.
- `sdd review session` corrió gate, guion real en repos desechables, tres ejes, pasada de fix y re-revisión, y se paró sola en el desvío de la spec.
- `sdd task done` se negó a registrar una task con un `vitest` sin `--test-timeout` sobre una carpeta con tests lentos.

## Menores

- El commit de cierre lo bloqueó `word-budget.test.ts` (`architecture.md` mide 4884 y el tope es 4877): no medí el tope antes de escribir el aprendizaje — `skills/sdd-archive/references/learnings.md` («A destination at its word cap»).
- El commit de cierre lo bloqueó `kit:roadmap` (Now sin ordenar) al marcar ✅ una fila que estaba bajo tres 🔄 — `skills/sdd-archive/references/records.md` («Roadmap»).
- Cuatro scripts de una vez con heredoc o `node -e` los paró el hook del repo en Git Bash; se escribieron con `Write` — no localizado en el kit (hook de `.claude/hooks/`).
- `npx vitest` y `npx tsc` desde `cli/` resolvieron la ruta mal (`Cannot find module '…\vitest\vitest.mjs'`); funcionó `node cli/node_modules/vitest/vitest.mjs` — no localizado.
