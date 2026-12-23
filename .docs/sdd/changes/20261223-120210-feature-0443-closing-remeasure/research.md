---
id: 20261223-120210-feature-0443-closing-remeasure
title: Research — el cierre de document-manager con la 3.2.1, con n = 22
spec: ./spec.md
status: approved
created: 2026-12-23
timeboxed: 2h
---

# Research — el cierre de document-manager con la 3.2.1, con n = 22

**Ninguno de los dos indicios de la 0441 se confirma.** La gate se sigue esperando en el guion en 3 de 19 features nuevas, con un umbral de 2. La espera por pasada tiene una mediana de 16,2 min, no de 2,4 a 6,9. Lo que cambió entre las dos muestras es la gate: desde el 17 de diciembre lleva un paso nuevo que tarda 22,1 min, y la suma de sus pasos pasa de 9,7 a 31,8.

## 1. Pregunta a resolver

Con n ≥ 8, ¿se confirma que la 0438 quita la gate del guion y deja su espera entre 2,4 y 6,9 min por pasada?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — la tabla de la 0441 con n ≥ 8, al lado de la suya, y el cuadre a ±1 min | cumple | 22 features de la 3.2.1; 0 diferencias de más de 1 min | §3.1 · `out/orders.md` |
| O2 — como mucho 2 de las 19 nuevas esperan la gate en el guion más de 6,9 min | no cumple | 3 de 19: 1225, 1286 y 1302 | §3.2 · `out/verdict.md` |
| O3 — mediana de la espera por pasada entre 2,4 y 6,9 min, y al menos el 75 % en 6,9 o menos | no cumple | mediana 16,2 min; 23,5 % en 6,9 o menos (n = 17 pasadas) | §3.3 · `out/verdict.md` |
| O4 — qué features rompen cada indicio y por qué, con una fila propuesta | cumple | la gate dura 22,1 min más | §3.4 y §5 · `out/gate-steps.md` |

## 3. Medidas

Comandos, desde la raíz del repo, con `D=.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure`: `node $D/orders.mjs`, después `node $D/verdict.mjs` y `node $D/gate-steps.mjs`. La línea de comando que lleva dentro `out/orders.md` es la de la 0441, porque la copia solo cambia `SPIKE_START`.

### 3.1 La tabla de la 0441 y la nueva (3.2.1)

Minutos de herramientas por paso, mediana y p90 por feature:

| Paso | 0441: n | Mediana | p90 | 0443: n | Mediana | p90 |
| --- | --- | --- | --- | --- | --- | --- |
| guion | 1 | 5,8 | 5,8 | 17 | 13,3 | 94,4 |
| documentos | 2 | 38,8 | 40,8 | 21 | 25,4 | 54,5 |
| gate | 2 | 0,7 | 1 | 21 | 0,7 | 34,2 |

Minutos de la gate de cierre que caen en cada paso, mediana entre las features que los tienen:

| Paso | 0441 | 0443 |
| --- | --- | --- |
| guion | 3 (n 1) | 3 (n 8) |
| documentos | 20,4 (n 1) | 27,7 (n 10) |
| gate | 0 (n 3) | 0 (n 20) |

- La 1133 va fuera de los totales por paso, como en la 0441, por su hueco nocturno. Ninguna feature nueva tiene un hueco parecido dentro de estos pasos.
- El p90 del guion lo ponen la 1286 (131,7 min) y la 1302 (112,8). En la 1290, una sola orden del guion dura 50 min.

### 3.2 La gate en el guion

| Muestra | Features | La esperan más de 6,9 min | Cuáles |
| --- | --- | --- | --- |
| 3.2.0 (la de la 0441) | 7 | 2 (29 %) | 1208, 1224 |
| 3.2.1, nuevas | 19 | 3 (16 %) | 1225 (16,2), 1286 (10,5), 1302 (23,1) |
| 3.2.1, todas | 22 | 3 (14 %) | las mismas |

- No se confirma por una feature. La proporción baja, pero con estas n la diferencia no prueba nada.
- En las tres, la gate dura entre 28,5 y 31 min.
- Sin la 1254 ni la 1284, cuya carpeta no encuentra el script, el resultado es el mismo: 3, de 17.
- **Corrección a la 0441 §3.2**: dice que la gate «vuelve a correr dentro del guion» en la 1208 y la 1224. La 1224 lanzó una sola gate, 6 s antes del guion, y la esperó dentro. La 1208 lanzó la segunda tras la revisión final. Los minutos de la 0441 son buenos; eran espera, no una segunda pasada.
- Como dato, sin umbral: 6 de las 19 nuevas lanzan otra gate después de empezar el guion.

### 3.3 La espera por pasada

Pasadas en segundo plano, con aviso de fin y anteriores a los documentos:

