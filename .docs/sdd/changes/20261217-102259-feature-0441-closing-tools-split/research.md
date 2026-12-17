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
| O1 — tabla de órdenes por paso con n, veces, mediana y p90; 3.2.x y 3.2.1 aparte; ≥ 90 % del paso; cuadre a ±1 min | cumple | 10 features en 3.2.x y 3 en 3.2.1 (no 5: §3, Muestra). El cuadre sale sin diferencias en las 10 | `node orders.mjs` → `out/orders.md` («Órdenes por paso», «Por grupo», «Cuadre») |
| O2 — órdenes repetidas con n y minutos | cumple | Casi no hay: la que más repite gasta 2,6 min en total en toda la muestra (§3.4) | `out/orders.md` («Repetidas») |
| O3 — gate de la 3.2.1: duración, espera del hilo y paso | cumple | 6 pasadas en 3 features. Las que avisan de su fin duran de 5,7 a 22,5 min, y el hilo las espera de 2,4 a 6,9 min, salvo la que va tras integrar la base (20,4). La primera de la 1133 no avisa: cuenta hasta el final de la línea | `out/orders.md` («Gate de la 3.2.1») |
| O4 — candidatos con ahorro, n y riesgo, o la constatación medida de que ninguno lo admite | cumple | Dos candidatos con minutos: el lint repetido (5,2 min en 2 features) y la gate dentro del guion (14,5 en 3, que la 0438 ya quita). Ninguno abre fila (§4) | §3.5 y §4 |

## 3. Medidas

**Muestra**: las features de document-manager que cargan `sdd-validate` de la caché 3.2.0 o 3.2.1, con merge en `dev` antes del arranque del spike (2026-12-17 10:22Z) y transcript en su worktree:
- 3.2.x, n = 10: 0749, 1133†, 1139, 1208, 1210, 1219, 1224, 1226, 1229 y 1248. Incluye las de la 3.2.1.
- 3.2.1 (validación y cierre con la 0438), n = 3: 1133†, 1139 y 1248.

Faltan las que contaba la spec: 1145, 1230, 1251 y 1254, que no tenían merge en `dev` al arrancar. La 1229 tiene su transcript en la carpeta del checkout de `dev`, no en la de su worktree: `orders.mjs` lo busca también allí por la rama. Las cifras de la 3.2.1 son un indicio, no una mediana.

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442). En los totales por paso va aparte: su cifra sale en la fila, fuera de n, mediana y p90. Sus órdenes sí cuentan en las tablas por orden.

**Términos**: los minutos son de herramientas, del paso en que caen, y se reparten a partes iguales cuando corren varias órdenes a la vez. Los proyectos de moon salen como `p1`, `p2`…, y en la integración de la base, como `a1`, `a2`…

### 3.1 Totales por paso

Minutos de herramientas por feature, sin la 1133 (`out/orders.md`, «Totales por paso»):

| Paso | 3.2.x: n · mediana · p90 | 3.2.1: n · mediana |
| --- | --- | --- |
| guion | 7 · 11,5 · 41,5 | 1 · 5,8 |
| documentos | 9 · 10 · 37,3 | 2 · 38,8 |
| gate | 9 · 1 · 20,6 | 2 · 0,7 |

La 1133, aparte: guion 52,5, documentos 20,1 y gate 105,3. El hueco de 551 min no cae en estos pasos, porque ninguno pasa de 105,3.

Esta muestra no es la de la 0440: tiene features más recientes y la 3.2.1. Además, la 0440 daba el tiempo activo de la gate (modelo y herramientas, 14,8 min con n = 8), y aquí solo cuentan las herramientas.

### 3.2 Por grupo de órdenes (3.2.x)

Mediana por feature entre las que tienen el grupo, con su n (`out/orders.md`, «Por grupo de órdenes» y «Por feature y grupo»):

| Grupo | guion | documentos | gate |
| --- | --- | --- | --- |
| gate de cierre | 14,5 (n 3) | 8 (n 3) | 0 (n 10) |
| suites y tests | 2,7 (n 7; p90 24,9) | 3,8 (n 9) | 8,8 (n 4) |
| lint | 0,1 (n 2) | 0,3 (n 7; p90 6,1) | 0,3 (n 3) |
| espera: bucle de sondeo | 23,7 (n 2) | 10,4 (n 2) | 75,7 (n 1) |
| lectura y edición | 1 (n 7) | 0,3 (n 10) | 0,3 (n 8) |
| git y sdd | 0,5 (n 8) | 1 (n 10) | 0,6 (n 8) |

