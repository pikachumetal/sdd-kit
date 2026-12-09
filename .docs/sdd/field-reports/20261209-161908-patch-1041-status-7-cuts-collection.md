---
kit_version: 3.0.6
lane: patch
id: 20261209-161908-patch-1041-status-7-cuts-collection
task: 1041
mode:
date: 2026-12-09
---

<!-- cspell:ignore oneline -->

# Ticket para el kit — patch 1041: un error del servidor de edición corta una espera del API

## Contexto

- Carril y modo: patch, nacido de partir una feature al arrancarla
- Skills del kit usadas: sdd-propose, sdd-roadmap, sdd-implement (flujo de patch), sdd-debugging, sdd-tdd,
  sdd-validate, sdd-verify, sdd-archive, sdd-feedback
- Proyecto: aplicación web interna con API .NET, frontend React y editor de documentos externo; monorepo con moon;
  varias personas y varias sesiones en paralelo por worktree
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (el revisor único del patch)
- Coste en reloj: 0,47 h de esfuerzo frente a 1,12 h estimadas (−58 %)
- Coste en tokens: 16.740.462 del hilo y 217.658 de subagentes, 4,92 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd roadmap publish` commitea sobre la rama de integración local atrasada y no la sube

- **Qué pasó**: dos veces en la sesión, `sdd roadmap publish` dejó su commit encima de la rama de integración
  local, que iba 6 commits por detrás del remoto, sin decir nada y sin subirlo. `git status -sb` en el checkout de
  la integración → `## dev...origin/dev [ahead 1, behind 6]`. Hubo que hacer a mano `git pull --rebase` y
  `git push` en ese checkout, y después traer el resultado a la rama de trabajo. El comando no imprimió ninguna línea.
- **Fuente**: `node sdd.js roadmap publish --project-root <wt> --message <m> ROADMAP.md …` en PowerShell 7 → sin
  salida; `git log --oneline -3 dev` → el commit nuevo sobre el viejo tope local; `git rev-list --left-right --count
  origin/dev...dev` → 6 por detrás y 1 por delante.
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md` paso 6 («Publish the reservation») y el comando
  `roadmap publish` de la CLI.
- **Por qué el kit no lo evitó**: el paso 6 dice que el commit «existe para los demás worktrees» al publicarse, pero
  no dice que no se sube ni que parte de la integración local; la ayuda del comando tampoco lo dice.
- **Coste**: ~10 min en dos publicaciones (sin respaldo en commit: el tiempo sale del hilo).
- **Propuesta**: que `roadmap publish` haga `fetch` y parta de `origin/<into>` (o se niegue si la local va atrasada),
  y que suba con `--push`, o que imprima `publicado en <rama> local, sin subir` y el paso 6 diga cómo subirlo.
- **Verificada**: sí — reproducido dos veces en la sesión con el comando de «Fuente» en PowerShell 7.
- **Criterio de aceptación**: GIVEN la integración local va N commits por detrás del remoto, WHEN se corre
  `sdd roadmap publish`, THEN el commit queda encima de `origin/<into>` y se sube, o el comando falla diciendo que la
  local está atrasada; nunca deja un commit local divergente en silencio.

### 2. La gate de cierre no pide guardar la salida entera de cada tarea antes de filtrarla

- **Qué pasó**: corrí `moon run backend:test` con un filtro de líneas (`Select-String … | Select-Object -First 40`)
  y el resumen de pasados y fallidos quedó fuera. moon no guarda la salida de esa tarea en su caché, así que hubo que
  repetirla, contra la regla del proyecto de pasar la gate una sola vez.
- **Fuente**: la búsqueda de `stdout.log` bajo `.moon/cache/states/` solo encontró la tarea de unitarios; la
  segunda pasada, redirigida a un fichero, dio el resumen.
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, «Running a gate»; `skills/sdd-archive/SKILL.md` paso 6 ya
  habla de «the saved output», pero ningún paso dice que se guarde.
- **Por qué el kit no lo evitó**: la regla de la línea `Gate:` exige N/M por tarea, pero no cómo conservar la salida
  para sacarlos; el error fue mío.
- **Coste**: una pasada extra de `backend:test` (~2 min) y una nota de excepción en el registro del patch.
- **Propuesta**: en «Running a gate», cada tarea se corre redirigida entera a un fichero del scratchpad y se filtra
  después; el fichero se borra al cerrar.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una gate con varias tareas, WHEN el agente la corre, THEN cada tarea deja su
  salida entera en un fichero antes de cualquier filtro, y la línea `Gate:` sale de esos ficheros sin repetir ninguna
  tarea.

### 3. `sdd-validate` no tiene ruta para un rojo de la gate que también falla sin la rama

- **Qué pasó**: la gate de cierre dio rojos de una zona que el patch no toca. «A failure goes back to
  `sdd-implement`» no encaja (no hay nada que arreglar en la rama). Improvisé el contraste en un worktree temporal de
  la base (los mismos 22 nombres fallan sin la rama) y paré para que la persona decidiera. Esa ruta sí la describe
  `sdd-archive` paso 6 («A red suite»: contraste en un worktree desacoplado; fusionar sobre un rojo que también falla
  sin la rama lo decide el dev-lead), pero se llega a ella después de la validación.
- **Fuente**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`»; `skills/sdd-archive/SKILL.md`
  paso 6.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order» paso 1 y «A failure goes back to `sdd-implement`».
