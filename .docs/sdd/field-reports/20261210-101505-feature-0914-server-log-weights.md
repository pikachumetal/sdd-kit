---
kit_version: 3.0.6
lane: feature
id: 20261210-101505-feature-0914-server-log-weights
task: 0914
mode: full
date: 2026-12-10
---

# Ticket para el kit — feature 0914: el cierre no puede juntarse cuando la gate exige integrar la base antes

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate,
  sdd-verify, sdd-archive, sdd-retro, sdd-templates, sdd-agent-writing, sdd-feedback
- Proyecto: backend .NET y frontend web, monorepo con worktrees por rama, varias personas y varias sesiones en paralelo
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (ejes Spec y Arquitectura, re-revisión), claude-sonnet-5-5 (eje Código,
  revisión de spec)
- Coste en reloj: 3,43 h frente a 9 h estimadas
- Coste en tokens: hilo 150.434.871; subagentes 12.717.010 en 7 despachos; 53,05 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El hito de cierre nunca se junta si la gate de cierre pide integrar la base antes

- **Qué pasó**: la regla del proyecto manda mergear la rama de integración en la rama antes de la gate de cierre, y la
  gate corre tras la última task. Ese merge queda dentro del rango del hito de cierre (desde el commit de la última
  task), así que la guarda «the range contains a merge» salta siempre y el cierre se queda en 7 commits sueltos (merge,
  borrado de tests de feature, mover la carga, deuda, pasada de fix, menores, documentación) en vez de uno.
- **Fuente**: `git rev-list --merges <commit de la Task 4>..<commit de cierre>` → no vacío (el primero, el merge de la
  base previo a la gate); `skills/sdd-implement/references/commit-milestones.md`, «Guards»; walkthrough de la feature,
  §3, «Decisiones tomadas sin el dev-lead»
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 5 y `skills/sdd-implement/references/commit-milestones.md`
  («Closing» y «Guards»)
- **Por qué el kit no lo evitó**: el kit supone que la única integración de la base es el sync merge del paso 6, después
  del commit de cierre; no contempla una gate que exige la base integrada antes de correr
- **Coste**: bajo en tiempo (una comprobación y un ruling); la historia de la rama queda con 7 commits de cierre en vez
  de uno, contra la forma 2 + N que el kit promete
- **Propuesta**: si la guarda encuentra merges, juntar solo los commits posteriores al último merge del rango
  (`git reset --soft <último merge>`), o decir en `commit-milestones.md` que con una gate que integra la base antes de
  correr el hito de cierre arranca en ese merge
- **Verificada**: sí — contrastado con `git rev-list --merges` sobre el rango real
- **Criterio de aceptación**: GIVEN una rama con la última task en `T`, un merge de la base en `M` posterior y commits
  de fix y documentación tras `M` WHEN el cierre junta su hito THEN la rama queda con `T`, `M` y un único commit de
  cierre, sin meter los cambios de la base en él

## Lo que hice por iniciativa propia

- Con conflictos de código en `sdd merge --sync`, en vez de solo citarlos, di la resolución propuesta de cada uno y la
  pregunté cerrada; el dev-lead la aprobó con un número y el cierre siguió. Candidata a regla: el alto por conflicto lleva
  la resolución propuesta por fichero.

## Funcionó, no tocar

- El contraste del rojo en un worktree de la base («A red suite»): separó en minutos un rojo heredado (dos ramas ya
  integradas que se cruzaban) de uno de la rama, y la pregunta de fusionar igualmente fue al dev-lead.
- `sdd session tokens` dio tiempo, esperas y coste listos para pegar.

## Menores

- `sdd task done` salió una vez con 127 desde pwsh durante las tasks y se rodeó con `node -e`; al cierre no se
  reproduce con un comando simple, y la línea de error se perdió con el workspace — no localizado
