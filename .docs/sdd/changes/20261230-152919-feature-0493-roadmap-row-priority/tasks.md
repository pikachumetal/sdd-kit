---
id: 20261230-152919-feature-0493-roadmap-row-priority
title: Tasks — El roadmap lleva la prioridad de cada fila
spec: ./spec.md
plan: ./plan.md
created: 2026-12-30
---

# Tasks — feature 0493

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — La columna «Prioridad»: `check`, `sort` y conversión | hecha | `d8a624737` |
| 2 — Unir ramas con prioridades y ramas sin la columna | hecha | `2128c9147` |
| 3 — La plantilla y `sdd-roadmap`: qué nivel lleva una fila y qué se ofrece | hecha | `bf3dbb297` |
| 4 — La migración a la 4.0.0 y la guía | hecha | `dc8ac5193` |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), juntada en el cierre
Pasada de fix: juntada en el cierre, 10 hallazgos corregidos (moldes y herencia con RED→GREEN; el resto, suite 3628/3628 y headless 1200/1200)
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia; cuatro menores: dos corregidos en el hilo (documentación) y dos con Ruling

## Rulings

- Ruling: La fila 3 de «Reglas medidas que se mueven» de la spec resumía la regla en vez de citarla y el pre-commit la rechaza: ahora es la frase literal de la skill; no cambia ningún requisito — coste si está mal: solo la cita
- Task 1: Ruling: dos retoques en los tests RED: `result.errors` no existe y es `result.stderr`, y el caso de Next ordenado admite los avisos de ficheros compartidos (busca «Roadmap válido» y código 0) — coste si está mal: ninguno, la conducta medida es la misma
- Task 1: Ruling: el tope de sdd-templates estaba «sin medir» en la spec: medido con el texto propuesto da 18013 y el valor aprobado, 18090, no cambia — coste si está mal: un tope que subir
- Task 2: Ruling: los casos con git real van en roadmap-priority.slow.test.ts y no en registries.slow.test.ts, porque son de feature y el cierre los borra — coste si está mal: mover un fichero
- Task 1: Ruling: la línea de cierre se escribe a mano, porque el segundo «task done» falló por la forma del comando y HEAD ya iba por la Task 2; la suite rápida dio 3717 passed sobre d8a6247 — coste si está mal: ninguno, el gate de cierre lo repite
- Task 3: Ruling: compactación — sigo con Native — quedan 2 tasks
- Task 4: Ruling: compactación — sigo con Native — quedan 2 tasks
- Task 3: Ruling: PR1-N, PR1-C, AS-M y AS-MF de la rúbrica se corrigen tras medir: suspendían por «Reporta», por el título de la fila y por la novena celda, no por la prioridad — coste si está mal: una fila de la rúbrica más laxa
- Task 3: Ruling: wn3 queda en rojo conocido: falla 2/2 también con el kit anterior, porque su molde da la propuesta 0010 por empezada en el changelog — coste si está mal: un control que no protege
- Task 4: Ruling: sigue en Native tras la compactación, aunque la CLI propone SDD con la herramienta Agent: no queda ninguna task sin empezar, la 4 ya está escrita y medida — coste si está mal: ninguno, la revisión final la mira igual
- Ruling: los dos casos lentos que keyed.test.ts y columns.test.ts ya cubren (revisión, Código 5) se quedan hasta el cierre — el fichero es de feature y el cierre lo borra entero — coste si está mal: ninguno
- Ruling: un merge de git sin conflicto puede dejar Next desordenada — ya pasaba con Now, y roadmap check lo para en el pre-commit con la orden que lo arregla — coste si está mal: un sort a mano
- Ruling: cambiar — por Major cuenta como cambio de prioridad al unir — solo permite que la fila se mueva dentro de su nivel — coste si está mal: ninguno visible
- Ruling: publish y overlap no completan un roadmap de ocho columnas: fallan y nombran sort — la forma de ocho no salió en ninguna release — coste si está mal: una orden más
- Ruling: en un merge con las tres versiones de ocho columnas, un «⏳ Ana» ya no hace fallar sort — los dos lados ya fallaban check — coste si está mal: el rojo sale en check y no en sort
- Ruling: «la 0952 no, dame las otras» no tiene regla propia: seguir con las demás es lo que hace el agente — coste si está mal: un escenario por medir
- Ruling: el requisito «Sin familia a medias, qué sigue sigue el orden de Next» no cambia: su ejemplo sigue siendo cierto y solo el título queda impreciso — coste si está mal: un título
- Ruling: el test sobre el texto de la migración exige literales, aunque la ADR 0019 pide no atar tests a frases: la spec aprobada lo pide y el fichero ya tenía otro igual — coste si está mal: un test que tocar al reescribir la migración
- Ruling: los THEN sin medir (Spec Minor 5) pasan a la validación en campo y se listan en tests/sdd-roadmap-0493.md y tests/sdd-upgrade-0493.md — medirlos todos cuesta más que lo que descubre cada uno — coste si está mal: el que más duele es la migración tras el «sí», que escribe en ficheros del usuario
- Ruling: «Reorder or change» y «Something concrete» de sdd-roadmap no enlazan la regla del orden que choca con los niveles, que está en «Priority and tickets» — la regla sigue en la skill, y no hay segunda pasada de arreglos — coste si está mal: el agente coloca la fila arriba y roadmap sort la devuelve a su nivel sin avisar
- Ruling: el test de publish con ocho columnas mira el código y el commit, no el mensaje — es lento y de feature, y el cierre lo borra — coste si está mal: ninguno tras el cierre