- **Gate**: la gate en sí apenas le cuesta tiempo al hilo dentro de su paso (0 min de mediana y 7,3 de p90). Lo que la 0440 contaba como «gate» es sobre todo el trabajo que viene después de lanzarla. `steps.mjs` pone en «gate N» todo lo que sigue a la marca hasta la siguiente. En la 1133 son 75,7 min de bucles de sondeo y 12,2 de suites. Los bucles esperaban los logs de un banco de medidas, no la gate: lo dicen las rutas que leen, vistas con `--raw`. En la 1208 y la 1226 son 9,7 y 8 min de suites que corren después de la gate, y en la 1229, 24,6 min de entorno, scripts y edición.
- **Guion**: las suites del guion son sobre todo Playwright recorriendo el guion (`pnpm playwright`, 7,8 min con n = 6). La gate vuelve a correr dentro del guion en la 1208 (16 min) y la 1224 (14,5), validadas con la 3.2.0. En la 3.2.1 solo pasa en la 1139, que espera 3 min la gate en segundo plano. El p90 de 24,9 lo ponen la 1224 (34,9), la 1219 (18,3) y la 1208 (12,8), las tres de la 3.2.0.
- **Documentos**: las suites y la gate de este paso son sobre todo la re-verificación tras integrar la base (`sdd merge --sync`, §3.3). El lint de Markdown se repite en la 1139 (7,7 min) y la 1248 (5 min).

### 3.3 Integración de la base

`out/orders.md`, «Integración de la base». La regla del kit (`closing-suite`) pide dos cosas tras `sdd merge --sync`. Se repiten las tareas que tocan la rama y la base a la vez. Además, una suite unitaria de «Suites» corre entera si la base trae cambios fuera de `.docs/` que no sean `*.md`. «Re-verificación» suma las suites y la gate de todo el paso documentos, no solo lo que corre tras el `--sync`.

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
| 1229 | raíz, a1, a2 | 3,4 |
| 1248 | a3, raíz, a2 | 20,5 |

- En 9 de 10, la base y la rama tocan algún proyecto en común, así que la regla pide volver a verificar.
- La 0749 no comparte proyecto con su base, pero la base trajo código de a1 y a2. El documento de operaciones de document-manager declara suites unitarias, así que la regla también pedía correrlas. La re-verificación tras el `--sync` es esa suite, lanzada con `watch command` (`--raw`).
- A nivel de proyecto no hay ahorro que medir. Para afinar a nivel de test habría que saber qué tests tocan los ficheros de la base, y eso no se midió.
- Quitarla tiene coste en calidad: uno de los 6 escapes de revisión final de la 0440 §3.3 (1245 → 1269) dejó `dev` en rojo tras el merge.

### 3.4 Repetidas

Se repite muy poco con el mismo texto (`out/orders.md`, «Repetidas»). Lo que más se repite es un bucle de sondeo en el guion de la 1133 (2,6 min en total) y `pnpm playwright` en dos features (0,7 min de mediana). En los documentos y en la gate, lo repetido no pasa de 2 min (`SendMessage` en la gate de una feature). Las repeticiones con otro texto (el lint de Markdown, `root:test` tres veces en la 1248) salen en §3.2 por grupo, no aquí.

### 3.5 La gate con la 0438 (3.2.1)

`out/orders.md`, «Gate de la 3.2.1»:

| Feature | Pasada | Plano | Duración | Espera del hilo |
| --- | --- | --- | --- | --- |
| 1133 | 1 | segundo, sin aviso | 1185,8 (hasta el final de la línea) | 0 |
| 1133 | 2 | segundo | 11,7 | 2,4 |
| 1139 | 1 | primero (en la task 1) | 5,7 | 5,7 |
| 1139 | 2 | segundo | 22,5 | 6,9 |
| 1248 | 1 | segundo | 14,7 | 4,3 |
| 1248 | 2 | segundo, tras integrar la base | 20,5 | 20,4 |

