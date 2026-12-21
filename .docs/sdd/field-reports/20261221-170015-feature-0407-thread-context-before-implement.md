---
kit_version: 3.2.1
lane: feature
id: 20261221-170015-feature-0407-thread-context-before-implement
task: 0407
mode: spike
date: 2026-12-21
---

# Ticket para el kit — feature 0407: el paquete de la re-revisión de un spike deja fuera el diff de `research.md`

## Contexto

- Carril y modo: feature spike, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit (repo de skills y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.5, effort no registrado
- Modelos de los subagentes: Opus 5.5 (`sdd-kit:effort-high`) en la revisión final y en la re-revisión
- Coste en reloj: 0,60 h frente a 1,1 h estimadas
- Coste en tokens: 26.865.981 del hilo y 6.271.511 de subagentes; 15,14 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd review brief --re-review` en un spike no mete en el paquete el diff de `research.md` ni de `out/`

- **Qué pasó**: la pasada de fix tocó `context.mjs`, `out/context.md` y `research.md`. Las cifras de `research.md` eran la mitad de lo que había que comprobar. El paquete `review-516fda05f..205c22693.diff` solo traía `context.mjs`. El re-revisor lo dijo en su informe («El paquete de diff solo traía `context.mjs`, así que el diff de `research.md` y `out/context.md` lo saqué con `git diff` en el worktree de revisión») y sacó esos diffs a mano.
- **Fuente**: informe del re-revisor de esta sesión; `cli/src/review/prepare.ts:113` → `const own = feature.mode === 'spike' ? \`:(exclude,glob)${folder}/*.md\` : …`; `cli/src/review/prepare.ts:50` → `':(exclude,glob).docs/sdd/changes/**/out/**'`.
- **Dónde en el kit**: `cli/src/review/prepare.ts`, `pathspecs()`, que comparten la revisión final y la re-revisión (`skills/sdd-verify/references/closing-the-review.md`, «The single re-review»).
- **Por qué el kit no lo evitó**: en la revisión final el encargo da la ruta de `research.md` y el revisor lo lee entero, así que excluirlo del diff no quita nada. En la re-revisión lo que se revisa es el cambio, y en un spike el cambio de la pasada de fix suele estar en `research.md` y en la salida.
- **Coste**: unos minutos del re-revisor, que esta vez lo vio solo (4 min el despacho, según `sdd session tokens`). Si no lo hubiera visto, las dos frases desfasadas de `research.md` que encontró habrían pasado sin revisar.
- **Propuesta**: con `--re-review` y `mode: spike`, que `pathspecs()` no excluya `<carpeta>/*.md` ni `out/**`, o que el encargo de la re-revisión diga «el diff de `research.md` y `out/` no va en el paquete: sácalo con `git diff <rango> -- <carpeta>`».
- **Verificada**: sí — contrastado con `cli/src/review/prepare.ts:113` y `:50`
- **Criterio de aceptación**: GIVEN un spike cuya pasada de fix cambia `research.md`, WHEN corre `sdd review brief <plan> --re-review <sha>`, THEN el paquete trae el hunk de `research.md` (hoy no lo trae).

## Lo que hice por iniciativa propia

- Escribí los hallazgos abiertos en un fichero del workspace y se lo pasé a `sdd review brief --findings`, para que el re-revisor juzgara cada uno con su veredicto. Funcionó: los 10 volvieron con su veredicto, uno por uno.

## Funcionó, no tocar

- `sdd review brief` en una llamada (worktree, paquete y encargo, con la línea `al volver:`), en la revisión final y en la re-revisión.
- `sdd session tokens` y `estimation log`: el bloque de tiempo y la fila salieron sin tocar nada a mano.
- `sdd merge --sync` y `sdd merge --push` sin incidencias.

## Menores

- `sdd spec retired` tomó como retirados dos nombres de script entre backticks de la fila «nada» de «Lo que se retira o cambia de forma»; se resolvió quitándoles los backticks — `skills/sdd-spec-approval/SKILL.md` §1
- `spec size` avisó de cinco decisiones de ✋ de más de 65 palabras; el detalle pasó a Approach — `skills/sdd-spec-approval/SKILL.md` §1
