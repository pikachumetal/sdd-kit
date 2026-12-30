---
id: 20261230-184007-feature-0494-in-progress-row-guard
title: Tasks — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada
spec: ./spec.md
plan: ./plan.md
created: 2026-12-30
---

# Tasks — feature 0494

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Arrancar publica siempre la fila y quien la arrancó la retoma | hecha | `a3aae9b5b` |
| 2 — Aviso de una fila en curso sin commits | hecha | `9c524df5e` |
| 3 — El agente retoma la fila, y los documentos lo cuentan | hecha | `c6cb357f0` |

Revisión final: Spec opus+high, con arreglos, 5 sin verificar · Código sonnet+high, no lista · Arquitectura opus+high, con arreglos, sobre c6cb357f0

Pasada de fix: juntada en el cierre, 8 hallazgos arreglados y 5 que se quedan con su motivo

Re-revisión: c6cb357f0..commit de cierre, sdd-kit:effort-high + opus, todo resuelto y 3 menores

## Rulings

- Task 1: Ruling: claim-resume.slow.test.ts se reparte en cuatro ficheros y el molde va en two-clones.ts — Vitest reparte por fichero y uno solo pasaba de 230 s; las aserciones no cambian — coste si está mal: cuatro ficheros que borrar al cerrar
- Task 1: Ruling: el RED de id6 falla en ID6-C 0/2 y pasa ID6-P 2/2: los sujetos ven su nombre en el error y siguen por su cuenta — la skill no necesita cambio y el fallo es de la CLI — coste si está mal: lo dice el GREEN
- Task 3: Ruling: las skills no se editan: el GREEN de id6 sale 2/2 con ellas sin tocar, y el de id5, 2/2 — era la condición de la spec para no tocarlas — coste si está mal: un sujeto que no retome, con n = 2
- Final: Ruling: un conflicto con el remoto para antes de publicar el 🔄 (Código 2) — lo fija el Approach de la spec aprobada, «como hoy» — coste si está mal: con develop local en conflicto, la fila no se publica hasta resolverlo, y el error lo dice
- Final: Ruling: un arranque antiguo sin Rama: que no se puede publicar sigue parando (Spec 4, Código) — la spec manda parar si el commit no lleva Rama:, y el aviso del changelog se acota a las filas ya publicadas — coste si está mal: quien actualice con una fila así a medias tiene que decir que es suya
- Final: Ruling: claim.ts se queda en un fichero de unas 480 líneas (Arquitectura 4) — partirlo no cambia lo que hace y mueve 200 líneas justo antes del merge — coste si está mal: cuesta más leerlo hasta que se parta
- Final: Ruling: plumb no se junta con runGit (Código) — hash-object y mktree piden entrada y el texto sin recortar — sin coste
- Final: Ruling: un push que falla por red o credenciales se trata como integración protegida (Arquitectura) — ya era así — coste si está mal: la fila queda «sin publicar» y el motivo no se dice
- Final: Ruling: al renumerar dos filas propias a la vez, la segunda queda apuntada a la rama de la primera (re-revisión, menor 1) — solo con dos filas sin publicar y --id a mano; antes también paraba — coste si está mal: retomar la segunda para y hay que decir que es tuya
- Final: Ruling: dos ramas de la misma persona que solo difieren en el id cuentan como la misma (re-revisión, menor 2) — solo pasa con --id a mano — coste si está mal: retomas tu propia fila desde otra rama tuya
- Final: Ruling: newClaim devuelve tracker dos veces (re-revisión, menor 3) — sin efecto en lo que hace — sin coste
