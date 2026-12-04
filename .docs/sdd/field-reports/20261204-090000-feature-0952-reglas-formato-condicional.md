---
kit_version: 3.0.6
lane: feature
id: 20261204-090000-feature-0952-reglas-formato-condicional
task: 0952
mode: full
date: 2026-12-04
---

# Ticket para el kit — feature 0952: cierre con desviación +106 % y merge que no publicó

## Contexto

- Carril y modo: feature full, perfil delegate
- Skills del kit usadas: sdd-roadmap, sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-plan-writing, sdd-implement-subagent, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna (SPA React + API .NET + editor documental en contenedor), un equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Codex gpt-6.2-sol (implementación y revisiones, por regla del usuario), Opus 5.5 (tres
  revisores pedidos por el dev-lead)
- Coste en reloj: 10,28 h frente a 5 h de implementación estimada
- Coste en tokens: 187.465.464 del hilo + 13.066.508 de subagentes Claude; los de Codex no medidos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El esfuerzo real cuenta la investigación previa a la spec, que la estimación no cubre

- **Qué pasó**: la sesión empezó con una investigación de una incidencia de producción (versiones, logs, reproducción
  local) y solo después se abrió la feature. `sdd session tokens` mide desde el inicio de la sesión, y el plan solo
  estima la implementación: la desviación sale +106 %.
- **Fuente**: walkthrough de la feature, §2 («Esfuerzo real: 10,28 h — reloj de 2 sesiones 47,10 h desde
  2026-12-03T08:42Z»; «Estimación de implementación (del plan): 5 h»); `sdd session tokens --path <worktree> --branch
  <rama> --artifact <carpeta>`.
- **Dónde en el kit**: `cli` verbo `session tokens`; `skills/sdd-archive/SKILL.md` paso 2 (Real time).
- **Por qué el kit no lo evitó**: el verbo no distingue el tramo anterior al primer commit de la spec; la regla de
  desviación > 30 % pide la causa por esperas y huecos, no por fases.
- **Coste**: desviación inflada y un ticket obligatorio por el umbral de +100 % (causa respaldada en el walkthrough §2).
- **Propuesta**: que `session tokens` parta, por defecto, del commit que crea la spec (o acepte `--since <sha>`) y dé
  aparte el tramo previo como «exploración antes de la spec».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una sesión con 3 h de exploración antes del commit de la spec y 5 h después, WHEN
  corre `session tokens`, THEN «Esfuerzo real» da ~5 h y una línea aparte da las 3 h previas.

### 2. `sdd merge` sin `--push` no publica aunque `merge.push` sea `true`

- **Qué pasó**: el cierre corrió `sdd merge --project-root <worktree>` siguiendo el paso 7; fusionó en local y no
  publicó. `origin/<integración>` siguió en el commit anterior hasta volver a correrlo con `--push`.
- **Fuente**: `.docs/sdd/sdd-kit.json` → `"merge": { "into": "dev", "noFf": true, "removeWorktree": false, "push":
  true }`; salida del primer `sdd merge` → «Fusionado … en dev: 27996ec8a», y `git merge-base --is-ancestor 27996ec8a
  origin/dev` → exit 1; segundo con `--push` → «publicado en origin».
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 7; `skills/sdd-archive/references/merge-recipe.md` §Push.
- **Por qué el kit no lo evitó**: el paso 7 dice «the merge is `sdd merge`» sin la bandera, y el script no lee
  `merge.push`.
- **Coste**: ~3 min y un cierre que habría dicho «push hecho» sin comprobarlo (sin respaldo).
- **Propuesta**: que `sdd merge` publique cuando `merge.push: true`, o que el paso 7 pase `--push` con esa clave.
- **Verificada**: sí — reproducido en zsh con los dos comandos de «Fuente»
- **Criterio de aceptación**: GIVEN `merge.push: true`, WHEN corre `sdd merge --project-root` sobre el worktree, THEN la salida
  dice «publicado en» seguido del remoto y el remoto contiene el commit de merge.

### 3. Un conflicto de código en el sync del cierre obliga a parar aunque el dev-lead no quiera

- **Qué pasó**: el sync con la base dio conflicto en un fichero de tests y en un Dockerfile (listas que dos features
  ampliaron). El paso 6 manda que lo resuelva una persona: se paró y se preguntó. El dev-lead contestó que no se le
  vuelva a preguntar: lo resuelve el agente y lo revisan subagentes. Se resolvió, se pasó la gate entera y un revisor
  no encontró nada.
- **Fuente**: `skills/sdd-archive/SKILL.md` paso 6 («Anything else, or a doubt, a person resolves»); walkthrough §4.1
  («Conflicto de la base resuelto por el agente…»).
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6.
- **Por qué el kit no lo evitó**: no hay clave de proyecto ni local para delegar la resolución de conflictos de código.
- **Coste**: una parada del dev-lead y un turno (sin respaldo en cifras).
- **Propuesta**: clave `merge.resolveConflicts: "agent-reviewed"` que permita resolver cualquier conflicto, con la gate
  entera después y una revisión de subagente del merge antes de fusionar.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN esa clave y un conflicto en un `.mjs`, WHEN el cierre hace el sync, THEN resuelve,
  corre la gate sin filtro, despacha una revisión del commit de merge y fusiona sin preguntar.

## Lo que hice por iniciativa propia

- Anoté en las decisiones locales del proyecto la regla del dev-lead sobre los conflictos, para las sesiones
  siguientes. Funcionó en esta sesión; no se ha probado en otra.

## Funcionó, no tocar

- La re-revisión única tras la pasada de fix encontró una regresión real que el arreglo había introducido.
