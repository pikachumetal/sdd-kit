---
id: 20261217-102259-feature-0441-closing-tools-split
title: Research — en qué órdenes se van el guion, los documentos y la gate en document-manager
spec: ./spec.md
status: done
created: 2026-12-17
timeboxed: 2h
---

# Research — en qué órdenes se van el guion, los documentos y la gate en document-manager

## 1. Pregunta a resolver

¿En qué órdenes y ficheros se van los minutos de herramientas del guion, los documentos y la gate de una feature de document-manager, y cuáles se repiten o sobran?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — tabla de órdenes por paso con n, veces, mediana y p90; 3.2.x y 3.2.1 aparte; ≥ 90 % del paso; cuadre a ±1 min | cumple | 9 features en 3.2.x y 3 en 3.2.1 (no 5: §3, Muestra). El cuadre sale sin diferencias en las 9 | `node orders.mjs` → `out/orders.md` («Órdenes por paso», «Por grupo», «Cuadre») |
| O2 — órdenes repetidas con n y minutos | cumple | Casi no hay: la que más repite gasta 2,6 min en total en toda la muestra (§3.4) | `out/orders.md` («Repetidas») |
| O3 — gate de la 3.2.1: duración, espera del hilo y paso | cumple | 6 pasadas en 3 features. Cada una dura hasta 22,5 min (la primera de la 1133 no tiene aviso de fin), y el hilo la espera de 0 a 6,9 min, salvo la que va tras integrar la base (20,4) | `out/orders.md` («Gate de la 3.2.1») |
| O4 — candidatos con ahorro, n y riesgo, o la constatación medida de que ninguno lo admite | cumple como constatación | Ninguna orden ahorra más de 0 min de mediana por feature si se quita o se junta. Los dos candidatos con minutos son de 1 o 2 features (§4) | §3.5 y §4 |

## 3. Medidas

**Muestra**: las features de document-manager que cargan `sdd-validate` de la caché 3.2.0 o 3.2.1, con merge en `dev` antes del arranque del spike (2026-12-17 10:22Z) y transcript en su worktree:
- 3.2.x, n = 9: 0749, 1133†, 1139, 1208, 1210, 1219, 1224, 1226 y 1248.
- 3.2.1 (validación y cierre con la 0438), n = 3: 1133†, 1139 y 1248.

Faltan las que contaba la spec: 1145, 1230, 1251 y 1254 no estaban fusionadas al arrancar, y la 1229 tiene su transcript en el checkout de `dev`, no en su worktree (el mismo límite que la 0440). Las cifras de la 3.2.1 son un indicio, no una mediana.

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442). Sus órdenes se miden bien; su total por paso puede llevar ese hueco.

**Términos**: los minutos son de herramientas, del paso en que caen, y se reparten a partes iguales cuando corren varias órdenes a la vez. Los proyectos de moon salen como `p1`, `p2`…, y en la integración de la base, como `a1`, `a2`…

### 3.1 Totales por paso

Minutos de herramientas por feature (`out/orders.md`, «Totales por paso»):

| Paso | 3.2.x: n · mediana · p90 | 3.2.1: n · mediana |
| --- | --- | --- |
| guion | 7 · 26,1 · 52 | 2 · 29,1 |
| documentos | 9 · 12,6 · 37,3 | 3 · 36,2 |
| gate | 9 · 1 · 35 | 3 · 1 |

Esta muestra no es la de la 0440: tiene features más recientes y la 3.2.1. Además, la 0440 daba el tiempo activo de la gate (modelo y herramientas, 14,8 min con n = 8), y aquí solo cuentan las herramientas.

### 3.2 Por grupo de órdenes (3.2.x)

Mediana por feature entre las que tienen el grupo, con su n (`out/orders.md`, «Por grupo de órdenes» y «Por feature y grupo»):