- Con la 0438, la gate corre en segundo plano y el hilo solo la espera de 2,4 a 6,9 min de los 11,7 a 22,5 que dura: el resto se solapa con la revisión final y la re-revisión.
- La primera pasada de la 1133 nunca avisó de su fin. Su duración cuenta hasta el final de la línea, con el hueco de 551 min dentro. Su espera sale 0 por construcción: `orders.mjs` solo reparte minutos a una orden en segundo plano con aviso, así que esa espera no está medida. Los bucles de sondeo del paso gate leían los logs del banco, no su salida (`--raw`).
- La excepción es la segunda pasada de la 1248, tras integrar la base. Ahí el hilo no tiene nada que hacer mientras corre, y la espera entera.

## 4. Recomendación

Candidatos: el ahorro es la mediana entre las features que corren la orden (decisión 8), con la cuenta. El riesgo dice si alguno de los 11 escapes de la 0440 §3.3 pasó por esa orden.

| Candidato | Ahorro | n | Riesgo |
| --- | --- | --- | --- |
| Un solo lint de Markdown al final de los documentos | mediana de (5,8; 4,6) = 5,2. En la 1139, 7,7 × 3/4 = 5,8, y en la 1248, 5 × 11/12 = 4,6. Son 4 y 12 pasadas: `out/orders.md` da su mediana, 8, y el desglose sale de `--raw`. En la 1248 algunas son ediciones que acaban en el lint | 2 de 10 | bajo: el pre-commit corre el lint igualmente. Ningún escape de la 0440 es de formato. En la 1248, parte del tiempo fue depurar la cadena de herramientas |
| No relanzar la gate dentro del guion | mediana de (16; 14,5; 3) = 14,5. La 1208 y la 1224 son de la 3.2.0; la 1139, de la 3.2.1, solo espera 3 min la de segundo plano | 3 de 10, 1 de la 3.2.1 | lo trae ya la 0438 (gate una vez, en segundo plano). Ningún escape pasó por una gate del guion. Los 3 que cazó la validación (1072, 1084, 1142) los encontró el guion del dev-lead |
| Esperar con el aviso de fin y no con un bucle de sondeo | 0: el bucle espera lo que espera (los logs del banco, la gate tras integrar la base). Lo dicen sus rutas en `--raw`; no es una fila de `out/orders.md` | 3 de 10 | ninguno: no cambia lo que se verifica |

- **Elegida**: no quitar ni juntar ninguna orden del cierre. **Por qué**:
  - El lint repetido ahorra 5,2 min, pero en 2 de 10 features. Por la regla de triaje, un caso o dos se quedan en la research como evidencia, y el segundo caso se busca en el ticket siguiente.
  - La gate dentro del guion ahorra 14,5 min en la 3.2.0, y la 0438 ya la quita: en la 3.2.1 queda en 3 min (n = 1).
  - Con la 0438, la gate le cuesta al hilo de 2,4 a 6,9 min por pasada (§3.5).
  - El grueso del guion y de los documentos es verificación que la regla pide: Playwright recorriendo el guion (§3.2) y la re-verificación tras integrar la base (10 de 10, §3.3).
  - Lo que la 0440 vio como «gate» es trabajo posterior que cae en esa etiqueta (§3.2).
- **Descartadas**:
  - Afinar la re-verificación tras `--sync` a nivel de test: no se midió cuántos tests de la base tocan la rama. El ahorro máximo sería la re-verificación entera (6,7 min de mediana entre las 9 que la corren; la 1133 da 0), y un escape de la 0440 dejó `dev` en rojo tras el merge.
  - Abrir una fila para el lint repetido: dos casos de ~5 min, que se quedan en esta research como evidencia.

## 5. Lo que sale

- **R1 — spike: volver a medir el cierre con la 3.2.1 cuando haya 8 features fusionadas.** Comprueba con n ≥ 8 lo que aquí es un indicio con n = 3: que la 0438 quita la gate del guion y deja su espera en 2–7 min por pasada. Relanza `orders.mjs` cambiando solo la constante `SPIKE_START`, el corte de la muestra. Carril spike, ~1,5 h: la mediana real de los 6 spikes con «spike» en la carpeta de `estimation-log.md`, (1,41 + 1,62) / 2 = 1,5 h. De las que faltan, la 1145, la 1230, la 1251 y la 1254 no tenían merge en `dev` al arrancar este spike.
- Corrección para quien lea la 0440: su 14,8 min de «gate» en la 3.2.x es sobre todo trabajo posterior a lanzar la gate (§3.2), no la gate.
- Nada más: lo demás es `mantener`.
