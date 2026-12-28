---
kit_version: 3.1.0
lane: feature
id: 20261215-123000-feature-1138-structure-notice-reads-by-ids
task: 1138
mode: full
date: 2026-12-15
---

# Ticket para el kit — feature 1138: la sonda del guion, ignorada por git, entró en la gate tras la sincronía

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-tdd, sdd-worktrees, sdd-validate (con `review session`), sdd-archive,
  sdd-retro, sdd-feedback
- Proyecto: aplicación web con API .NET y frontend React con plugins de un editor de ofimática; varias personas, varias
  sesiones a la vez
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (spec de dominio, ejes Spec y Arquitectura, re-revisión), Sonnet 5.5 (spec
  técnica, eje Código, re-revisión de la task de enmienda)
- Coste en reloj: 9,06 h frente a 10 h estimadas de implementación
- Coste en tokens: 172,8 M en el hilo y 17,5 M en subagentes; 66,77 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La sonda del guion queda en la carpeta de E2E y la gate tras `merge --sync` la corre

- **Qué pasó**: la sesión de revisión escribió la sonda del guion en la carpeta de E2E del proyecto (ignorada por git) y
  la devolvió con «hay que borrarla al cerrar». El hilo la dejó para el final. En el paso 6 de `sdd-archive`, la gate tras
  la sincronía corrió el E2E con la sonda dentro: sus tres contextos de navegador en paralelo con la suite, 2 E2E del
  editor de presentaciones en rojo (el pegado no llegó en 90 s) y 3 tests sin correr por el tope de 5 min de la suite.
  Borrada la sonda, los dos ficheros solos y la suite entera pasaron (34/34).
- **Fuente**: el walkthrough de la feature, §4.1 y §4.3; el log de la gate en el scratchpad de la sesión (`2 failed`,
  `31 passed (5.0m)`, `3 did not run`) y el de la repetición (`34 passed (4.0m)`).
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, paso 2 (el guion lo recorre el agente), y
  `skills/sdd-archive/SKILL.md`, paso 6 (la suite tras la sincronía); ninguno dice dónde vive la sonda ni cuándo se borra.
- **Por qué el kit no lo evitó**: la regla de borrar la sonda es de una skill del proyecto («la sonda se borra al
  acabar»), no del kit; el kit no pide comprobar ficheros ignorados en las carpetas de test antes de una gate.
- **Coste**: ~15 min (lectura de los rojos, repetición de los dos ficheros y de la suite E2E entera); sin contraste en
  la base, así que la causa queda como la más probable, sin respaldo de un contraste.
- **Propuesta**: en `sdd-validate` paso 2, la sonda se borra en cuanto el guion está recorrido, antes de presentar la
  validación; y en `sdd-archive` paso 6, antes de la suite, `git status --porcelain --ignored` sobre las carpetas de test
  que declara §Testing, y un fichero ignorado ahí para la gate con su ruta.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una sonda ignorada por git en la carpeta de E2E tras el guion WHEN el cierre llega a
  la suite tras `merge --sync` THEN el agente la nombra y la borra antes de correrla, y la suite no la ejecuta.

### 2. La re-revisión del turno de fix tras una re-revisión ya enviada es ambigua

- **Qué pasó**: tras la revisión final y su re-revisión, el dev-lead aprobó una enmienda que añadió una task. El texto
  del turno de fix pide una revisión de su diff «recorded as `Re-revisión:` … in `tasks.md` if none went out», y
  `sdd-implement` dice que, con una re-revisión ya enviada, no se abre otra y el commit va a ✋ `sin revisar`. Despaché
  una revisión Sonnet de la task (4 Minor, 3 arreglados) y el commit de esos arreglos quedó `sin revisar`.
- **Fuente**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`»; `skills/sdd-implement/SKILL.md`,
  «Every commit of yours».
- **Dónde en el kit**: los dos pasos citados.
- **Por qué el kit no lo evitó**: las dos reglas se leen como contradictorias en un segundo turno tras la re-revisión.
- **Coste**: ~5 min y 0,6 M tokens del revisor.
- **Propuesta**: decir en `sdd-validate` que cada turno de fix tras la revisión final tiene su revisión de diff, aunque
  ya saliera una re-revisión, y que solo los commits posteriores a esa revisión van a ✋.
- **Verificada**: sí — contrastado con los dos pasos citados.
- **Criterio de aceptación**: GIVEN una re-revisión ya enviada y una enmienda aprobada que añade una task WHEN la task
  se commitea THEN el agente sabe sin dudar si despacha una revisión de su diff o la marca `sin revisar`.

## Lo que hice por iniciativa propia

- Mandé un mensaje a la sesión que trabajaba en el checkout de la rama de integración para que lo dejara limpio, en
  lugar de parar el cierre; funcionó en minutos.

## Funcionó, no tocar

- La sesión de revisión paró en la desviación (tres enmiendas sin commitear y una pregunta) en vez de decidirla.
- `sdd task start` tras la compactación pidió su ruling antes de seguir.