| Grupo | guion | documentos | gate |
| --- | --- | --- | --- |
| gate de cierre | 14,5 (n 3) | 8 (n 3) | 0 (n 9) |
| suites y tests | 2,7 (n 7; p90 24,9) | 4,3 (n 8) | 9,7 (n 3) |
| lint | 0,1 (n 1) | 0,4 (n 6; p90 6,4) | 0,7 (n 2) |
| espera: bucle de sondeo | 23,7 (n 2) | 10,4 (n 2) | 75,7 (n 1) |
| lectura y edición | 1 (n 7) | 0,3 (n 9) | 0,3 (n 7) |
| git y sdd | 0,5 (n 7) | 1,2 (n 9) | 0,6 (n 7) |

- **Gate**: la gate en sí apenas le cuesta tiempo al hilo dentro de su paso (0 min de mediana y 7,4 de p90). Lo que la 0440 contaba como «gate» es sobre todo el trabajo que viene después de lanzarla. `steps.mjs` pone en «gate N» todo lo que sigue a la marca hasta la siguiente. En la 1133 son 75,7 min de un banco de medidas en bucle y 12,2 de suites; en la 1208 y la 1226, 9,7 y 8 min de suites que corren después de la gate.
- **Guion**: las suites del guion son sobre todo Playwright recorriendo el guion (`pnpm playwright`, 7,8 min con n = 6). La gate vuelve a correr dentro del guion en la 1208 (16 min) y la 1224 (14,5), validadas con la 3.2.0. En la 3.2.1 solo pasa en la 1139, que espera 3 min la gate en segundo plano. El p90 de 24,9 lo ponen la 1224 (34,9), la 1219 (18,3) y la 1208 (12,8), las tres de la 3.2.0.
- **Documentos**: las suites y la gate de este paso son la re-verificación tras integrar la base (`sdd merge --sync`, §3.3). El lint de Markdown se repite en la 1139 (7,7 min) y la 1248 (5 min).

### 3.3 Integración de la base

`out/orders.md`, «Integración de la base». La regla del kit ya pide que tras `sdd merge --sync` se repitan solo las tareas que tocan la rama y la base a la vez (`closing-suite`, «El cierre integra la base tras su commit y repite solo lo que afecta lo que trae la base»).

| Feature | Proyectos en los dos | Re-verificación (min) |
| --- | --- | --- |
| 0749 | ninguno | 6,7 |
| 1133 | raíz, a1, a2 | 0 (más 15,2 en un bucle de sondeo esperándola) |
| 1139 | raíz, a2 | 25,1 |
| 1208 | a1, a2, raíz | 8,1 |
| 1210 | a1, a2 | 4,7 |
| 1219 | raíz, a1, a2 | 5,4 |
| 1224 | a1, a2 | 3,8 |
| 1226 | a1, a2 | 10,9 |
| 1248 | a3, raíz, a2 | 20,5 |

- En 8 de 9, la base y la rama tocan algún proyecto en común, así que la regla pide volver a verificar.
- Solo la 0749 re-verificó sin proyecto en común: 6,7 min que la regla no pedía. Es un solo caso de «la regla existía y no se aplicó».
- A nivel de proyecto no hay ahorro que medir. Para afinar a nivel de test habría que saber qué tests tocan los ficheros de la base, y eso no se midió.

### 3.4 Repetidas

Se repite muy poco con el mismo texto (`out/orders.md`, «Repetidas»). Lo que más se repite es un bucle de sondeo en el guion de la 1133 (2,6 min en total) y `pnpm playwright` en dos features (0,7 min de mediana). En los documentos y en la gate, nada de lo repetido gasta minutos. Las repeticiones con otro texto (el lint de Markdown, `root:test` tres veces en la 1248) salen en §3.2 por grupo, no aquí.

### 3.5 La gate con la 0438 (3.2.1)

`out/orders.md`, «Gate de la 3.2.1»:

| Feature | Pasada | Plano | Duración | Espera del hilo |
| --- | --- | --- | --- | --- |
| 1133 | 1 | segundo, sin aviso | 0 | 0 |
| 1133 | 2 | segundo | 11,7 | 2,4 |
| 1139 | 1 | primero (en la task 1) | 5,7 | 5,7 |
| 1139 | 2 | segundo | 22,5 | 6,9 |
| 1248 | 1 | segundo | 14,7 | 4,3 |
| 1248 | 2 | segundo, tras integrar la base | 20,5 | 20,4 |

- Con la 0438, la gate corre en segundo plano y el hilo solo la espera de 2,4 a 6,9 min de los 11,7 a 22,5 que dura: el resto se solapa con la revisión final y la re-revisión.
- La excepción es la segunda pasada de la 1248, tras integrar la base. Ahí el hilo no tiene nada que hacer mientras corre, y la espera entera.

## 4. Recomendación

Candidatos: ahorro de mediana por feature en la 3.2.x (n = 9), con la cuenta.

| Candidato | Ahorro | n | Riesgo |
| --- | --- | --- | --- |
| Re-verificar tras `--sync` solo con proyectos en común, como ya dice la regla | 0 de mediana; 6,7 en la 0749 (media 6,7 / 9 = 0,7) | 1 de 9 | ninguno nuevo: es la regla vigente |
| Un solo lint de Markdown al final de los documentos | 0 de mediana; 7,7 × 3/4 = 5,8 en la 1139 y 5 × 11/12 = 4,6 en la 1248 (4 y 12 pasadas; en la 1248 algunas son ediciones que acaban en el lint) | 2 de 9 | bajo: el pre-commit corre el lint igualmente. En la 1248, parte del tiempo fue depurar la cadena de herramientas |
| Esperar con el aviso de fin y no con un bucle de sondeo | 0: los minutos son los de lo que se espera (banco de medidas, gate), no los del bucle | 3 de 9 | — |
| No relanzar la gate dentro del guion | 0 en la 3.2.1 (la 1139 solo espera 3 min la de segundo plano); 16 y 14,5 en la 1208 y la 1224 (3.2.0) | 3 de 9, 1 de la 3.2.1 | lo trae ya la 0438 (gate una vez, en segundo plano) |

- **Elegida**: no quitar ni juntar ninguna orden del cierre. **Por qué**:
  - Ningún candidato ahorra más de 0 min de mediana por feature (tabla de arriba).
  - Con la 0438, la gate le cuesta al hilo de 2,4 a 6,9 min por pasada (§3.5).
  - El grueso del guion y de los documentos es verificación que la regla pide: Playwright recorriendo el guion (§3.2) y la re-verificación con proyectos en común (8 de 9, §3.3).
  - Lo que la 0440 vio como «gate» es trabajo posterior que cae en esa etiqueta (§3.2).
- **Descartadas**:
  - Afinar la re-verificación tras `--sync` a nivel de test: no se midió cuántos tests de la base tocan la rama, y el ahorro máximo sería la re-verificación entera (6,7 min de mediana).
  - Abrir filas para el lint repetido o la re-verificación de la 0749: un caso o dos de ~5 min, que se quedan en esta research como evidencia.

## 5. Lo que sale

- **R1 — spike: volver a medir el cierre con la 3.2.1 cuando haya 8 features fusionadas.** Comprueba con n ≥ 8 lo que aquí es un indicio con n = 3: que la 0438 quita la gate del guion y deja su espera en 2–7 min por pasada. Relanza `orders.mjs` sin cambiar el código, solo el corte de la muestra. Carril spike, ~0,5 h: un relanzamiento y la tabla. De las que faltan, la 1230 y la 1254 están cerradas a falta de fusionar, y la 1145 y la 1251 están validadas sin cerrar.
- Corrección para quien lea la 0440: su 14,8 min de «gate» en la 3.2.x es sobre todo trabajo posterior a lanzar la gate (§3.2), no la gate.
- Nada más: lo demás es `mantener`.