- **Por qué el kit no lo evitó**: la regla de `sdd-validate` supone que todo rojo es de la rama.
- **Coste**: ~10 min de contraste y una parada para decidir (sin respaldo en commit).
- **Propuesta**: que `sdd-validate` remita a «A red suite» de `sdd-archive` para un rojo cuyo fichero la rama no toca:
  contraste en la base, fila de deuda y decisión del dev-lead antes del cierre.
- **Verificada**: sí — contrastado con `skills/sdd-validate/SKILL.md` y `skills/sdd-archive/SKILL.md` paso 6.
- **Criterio de aceptación**: GIVEN una gate con un rojo en un fichero que la rama no toca y que también cae en la
  base, WHEN `sdd-validate` lo encuentra, THEN no abre una task en `sdd-implement`: contrasta en la base, propone la
  fila de deuda y para para la decisión de fusionar.

### 4. `sdd-propose` abre la rama del patch antes de que el flujo de patch reproduzca el fallo

- **Qué pasó**: `sdd-propose` paso 3 crea la rama, reclama el id y (por una regla del proyecto) marca la fila en
  curso; después `references/patch-flow.md` paso 1 pide reproducir, y su red flag prohíbe abrir rama o carpeta de un
  patch cuyo fallo no se ha reproducido. Aquí se reprodujo con el RED, sin coste, pero el orden de los dos textos
  choca.
- **Fuente**: `skills/sdd-propose/SKILL.md` paso 3; `skills/sdd-implement/references/patch-flow.md` paso 1 y «Red
  flags».
- **Dónde en el kit**: los dos ficheros de «Fuente».
- **Por qué el kit no lo evitó**: cada skill es coherente sola; la contradicción solo sale al encadenarlas.
- **Coste**: ninguno medido.
- **Propuesta**: que `sdd-propose` paso 3, en un patch de fallo, deje la rama para después de la reproducción, o que la
  red flag de `patch-flow.md` admita la rama ya abierta por `sdd-propose`.
- **Verificada**: sí — contrastado con los dos ficheros de «Fuente».
- **Criterio de aceptación**: GIVEN un patch de fallo, WHEN se encadenan `sdd-propose` y `sdd-implement`, THEN el
  orden de rama, reclamación del id y reproducción es el mismo en los dos textos.

## Lo que hice por iniciativa propia

- Proponer partir la feature en un patch y una feature al ver que el carril pedido no cumplía el predicado; aceptado.
- En el cierre, cruzar la región del fichero compartido con otra rama en curso desde su worktree local, que no estaba
  en el remoto; funcionó y dejó dicho qué líneas vecinas tocará la segunda en fusionar.

## Funcionó, no tocar

- El revisor único de Sonnet del flujo de patch encontró un caso real (una rama de espera que devolvía éxito con el
  error nuevo) que se arregló con su test en rojo.
- La pregunta de carril con las condiciones del predicado una a una hizo visible que el carril pedido no valía.
