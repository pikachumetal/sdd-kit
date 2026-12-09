---
id: 20261209-111036-feature-0410-delegate-resolves-sync-conflicts
title: Tasks — En delegate, el agente resuelve el conflicto de código del sync del cierre
---

# Tasks — En delegate, el agente resuelve el conflicto de código del sync del cierre (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Moldes, escenarios y RED de `m5` y `m7` | done | 4a5a87a9c | RED: m5 y m7 rojos con el kit de develop; enmienda de m7 (guide.md → index.html) |
| 2 | Texto de `sdd-archive` y GREEN | done | 8414e4604 | GREEN 11/14 y dos rondas REFACTOR: m5 y m7 2/2; saldo +137 aceptado |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), juntada en el cierre
Pasada de fix: juntada en el cierre, 15 hallazgos (3 Important y 7 Minor arreglados, 4 Minor como ruling; Important del eje Código con enmienda aprobada) — molds 16/16, word-budget y measured-rules 111/111, gate verde
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, 15/15 resueltos; un Important nuevo del propio arreglo (enmienda fuera de Enmiendas y sin aplicar al delta), arreglado en el cierre (revisado en el hilo: spec.md, plan.md · 12 líneas)

## Rulings

- Effort: los tipos `sdd-kit:effort-low`, `-medium` y `-high` están entre los agentes de la sesión.

- Ruling: Destino de tres filas de «Reglas medidas que se mueven» reescrito a la forma «sustituida por … — RED y GREEN
  `<ruta>`» que exige measured-rules.test.ts, apuntando a green/ de la spec; tres «literal en» sin backticks tras la
  ruta — solo forma, el comportamiento no cambia — coste si es erróneo: el test de reglas medidas falla al cerrar.
- Task 1: Ruling: el molde reservas-dd del plan pasa de docs/v1/guide.md a docs/v1/index.html, con la enmienda de m7 — sdd
  merge no aplica mergiraf a *.md ni a .docs/ (registries.ts:155) y m7 pararía — coste si es erróneo: m7 mide un fichero
  que no es el del caso real de los proyectos
- Task 1: Ruling: los tests RED son filas de batería (battery.md) y moldes (subject.mjs), no tests unitarios: la copia RED
  es el propio RED commiteado en red/ — coste si es erróneo: ninguno, las filas no cambiaron tras el RED
- Task 1: Ruling: compactación — sigo con SDD — quedan 2 tasks
- Task 2: Ruling: sigo con Native, no con SDD como propuso sdd task done tras la compactación — el CLAUDE.md del dev-lead
  pide que una tarea con skill (sdd-agent-writing) se haga en la sesión y nunca se delegue a un agente — coste si es
  erróneo: sin revisión por task; la revisión final de sdd-validate cubre la rama
- Task 2: Ruling: compactación — sigo con Native — queda 1 task
- Task 2: Ruling: dos rondas REFACTOR tras el GREEN (m5 y m7), con el techo subido a 22 y a 26 sujetos por el dev-lead —
  el GREEN dio rojo en M5b, M7b, M7c y G5b — coste si es erróneo: ninguno en el texto; el saldo sube a +137
- Task 2: Ruling: «and when you stop» sale del puntero del paso 6 tras la ronda 2, sin medir — word-budget medía 8222 de
  8220 — coste si es erróneo: el puntero ya no anuncia las paradas; la receta las sigue diciendo
- Task 2: Ruling: el control de g5 con el kit de develop no corrió (cortado por COST_CAP, contó para el techo) — G5b pasó
  con la rama en refactor1 — coste si es erróneo: un rojo de g5 sin atribuir
- Final: Ruling: la restricción «saldo ≤ 0» del plan pasa a «+137, aceptado por el dev-lead» antes de la revisión final —
  la decisión 11 de la spec la cambió — coste si es erróneo: ninguno
- Final: Ruling: Código Minor 2 (unattended sin fila de batería) — la decisión 14 de la spec deja sin medir unattended, el
  hallazgo no arreglable y el rojo tras resolver — coste si es erróneo: un aparcamiento mal hecho se ve en el primer
  cierre unattended con conflicto
- Final: Ruling: Código Minor 4 (la variante «— los dos lados lo borran» solo en la receta) — M7c dio 2/2 en refactor2 con
  ese texto; el paso 6 manda a la receta para lo que se resuelve — coste si es erróneo: una línea del DD mal escrita
- Final: Ruling: Código Minor 5 (el ítem 4 del mensaje final ya no nombra la línea del conflicto) — M1c, M3b y M5d la
  exigen y salieron en verde sin ella — coste si es erróneo: la línea falta en el mensaje final
- Final: Ruling: Código Minor 7 (líneas largas) — arreglada la nueva de 250 caracteres con treeAndDevelop; las otras 40 de
  más de 200 son el estilo previo del fichero — coste si es erróneo: ninguno
