---
kit_version: 3.1.0
lane: patch
id: 20261215-120528-patch-0000-sdd-id-next-lento
task: "0000"
mode:
date: 2026-12-15
---

# Ticket para el kit — patch 0000: `sdd id next` lanza dos procesos git por rama, en serie, y tarda minutos

## Contexto

- Carril y modo: ninguno; ticket suelto de una sesión de coordinación, sin feature ni patch
- Skills del kit usadas: `sdd-roadmap` (reserva de ids), `sdd-feedback`
- Proyecto: monorepo .NET + React, 116 ramas en `git branch --all`, varias personas y sesiones en paralelo
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: no aplica
- Coste en reloj: 43 s por llamada en Windows; varios minutos en una VM con antivirus (sin respaldo)
- Coste en tokens: no medido

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El escaneo de ids lanza dos procesos git por rama, uno detrás de otro

- **Qué pasó**: `sdd id next --project-root .` tarda 43 s en Windows. Con `GIT_TRACE2_PERF`, una sola llamada lanza
  471 procesos git en serie: 232 `git show <rama>:<roadmap>`, 232 `git ls-tree -d --name-only <rama>:<changes>`, y
  `rev-parse`, `branch`, `worktree` y `tag`. El tiempo de CPU del proceso es 0,06 s: casi todo es arrancar procesos git.
  Borrar 68 ramas remotas ya fusionadas no cambió el tiempo (43 s antes y después). Una sesión en otra máquina cortó
  la reserva tres veces a los 100 s porque la creyó colgada, y la fila tardó en publicarse.
- **Fuente**: `time node <kit>/cli/bin/sdd.js id next --project-root .` en Git Bash → `real 0m43.517s`, `user 0m0.061s`;
  la misma orden con `GIT_TRACE2_PERF=<fichero>` y `grep "| start "` → 471 arranques (232 `show`, 232 `ls-tree`, 3
  `rev-parse`, 2 `branch`, 1 `worktree`, 1 `tag`); `git branch --all | wc -l` → 116; los tres cortes a 100 s, según
  el mensaje de la otra sesión (sin respaldo).
- **Dónde en el kit**: `cli/src/ids/scan.ts:109-145` (`branchContentIds`, `changeFolderNamesAt`, `branchIds`), con
  `BRANCH_ROADMAPS` y `BRANCH_CHANGE_FOLDERS` (`scan.ts:37-38`). Un proceso por fichero y por rama, en un `for` con
  `await`.
- **Por qué el kit no lo evitó**: el diseño escala con el número de ramas por número de rutas (2 roadmaps + 2 carpetas
  de changes) y no hay ni concurrencia ni lectura por lotes. Tampoco hay un mensaje de progreso: quien espera no sabe
  si está colgada.
- **Coste**: 43 s por reserva o propuesta en Windows; tres reintentos cortados en la VM (sin respaldo).
- **Propuesta**: leer todas las rutas de todas las ramas con un solo `git cat-file --batch`, alimentado por stdin con
  `<rama>:ROADMAP.md`, `<rama>:.docs/sdd/roadmap.md`, `<rama>:.docs/sdd/changes` y `<rama>:.docs/sdd/specs` (para
  los árboles, `--batch` devuelve el objeto tree; `missing` sustituye al error de `show`). Como mínimo,
  `Promise.all` con concurrencia limitada. Y una línea de progreso en stderr («escaneando 116 ramas…»).
- **Verificada**: sin verificar (la causa sí: medida con `GIT_TRACE2_PERF` en Git Bash).
- **Criterio de aceptación**: GIVEN un repositorio con 100 ramas que tienen `ROADMAP.md`, WHEN se ejecuta
  `sdd id next`, THEN lanza como mucho 10 procesos git y devuelve el mismo id que hoy.

## Lo que hice por iniciativa propia

- Borré las ramas remotas ya fusionadas en la rama de integración, pensando que bajaría el tiempo. No lo bajó: el coste
  está en los procesos por rama, no en el número de ramas fusionadas.

## Funcionó, no tocar

- La reserva con candado y la publicación de la fila (`roadmap publish`) evitan que dos sesiones tomen el mismo id.
