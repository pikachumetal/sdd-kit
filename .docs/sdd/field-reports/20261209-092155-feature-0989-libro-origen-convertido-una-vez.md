---
kit_version: 3.0.6
lane: feature
id: 20261209-092155-feature-0989-libro-origen-convertido-una-vez
task: 0989
mode: full
date: 2026-12-09
---

# Ticket para el kit — feature 0989: desviación +306 % sin separar esperas en segundo plano, `tasks.md` sin actualizar y cierre sin aplastar

## Contexto

- Carril y modo: feature full, perfil `delegate`
- Skills del kit usadas: sdd-propose, sdd-spec-review, sdd-spec-approval, sdd-plan-writing, sdd-implement,
  sdd-implement-native, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con API .NET y SPA React, editor de documentos embebido; equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Codex `gpt-6.2-sol` (implementación de una task y revisiones), fuera del recuento de tokens
- Coste en reloj: 32,49 h frente a ~8 h reales estimadas (+306 %)
- Coste en tokens: 96.565.436 (hilo)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El esfuerzo real cuenta como trabajo las esperas a comandos largos en segundo plano

- **Qué pasó**: `sdd session tokens` dio «Esfuerzo real: 32,49 h — reloj de la sesión 98,61 h …, sin 236 min de
  espera al dev-lead (22 esperas), sin 62,20 h sin actividad (1 hueco)». El reloj restante incluye la gate en otra
  máquina (cinco suites en serie), despliegues a preproducción esperados en segundo plano y tres rondas de revisión de
  un subagente externo, durante las que el hilo solo esperaba.
- **Fuente**: salida de `node sdd.js session tokens --path <worktree> --branch <rama> --artifact <carpeta>`; walkthrough
  del cambio, §2.
- **Dónde en el kit**: `cli` (`session tokens`) y `skills/sdd-archive/references/records.md`, «Real time».
- **Por qué el kit no lo evitó**: solo descuenta las esperas al dev-lead y los huecos sin actividad; una espera a un
  proceso en segundo plano o a un subagente externo cuenta como esfuerzo.
- **Coste**: la desviación de +306 % alimenta el estimation-log y activa el ticket obligatorio; qué parte es espera,
  sin respaldo (no medido).
- **Propuesta**: que `session tokens` separe en una línea propia el tiempo con un comando en segundo plano o un
  despacho externo esperado, y que la desviación se calcule con y sin él.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una sesión con 3 h esperando un comando en segundo plano sin otra actividad WHEN se
  corre `session tokens` THEN «Esfuerzo real» lo da aparte («sin 3 h de espera a procesos»).

### 2. `tasks.md` llega al cierre con las tasks pendientes y sin la línea `Revisión final:`

- **Qué pasó**: la tabla de `tasks.md` decía las Tasks 2 y 3 «pendiente», aunque estaban hechas, y la revisión final
  y las re-revisiones solo estaban en el ledger. `final-review-check.md` busca `Revisión final:` en `tasks.md`; el
  cierre tuvo que reescribirlo.
- **Fuente**: `git show 1b15606f9:<carpeta>/tasks.md` → `| 2 — … | pendiente | — |`; `.temp/sdd/plan/progress.md`.
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md` («Finish») y `skills/sdd-validate/SKILL.md` paso 3.
- **Por qué el kit no lo evitó**: en Native, el ledger es el registro vivo y nada obliga a volcar la fila de cada task
  ni la línea de la revisión en `tasks.md` antes del cierre.
- **Coste**: ~10 min en el cierre; sin otra consecuencia.
- **Propuesta**: que `sdd task done` actualice la fila de `tasks.md`, y que el cierre de la revisión final escriba su
  línea allí, no solo en el ledger.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un plan full Native con tres tasks WHEN `sdd task done` cierra la Task 2 THEN la
  fila 2 de `tasks.md` dice «hecha» con su commit.

### 3. Con la gate sobre la base integrada, el cierre nunca se puede aplastar

- **Qué pasó**: el proyecto pide pasar la gate de cierre tras mergear la base en la rama. Ese merge queda entre el
  último commit de task y el cierre, y `commit-milestones.md` prohíbe aplastar un tramo con merges: el cierre quedó en
  seis commits más el merge.
- **Fuente**: `git rev-list --merges <commit de la Task 3>..<commit de cierre>` → un merge;
  `skills/sdd-implement/references/commit-milestones.md`, «Nothing is squashed … if».
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` paso 1 y `skills/sdd-archive/SKILL.md` paso 5.
- **Por qué el kit no lo evitó**: el kit pone el merge de sincronía después del cierre, pero la gate del proyecto lo
  necesita antes, y ninguna regla resuelve el cruce.
- **Coste**: historia de la rama más larga que 2 + N; sin otro coste.
- **Propuesta**: que la gate sobre la base integrada corra en un worktree temporal con el merge, sin dejarlo en la
  rama, o que el paso 5 diga que ese merge es el límite inferior del tramo que se aplasta.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una gate que exige la base integrada WHEN se cierra la feature THEN la rama queda en
  apertura, una por task, cierre y el merge de sincronía.

## Lo que hice por iniciativa propia

- Contar las conversiones en los logs de preproducción tras la validación del dev-lead y dejarlo como evidencia: el
  THEN pedía «una conversión» y la guía no lo podía ver la persona. Funcionó.

## Funcionó, no tocar

- `sdd capability merge` y `capability check`: fusionaron un ADDED, un MODIFIED y cuatro reglas sin tocar nada a mano.
- `sdd merge --sync` decidió en un paso que la base solo traía un `.md` y no había que repetir la gate.