| Muestra | Pasadas | Mediana (min) | p90 | En 6,9 min o menos |
| --- | --- | --- | --- | --- |
| nuevas | 17 | 16,2 | 30,4 | 23,5 % |
| nuevas sin 1254 ni 1284 | 15 | 16,2 | 31,6 | 20 % |
| todas las de la 3.2.1 | 20 | 14,1 | 28,7 | 35 % |
| nuevas, si las 10 sin aviso esperaran 0 | 27 | 4,1 | 27,1 | 51,9 % |

- **Las 10 pasadas «sin aviso» sesgan la muestra hacia esperas largas.** De 5 (una de cada una de la 1145, la 1225 y la 1254, y dos de la 1301) el aviso sí llegó, pero mientras el hilo trabajaba. Claude Code lo guarda entonces en otro formato (`queued_command`) que `orders.mjs` no lee. Las otras 5 no dejan rastro de su fin. Lo comprobé leyendo los transcripts a mano, no lo saca ningún script.
- El veredicto aguanta el sesgo. Con las 10 a 0 min, que es el caso más favorable, la mediana entra en el rango, pero solo el 51,9 % queda en 6,9 min o menos, y hacía falta el 75 %.

Apartadas, como en la 0441:

| Motivo | Pasadas nuevas | Features | Mediana de la espera (min) |
| --- | --- | --- | --- |
| tras integrar la base | 10 | 9 | 25,8 |
| segundo plano, sin aviso | 10 | 7 | sin medir |
| primer plano | 4 | 3 | 5,3 |

- La pasada tras integrar la base era una excepción en la 0441 (n = 1). Ahora la corren 9 de las 19 nuevas, y el hilo la espera casi entera, porque no le queda otra cosa que hacer.

### 3.4 Por qué: la gate dura más

Mediana en minutos por paso de la gate, de los resúmenes que imprime ella misma (`out/gate-steps.md`):

| Paso de la gate | Sin el banco | Con el banco |
| --- | --- | --- |
| tests de servidor | 1,7 (n 29) | 2,5 (n 13) |
| check de la interfaz | 2,7 (n 29) | 2,8 (n 12) |
| E2E | 4,2 (n 29) | 4 (n 14) |
| banco de la sesión | — | 22,1 (n 14) |
| Suma de los pasos | 9,7 (n 29) | 31,8 (n 14) |

- El banco de la sesión entró en la gate completa de document-manager con su commit `167245849` (feature 1230), fusionado en `dev` el 2026-12-17 a las 15:00 UTC. Las tres features de la 0441 cerraron antes. Los demás pasos casi no cambian.
- La espera sigue a la duración. Con una gate de hasta 22,5 min, la más larga de la 0441, la mediana es 3,1 min (n = 4). Con una más larga es 21,6 (n = 13). Este corte lo hice después de ver las cifras: explica el resultado, no lo confirma.
- La 0438 hace lo que dice: la gate va en segundo plano y los revisores salen en sus primeros minutos. Pero suelen acabar antes del minuto 15 y no queda trabajo con el que solapar una gate de media hora. La excepción es la 1266: tuvo 25 min de arreglos mientras corría y solo esperó 4,1 de 35.
- No miré por qué algunas pasadas pasan de los 31,8 min de sus pasos (49,1 en la 1279 y 85,4 en la 1286). La gate tiene un turno por equipo, así que pueden incluir la espera a otra.

## 4. Recomendación

- **Elegida**: dejar la 0438 como está y acortar la gate en document-manager. · **Por qué**: §3.4. El paso que creció no es del kit, y ningún cambio de orden en el cierre llena media hora. Sin el banco, cada pasada larga esperaría hasta 22,1 min menos; es una resta, no una medida.
- **Descartadas**:
  - Cambiar el orden del cierre en el kit: los revisores ya salen al principio de la gate.
  - Quitar la gate tras integrar la base: la 0441 §3.3 ya vio su coste en calidad (un `dev` en rojo tras el merge), y aquí no se midió nada nuevo sobre eso.

## 5. Lo que sale

- **R1 — en document-manager, no en el kit: sacar el banco de la sesión de la gate de cada feature.** Ahorra hasta 22,1 min por pasada, y 9 de las 19 features nuevas corren una segunda pasada tras integrar la base. Lo que se pierde es detectar en la feature un exceso de cambios en la sesión; se conserva si el banco corre en `dev` una vez al día o solo cuando el diff toca lo que mide. Lo decide el dev-lead en el roadmap de ese repo. Sin estimar: no hay calibración de ese proyecto aquí.
- **R2 — spike del kit: repetir esta medida cuando R1 lleve 8 features fusionadas.** Con `verdict.mjs`, y leyendo también los avisos `queued_command`. Hasta entonces no se sabe si la 0438 deja la espera entre 2,4 y 6,9 min con una gate corta: solo hay 4 pasadas nuevas así. Carril spike, ~1,4 h: la mediana real de los 7 spikes con «spike» en la carpeta de `estimation-log.md`. Depende de R1; si R1 se descarta, esta fila sobra.
