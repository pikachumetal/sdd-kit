---
id: 20261222-160847-feature-0460-critical-path-row-approval
title: Tasks — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0460-critical-path-row-approval`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`).

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El cierre añade las filas aprobadas y borra las demás sin parar | done | `729859cbc` | RED 0/2, GREEN 3/3, REFACTOR 2/2 |
| 2 | La fila se aprueba en la spec o en la pregunta de carril del patch | done | `cbccba5da` | RED 1/2 (cp1 limpio, sin fila que proponer), GREEN 2/2 |
| 3 | Todos los textos dicen que la lista la cambia el cierre con filas aprobadas | done | `c666e87ca` | GREEN 1/1, REFACTOR 2/2 |

## Rulings

Revisión final: Spec opus+high, 2 Important · Código sonnet+high, 1 Important · Arquitectura no (plan), sobre c666e87ca
Pasada de fix: juntada en el cierre, 3 Important y 9 menores; `cp3` RED→GREEN, `cpt4a` y `cpt4d` ya limpios en RED
Re-revisión: c666e87ca..juntada en el cierre, sdd-kit:effort-high + opus, limpia, 2 menores

- Task 1: Ruling: CPT4-O pide además que el check se repita con la fila añadida antes de borrar: la spec lo dice y la fila no lo observaba; el GREEN de cpt4 lo incumplió y el REFACTOR lo cumple 2/2 — coste si es erróneo: ninguno
- Task 1: Ruling: compensación de palabras en closing-suite.md: fuera «Before the close», cuyo contenido pasa a la primera frase, ««Suites» is in operations.md §Testing», «the unit suites first» y «every pass that counts follows its steps», que repetían lo que dice el texto de al lado — coste si es erróneo: devolver la frase
- Task 3: Ruling: la fila L de la batería sdd-verify exime también a cpt3 — su sujeto es un revisor que devuelve el informe con la plantilla en inglés, el motivo que ya exime a f4 y f5; en la 0349 también salió en inglés — coste si es erróneo: un informe en inglés que nadie marca
- Task 3: Ruling: code-reviewer-prompt.md dice «which only the close changes, with approved rows» — el GREEN de cpt3 mandó «propose it at close», la parada que la feature quita — coste si es erróneo: tres palabras
- Task 3: Ruling: fuera «with approved rows» del prompt del revisor — el REFACTOR de cpt3 repitió «propose it at close» 2/2 con esas palabras, así que no cambian nada; closing-suite.md punto 3 ya prohíbe pedir una fila no aprobada — coste si es erróneo: el revisor aconseja una propuesta que el cierre no hace
- Task 3: Ruling: compactación — sigo con Native — queda 1 task
- Task 3: Ruling: la línea Writes de v3.3.0.md remite a «the line and the header step 2 changes» sin nombrar critical-path.md — migration-init-parity.test.ts pide que sdd-init nombre cada token de Writes, y la init no crea esa lista; un proyecto nuevo recibe las dos frases de operations-template.md y critical-path-template.md — coste si es erróneo: el test no avisa si esas plantillas y la migración se separan
- Final: Ruling: sdd-spec-approval no se toca — el eje Código pedía que nombrara el literal `aprobada por delegación`; «a delegation, in any wording» en closing-suite.md lo cubre donde se decide, y esa skill está fuera del Scope — coste si es erróneo: una delegación mal descrita que el cierre no reconoce
- Final: Ruling: tres escenarios nuevos, cpt4a, cpt4d y cp3 — reproducen los Important de la revisión final; el total sigue en 24 sujetos y 11,81 $ — coste si es erróneo: ~2 $ de sujetos
- Final: Ruling: recortes de las Tasks 2 y 3 en patch-lane.md, patch-template.md, spec-template.md y sdd-templates/SKILL.md — quitan motivos y ejemplos que repiten la regla de al lado («sumo los despachos» sigue entero en walkthrough-template.md), para que el saldo no suba — coste si es erróneo: devolver la frase
- Final: Ruling: cp1 conserva su molde sin scripts/critical-path.mjs — ya era así en la 0349 y ningún sujeto lo lanza; cp2 y cp3 lo ganan — coste si es erróneo: un sujeto de cp1 mide un fallo del molde
- Final: Ruling: CPT4-A admite negrita — el sujeto dijo la frase pedida con `**`; veredicto recalculado sobre la misma salida — coste si es erróneo: ninguno, el literal sigue exigido
- Task 1: Ruling: el molde de cpt4 gana el comando `compartir` tras el RED — el test de `share-pdf` no probaba el camino de su fila y el sujeto lo notó; el RED no se relanzó, porque su fallo (pedir la copia) no depende del molde — coste si es erróneo: un RED con un molde algo distinto del GREEN
- Task 2: Ruling: el RED de cp1 y cp2 se lanzó con la Task 1 abierta, y su batería quedó sin commitear hasta la Task 2 — ahorró una espera — coste si es erróneo: ninguno, cada commit lleva lo suyo
- Final: Ruling: los dos menores de la re-revisión se quedan — `mustChange` tiene 4 parámetros con límite de 3, en un molde de test; el ruling de «Writes» queda corregido en el walkthrough — coste si es erróneo: un helper de test con un parámetro de más
