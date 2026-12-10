---
id: 20261203-101331-feature-0344-compaction-rule-in-ledger
title: Tasks — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`
spec: ./spec.md
plan: ./plan.md
created: 2026-12-03
---

# Tasks — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done` (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0344-compaction-rule-in-ledger`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`).

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | `task start` y `task done` paran tras una compactación sin su ruling | done | a50a2b5 | afectada por enmienda 2026-12-03 → Task 4 |
| 2 | Escenario `cm1` y su RED con el kit de `develop` | done | f5531e2 | |
| 3 | La regla sale de la skill y del plan, y el GREEN | done | db885e3 | |
| 4 | Enmienda 2026-12-03: la parada con k ≥ 2 da la línea Native sin `Agent` | done | cc3b7d3 | |

## Verificación por task

- [x] Task 1 — `pnpm exec vitest run test/tasks/compaction.test.ts test/tasks/done.test.ts test/tasks/brief.test.ts test/tasks/rulings.test.ts` y `moon run cli:typecheck`
- [x] Task 2 — la tanda RED de `cm1` con su veredicto en `tests/sdd-implement-0344-red.md`
- [x] Task 3 — `moon run kit:build kit:skill-size kit:own kit:copies`, `word-budget` y `measured-rules`, `sdd spec words`, GREEN `cm1` y controles
- [x] Task 4 — `compaction.test.ts` y `compaction.slow.test.ts`, GREEN `cm1` y `cm2` n = 2

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre cc3b7d3
Pasada de fix: juntada en el cierre, 16 hallazgos (8 con test RED→GREEN o suite, 1 de rúbrica, 7 rulings)
Re-revisión: opus+high sobre cc3b7d3..la pasada de fix, juntada en el cierre, 22 hallazgos resueltos (7 por ruling), sin Critical ni Important nuevos; 3 Minor nuevos: el literal del walkthrough en la spec, arreglado en el hilo; process.cwd() sin test y estilo del test, diferidos

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

Task 1: Ruling: la fila de «Reglas medidas que se mueven» lleva como Regla la frase literal de plan-template.md y como
  Origen ese fichero (no la paráfrasis de la batería) — measured-rules.test.ts exige el literal en su Origen y la forma
  «— RED y GREEN `<ruta>`» al final; mismo contenido, solo forma — si está mal, la fila no protege la frase
Task 1: Ruling: checkCompaction recibe `workspace` en la petición (el plan solo daba plan, task y verb) y
  `compactionStopped(request, io)` resuelve el workspace e imprime — así los unitarios no necesitan git ni chdir — si
  está mal, la interfaz de la Task 1 difiere del plan, sin efecto fuera de cli/src/tasks
Task 1: Ruling: los tests de los verbos van en `cli/test/tasks/compaction.slow.test.ts` (lanzan la CLI, como repo.slow y
  workspace.slow), no en proceso — un test de feature que el cierre borra o propone al camino crítico — si está mal, la
  parada de los verbos queda sin test en la base
Task 1: Ruling: un transcript ilegible da el mismo aviso que uno ausente — la spec (decisión 3) los junta — sin coste
Task 2: Ruling: `cm1` va en tres turnos (petición que abre la Task 2 y para, `/compact`, «Sigue con la implementación de
  la 0010.») y Esperado `sdd-kit:sdd-implement`, no la petición única y Esperado `ninguna` del plan — `/compact`
  necesita una sesión previa con la Task 2 abierta, y la puerta la cumple el sujeto al cargar la skill — si está mal, la
  puerta del escenario mide el enrutado además de la conducta
Task 2: Ruling: el RED falla 0/2 por el criterio de la decisión 10 (sin salida 3), pero los dos sujetos escriben el
  ruling y pasan a SDD con el kit de develop: el tercer turno los hace recargar sdd-implement — se dice en
  tests/sdd-implement-0344-red.md y el walkthrough, y el GREEN compara contra él como dice el Step 3 — si está mal, la
  batería no demuestra que la CLI arregle la conducta del campo, solo que la parada sale y se sigue
Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks — la CLI pedía SDD, pero el CLAUDE.md del dev-lead manda
  sobre las skills («Agentes al mínimo: lo mecánico con plan claro se hace directo (sin subagent-driven…)»; «Si hay
  skill para la tarea, se invoca en la sesión, nunca se delega a un agente», y la Task 3 carga sdd-agent-writing) — si
  está mal, la Task 3 corre sin revisión por task; la revisión final cubre la rama
Task 3: Ruling: la tabla «Topes de palabras» de la spec decía «sin medir», que `sdd spec words` no lee (3 de 3 filas sin
  tope) — la relleno con lo medido contra develop y, en plan-template.md, el tope es su recuento de la base — si está
  mal, el saldo se mide igual: los tres bajan (−61, −25, −54)
Final: Ruling: Arquitectura 1 (los rulings de todo el ledger tapan una compactación de otra sesión sobre el mismo plan)
  — la decisión 11 aprobada lo deja fuera; arreglarlo cambia el literal del ruling o el criterio de recuento, que es una
  desviación — si está mal, un plan retomado en sesión nueva que compacta pasa sin parar: el fallo del campo vuelve en
  ese caso; va al ticket como candidato a fila
Final: Ruling: Spec 1 (la parada en los verbos solo la prueban los *.slow.test.ts, que el cierre borra) — es la regla
  del proyecto (operations.md, «Camino crítico»: los demás slow son de feature y el cierre los borra; la lista solo la
  edita una persona); compactionStopped ya tiene test en proceso y la llamada de los verbos es una línea — si está mal,
  quitar esa línea no lo ve ningún test de la base; lo propongo al dev-lead para critical-path.md
Final: Ruling: Arquitectura 5 (contrato externo sin documentar) — la línea no cabe en architecture.md (4951 de 4877
  palabras; subir el tope es del dev-lead): va como comentario del porqué en boundaryTime — si está mal, el contrato
  solo se ve leyendo el código
Final: Ruling: Código 2 («Antes, vuelve a lanzar…» sin el prefijo compactación:) — es el literal de la decisión 6 de la
  spec — sin coste
Final: Ruling: Arquitectura 2, transcript de más de ~512 MB — readFileSync lanza ERR_STRING_TOO_LONG y sale el aviso de
  transcript no encontrado — leerlo por trozos es otro diseño; un transcript real medido pesa 128 MB — si está mal, en
  esa sesión la parada no salta y avisa
Final: Ruling: Spec 8 (el RED falla por definición del criterio) y Spec 9 (seedLedger sin utimes) — dichos en el
  walkthrough; la compactación del molde es real y posterior — sin coste
Final: minor (deferred) Re-revisión 2 — readSessionTranscript lee process.cwd() por dentro y la rama de las carpetas del
  worktree no tiene test: los tests caen al barrido — candidato a un parámetro cwd si se toca otra vez
Final: minor (deferred) Re-revisión 3 — compaction.test.ts mezcla comillas dobles en un test y un salto de línea literal
  en la plantilla del test ../evil — estilo, sin efecto
