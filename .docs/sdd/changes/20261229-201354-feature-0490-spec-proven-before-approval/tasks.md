---
id: 20261229-201354-feature-0490-spec-proven-before-approval
title: Tasks — Una spec no llega a la aprobación con algo nuevo sin ejecutar
spec: ./spec.md
plan: ./plan.md
created: 2026-12-29
---

# Tasks — Una spec no llega a la aprobación con algo nuevo sin ejecutar (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0490-spec-proven-before-approval`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd spec proven` | done | `f6f7ee902` | |
| 2 | El texto que lo pide | done | `d5cda3d01` | La ayuda del objetivo cambió en el REFACTOR de la 3 |
| 3 | Los sujetos | done | `258708202` | Enmienda del 2026-12-29 y cuatro rondas de REFACTOR |
| 4 | Enmienda 2026-12-29 y 30: la pasada de la revisión final | done | `771a90c0a` | Tres textos para `pv2`; el tercero pasa 4 de 4 |
| 5 | Lo que dejó abierto la re-revisión | done | `62e206349` | Cuenta todo `sin medir`; tests de cobertura, al fichero rápido |

## Verificación por task

- [x] Task 1 — los comandos de su campo «Verificación» del plan
- [x] Task 2 — los comandos de su campo «Verificación» del plan
- [x] Task 3 — los comandos de su campo «Verificación» del plan y las tandas de sujetos
- [x] Task 4 — `test/spec` 200/200, `kit:test-headless` 1016/1016, `pv2` 4 de 4, `pv1` y `co8` 1 de 1
- [x] Task 5 — `test/spec` 220/220, smoke de las nueve specs igual

## Revisión final

- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre `258708202`
- Pasada de fix: `771a90c0a`, 22 hallazgos RED→GREEN
- Re-revisión: `258708202..771a90c0a`, sdd-kit:effort-high + opus, quedaba abierto un Important (Spec 5 y Arquitectura 1) y siete Minor
- Turno de `sdd-validate`: `62e206349`, sdd-kit:effort-high + sonnet, sin Critical ni Important y cuatro Minor, con su ruling

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- Task 1: Ruling: spec words y spec proven comparten baseVerb en verbs.ts — el cuerpo sería copia literal — si sobra, se separan en dos verbos
- Task 3: Ruling: la enmienda la pagan 12 palabras de la fila de capability index — el saldo no puede subir y esa frase solo informa — si alguien la echa de menos, se repone
- Task 3: Ruling: compactación — sigo con Native — queda 1 task
- Final: Ruling: la fila de un título de ADDED más largo ya no cubre el corto que contiene — quien aprueba espera una fila por ADDED, como O1 y O10 — si molesta, se vuelve a «contiene»
- Final: Ruling: elements.ts conserva su lectura de fences, aparte de size.ts y rulings.ts — cada una devuelve otra cosa y unirlas toca dos verbos ajenos a la 0490 — una regla de fences nueva se cambia en tres sitios
- Final: Ruling: un fence sin cerrar deja en blanco el resto de la spec — es lo que hace Markdown y se ve al abrirla — la orden diría «nada que ejecutar»
- Final: Ruling: una spec con dos secciones «Lo nuevo, ejecutado» se lee solo por la primera — la plantilla solo trae una — la segunda no se comprueba
- Final: Ruling: un git grep por literal, en serie — la spec más larga tarda 7 s sola — una spec con cientos de órdenes tardaría minutos
- Final: Ruling: la frase de las enmiendas y control-profiles van sin sujetos — lo fija «Dónde se prueba» de la spec aprobada — si no se sigue, sale en el campo
- Final: Ruling: `foo\sbar` se toma por una ruta de Windows — no se distingue de `src\sala.js` sin mirar el disco — una expresión así, sin anclas ni cuantificadores, no pide su fila
- Final: Ruling: en una celda con dos «sin medir» basta que uno diga qué falta — la fila ya cuenta como sin medir y la lee quien aprueba — un motivo puede faltar
- Final: Ruling: spec words dice «sin historia común…» donde antes dejaba el aviso vacío — es la función compartida con spec proven — cambia un texto de error que no está en «Avisos»
- Final: Ruling: un bloque abierto con cuatro backticks y cerrado con cinco deja en blanco el resto de la spec — la plantilla y las specs cierran con los mismos — la orden diría «nada que ejecutar»
- Final: Ruling: «sin medir» en una cuarta columna o con doble espacio no se cuenta — la tabla tiene tres columnas — esa fila saldría como probada
- Final: Ruling: una ruta con carpeta de una letra b, d, s o w (`src\d\a.txt`) pide fila como si fuera expresión — falla pidiendo de más — una fila sobrante
- Final: Ruling: comillas invertidas en `sdd task start` del GIVEN de «Una enmienda ejecuta lo nuevo antes de parar» — docs-claims.test.ts leía «start»» como verbo — solo formato
- Final: Ruling: el comentario de UNMEASURED dice «no cuenta» y ya solo vale para validar la celda — es un comentario — confunde al siguiente que lo lea
