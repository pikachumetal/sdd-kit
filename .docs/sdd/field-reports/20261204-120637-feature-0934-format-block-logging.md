---
kit_version: 3.0.6
lane: feature
id: 20261204-120637-feature-0934-format-block-logging
task: 0934
mode: full
date: 2026-12-04
---

<!-- cspell:ignore shortstat -->

# Ticket para el kit — feature 0934: el cierre no ve una colisión de versiones con la base y obliga a una task tras el commit de cierre

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución subagent
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-subagent, sdd-worktrees, sdd-validate, sdd-verify, sdd-archive, sdd-retro,
  sdd-agent-writing, sdd-feedback
- Proyecto: aplicación web con backend .NET y frontend React, plugins servidos a un editor de documentos de terceros,
  varias sesiones de agente en paralelo sobre la misma rama de integración
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (implementadores, RED, revisiones de task, eje de código, pasada de fix) y
  Opus 5.5 (ejes de spec y arquitectura, re-revisión)
- Coste en reloj: 5,78 h frente a 9 h estimadas
- Coste en tokens: 139.187.874 del hilo y 74.240.319 de subagentes en 27 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El sync merge del cierre no detecta una colisión con la base que git no marca como conflicto

- **Qué pasó**: la rama y otra feature ya fusionada (y desplegada) subieron por separado las mismas carpetas
  versionadas de plugins a los mismos números (`<plugin>-v24`, `-v22`…). El proyecto exige una versión nueva de la
  carpeta por cada cambio, porque el navegador la cachea. `sdd merge --sync` solo devolvió conflictos de texto en
  Markdown (números de versión en documentos) y un `DD`; la fusión limpia habría dejado los cambios de la rama dentro de
  la carpeta ya cacheada en producción. Se vio leyendo esos conflictos, no por un paso del kit. Hizo falta una task
  nueva (subir otra vez las versiones) después del commit de cierre y del merge de sincronización, y la historia quedó
  `cierre → merge → task → docs`, fuera de la forma «apertura, una por task, cierre».
- **Fuente**: salida de `sdd merge --sync` → `base: conflicto en .claude/skills/…/SKILL.md, …/architecture.md,
  …/index.html`; `git log --first-parent` de la rama; walkthrough de la 0934 §3 («Task 8, en el cierre»)
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6 («Integrated base») y paso 5 («History»);
  `skills/sdd-archive/references/merge-recipe.md` línea 7
- **Por qué el kit no lo evitó**: el paso 6 solo mira conflictos de git y la suite; un invariante del proyecto que
  cruza ramas (nombres versionados únicos) no tiene dónde declararse, y la suite pasa en verde porque las rutas son
  coherentes dentro del árbol fusionado
- **Coste**: una parada al dev-lead, una task de 143 ficheros y una segunda pasada de `frontend:check`,
  `root:critical-path` y `frontend:e2e`, ~45 min (commit `fae694c76` y walkthrough §4.1)
- **Propuesta**: que `operations.md` §Testing pueda declarar un «Chequeo tras integrar la base» (un comando que compara
  la rama con `origin/<integración>`), que `sdd merge --sync` corra tras cada sincronización antes de la suite; y que
  «History» diga qué forma toma la historia cuando el cierre necesita una task después del merge de sincronización
  (task y un commit de registros detrás, sin rehacer el squash)
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `operations.md` declara un chequeo tras integrar la base que falla si una carpeta
  versionada cambiada en la rama existe ya en `origin/<integración>` con otro contenido, WHEN `sdd merge --sync`
  integra una base así, THEN sale `base: chequeo en rojo: <salida>` y el cierre vuelve a `sdd-implement` antes del
  commit de cierre

### 2. Un conflicto `DD` (los dos lados borran el mismo fichero) cuenta como «no Markdown» y lo para una persona

- **Qué pasó**: el único conflicto que no era Markdown era un `index.html` que los dos lados habían borrado (`DD`). La
  receta manda que lo resuelva una persona y deja el cierre «No terminado»; se resolvió con `git rm` porque el dev-lead
  pidió fusionar, y se dijo en el mensaje final
- **Fuente**: `git status --short` → `DD apps/…/index.html`; `skills/sdd-archive/references/merge-recipe.md:10`
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md` línea 10
- **Por qué el kit no lo evitó**: la regla clasifica por extensión, no por la forma del conflicto
- **Coste**: un mensaje extra al dev-lead y una explicación en el cierre, ~5 min
- **Propuesta**: tratar `DD` como resoluble por el agente en cualquier perfil, con su línea `Conflicto de la base
  resuelto por el agente: <fichero> — los dos lados lo borran`
- **Verificada**: sí — contrastado con `skills/sdd-archive/references/merge-recipe.md:10`
- **Criterio de aceptación**: GIVEN `sdd merge --sync` deja un `DD`, WHEN el cierre lee el conflicto, THEN lo resuelve
  con `git rm`, lo nombra con su línea y sigue sin quedar «No terminado»

### 3. Tras la re-revisión única, toda vuelta de fix queda «sin revisar», también la mecánica

- **Qué pasó**: tras la re-revisión única llegaron dos commits de código: un arreglo de 27 líneas que destapó una sonda
  en el editor real y la subida de versiones del hallazgo 1 (213 líneas, solo rutas). Los dos fueron al ✋ como
  `sin revisar`, porque la regla no deja abrir otra revisión y el umbral de «revisado en el hilo» es de 20 líneas de
  documentación
- **Fuente**: `skills/sdd-implement/SKILL.md:69`; `skills/sdd-validate/SKILL.md:28`; `git diff --shortstat` de la
  subida → `143 files changed, 213 insertions(+), 212 deletions(-)`
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md` línea 69 («Every commit of yours») y
  `skills/sdd-validate/SKILL.md` línea 28
- **Por qué el kit no lo evitó**: no distingue un diff de sustitución mecánica (rutas, renombrados) de uno con lógica
- **Coste**: dos commits fusionados sin otra mirada; sin defecto observado (walkthrough §4.3)
- **Propuesta**: un diff cuyas líneas cambiadas solo sustituyen un literal por otro (comprobable con un script que
  normaliza el patrón) cuenta como revisado en el hilo con la orden que lo comprueba; y una vuelta de fix con lógica
  tras la re-revisión admite una revisión barata (sonnet, effort medium) solo de su diff
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un commit tras la re-revisión que solo cambia `-v24` por `-v25` en 143 ficheros,
  WHEN se clasifica, THEN queda `revisado en el hilo` con la orden que normaliza el patrón, no `sin revisar`

## Lo que hice por iniciativa propia

- Resolver los trozos en conflicto cuando, normalizando el número de versión (`-v\d+`), la rama no cambiaba nada más
  (el lado de la rama igual al de la base): se toma el de la base. Resolvió 3 ficheros sin tocar a mano el contenido
  de la otra feature. Funcionó; candidato a regla del sync merge.
- Recorrer el guion en el editor real con una sonda también después de la pasada de fix: destapó un fallo que los tests
  con editor falso y los tres ejes no vieron.

## Funcionó, no tocar

- La sonda del guion en el editor real antes de darlo (`skills/sdd-validate/SKILL.md`, paso 2): encontró dos fallos
  de producto que la suite no veía.
- `review.minors: fix`: todos los menores de la revisión final entraron en una sola pasada.

## Menores

- Escribí `Validación:` en vez del literal `Validado:` del paso 1 de `sdd-archive`; lo vi al releer el paso — no
  localizado como defecto del kit, la plantilla ya lo fija.
