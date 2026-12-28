---
kit_version: 3.2.0
lane: feature
id: 20261216-062733-feature-1233-brocha-una-escritura
task: 1233
mode: full
date: 2026-12-16
---

# Ticket para el kit — feature 1233: la revisión final triplica la ejecución y el plan no la estima

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-roadmap, sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review,
  sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-worktrees, sdd-validate, sdd-archive, sdd-retro
- Proyecto: web con editor de documentos embebido, frontend JS y backend .NET, equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Codex `gpt-6.2-sol` (implementación de una task, revisiones de spec, revisión final,
  re-revisión, recorrido del guion)
- Coste en reloj: 16,51 h frente a 5 h estimadas (+230 %)
- Coste en tokens: 388.419.946 del hilo

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La estimación del plan no cuenta las tasks que abre la revisión final

- **Qué pasó**: el plan estimó 5 h de implementación para 4 tasks; la revisión final (10 hallazgos) y la re-revisión
  (3) abrieron las Tasks 5, 6 y 7, cada una con su sonda en el editor real y su gate. La desviación sale +230 %.
- **Fuente**: `plan.md` de la feature, «Estimación y esfuerzo» → «Estimación de implementación: 5 h»;
  `sdd session tokens` → «Esfuerzo real: 16,51 h»; `tasks.md` de la feature, filas 5–7 y líneas `Revisión final:` y
  `Re-revisión:`.
- **Dónde en el kit**: `skills/sdd-templates/templates/plan-template.md` §«Estimación y esfuerzo» (línea 174) y
  `skills/sdd-plan-writing/SKILL.md`, que no la piden en función de las vueltas de revisión.
- **Por qué el kit no lo evitó**: «Estimación de revisión» es una cifra fija (aquí 1 h) sin relación con las tasks que
  la revisión puede abrir; el log de estimación ya tiene cuántas tasks de fix abrió cada revisión final.
- **Coste**: ~11,5 h de desviación; la causa (3 tasks de la revisión) la respaldan `tasks.md` y el walkthrough §2.
- **Propuesta**: que `sdd-plan-writing` lea del estimation-log la mediana de tasks abiertas por la revisión final en
  features del mismo tipo y la sume a «Estimación de revisión».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un estimation-log donde las features `frontend` abren de mediana 2 tasks tras la
  revisión final, WHEN se escribe el plan de una nueva, THEN «Estimación de revisión» cita esa mediana y su tiempo.

### 2. El revisor de la re-revisión está fijado a `effort-high` + `sonnet` aunque el usuario pida otro

- **Qué pasó**: las instrucciones globales del usuario mandan las revisiones a Codex `gpt-6.2-sol`; `sdd-validate`
  fija la re-revisión en `sdd-kit:effort-high` + `sonnet`. Se resolvió con un `Ruling:`.
- **Fuente**: `skills/sdd-validate/SKILL.md:27` («one review of its diff by `sdd-kit:effort-high` + `sonnet`»);
  `tasks.md` de la feature, `Re-revisión: Sol (gpt-6.2-sol, Codex)`.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`».
- **Por qué el kit no lo evitó**: la línea `Política de modelos:` de la spec ya nombra los modelos por eje, pero la
  re-revisión no la lee.
- **Coste**: un ruling y una decisión fuera del kit; sin coste de reloj medido.
- **Propuesta**: la re-revisión usa el modelo que la `Política de modelos:` de la spec da a la revisión final, y solo
  sin ella `effort-high` + `sonnet`.
- **Verificada**: sí — contrastado con `skills/sdd-validate/SKILL.md:27`
- **Criterio de aceptación**: GIVEN una spec con `Política de modelos: revisión → <modelo X>`, WHEN un fix tras la
  revisión final pide re-revisión, THEN el despacho usa `<modelo X>`.

### 3. Los arreglos de la re-revisión salen siempre sin revisar

- **Qué pasó**: la única re-revisión encontró 2 importantes; su arreglo (Task 6) y el menor diferido (Task 7) quedaron
  `sin revisar` en ✋, porque el kit no abre otra.
- **Fuente**: `skills/sdd-implement/SKILL.md:69` («once that re-review is out, it doesn't open another»); walkthrough
  de la feature §3, línea ✋.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings», «Every commit of yours».
- **Por qué el kit no lo evitó**: la regla corta las rondas, pero deja sin segunda mirada justo el código que corrige
  hallazgos importantes.
- **Coste**: 2 commits de producto sin revisar al fusionar (respaldo: walkthrough §3).
- **Propuesta**: permitir una revisión acotada del diff de los arreglos de hallazgos importantes de la re-revisión, sin
  nuevos hallazgos fuera de ese diff.
- **Verificada**: sí — contrastado con `skills/sdd-implement/SKILL.md:69`
- **Criterio de aceptación**: GIVEN una re-revisión con un hallazgo importante, WHEN su arreglo se commitea, THEN se
  despacha una revisión de solo ese diff y el walkthrough no lleva `sin revisar` para ese sha.

## Lo que hice por iniciativa propia

- Un subagente recorrió el guion de validación en un navegador antes de dárselo al dev-lead; encontró dos fallos del
  guion (atajo de rehacer y descripción de una tabla). Funcionó.

## Funcionó, no tocar

- Tras cada compactación, `sdd task start` y `task done` exigieron la línea de ruling y el ledger dijo dónde seguir.
- `sdd merge --sync` y `sdd merge` sin pasos a mano.

## Menores

- `ledger rulings` mezcla rulings en castellano y catalán según la lengua de cada task; el kit no fija la lengua del
  ledger — no localizado.
