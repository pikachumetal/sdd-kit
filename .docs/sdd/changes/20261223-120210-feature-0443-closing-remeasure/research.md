---
id: 20261223-120210-feature-0443-closing-remeasure
title: Research — el cierre de document-manager con la 3.2.1, con n = 22
spec: ./spec.md
status: approved
created: 2026-12-23
timeboxed: 2h
---

# Research — el cierre de document-manager con la 3.2.1, con n = 22

**Ninguno de los dos indicios de la 0441 se confirma.** La gate se sigue esperando en el guion en 3 de 19 features nuevas, con un umbral de 2. La espera por pasada tiene una mediana de 16,2 min, no de 2,4 a 6,9. Hay dos causas:

- **La gate dura más.** Desde el 17 de diciembre lleva un paso nuevo de 22,1 min, y la suma de sus pasos pasa de 10,5 a 32,9. Es de document-manager.
- **En 4 de las 19, la gate no sale la primera.** Sale cuando la revisión final ya ha vuelto, así que no se solapa con nada. Es sobre todo del kit; en dos hay además un motivo del proyecto.

## 1. Pregunta a resolver

Con n ≥ 8, ¿se confirma que la 0438 quita la gate del guion y deja su espera entre 2,4 y 6,9 min por pasada?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — la tabla de la 0441 con n ≥ 8, al lado de la suya, y el cuadre a ±1 min | cumple | 22 features de la 3.2.1; 0 diferencias de más de 1 min | §3.1 y §3.3 · `out/orders.md` |
| O2 — como mucho 2 de las 19 nuevas esperan la gate en el guion más de 6,9 min | no cumple | 3 de 19: 1225, 1286 y 1302 | §3.2 · `out/verdict.md` |
| O3 — mediana de la espera por pasada entre 2,4 y 6,9 min, y al menos el 75 % en 6,9 o menos | no cumple | mediana 16,2 min; 23,5 % en 6,9 o menos (n = 17 pasadas) | §3.3 · `out/verdict.md` |
| O4 — qué features rompen cada indicio y por qué, con una fila propuesta | cumple | gate más larga y, en 4 features, gate tardía | §3.4, §3.5 y §5 · `out/gate-steps.md` y `out/passes.md` |

## 3. Medidas

Comandos, desde la raíz del repo, con `D=.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure`: `node $D/orders.mjs` y después, en cualquier orden, `node $D/verdict.mjs`, `node $D/gate-steps.mjs` y `node $D/passes.mjs`. Cada uno escribe el fichero de `out/` que lleva su nombre. La línea de comando que lleva dentro `out/orders.md` es la de la 0441, porque la copia solo cambia `SPIKE_START`.

### 3.1 La tabla de la 0441 y la nueva (3.2.1)

Minutos de herramientas por paso, mediana y p90 por feature:

| Paso | 0441: n | Mediana | p90 | 0443: n | Mediana | p90 |
| --- | --- | --- | --- | --- | --- | --- |
| guion | 1 | 5,8 | 5,8 | 17 | 13,3 | 94,4 |
| documentos | 2 | 38,8 | 40,8 | 21 | 25,4 | 54,5 |
| gate | 2 | 0,7 | 1 | 21 | 0,7 | 34,2 |

Por grupo de órdenes, mediana en minutos entre las features que lo tienen, con su n y su parte del paso. En cada celda, la 0441 y después la 0443:

| Grupo | guion | documentos | gate |
| --- | --- | --- | --- |
| gate de cierre | 3 (n 1; 5,1 %) → 3 (n 8; 8,8 %) | 20,4 (n 1; 20,9 %) → 27,7 (n 10; 45,9 %) | 0 (n 3; 0,1 %) → 0 (n 20; 28,5 %) |
| suites y tests | 1,3 (n 2; 4,5 %) → 2,1 (n 13; 18,5 %) | 12,6 (n 2; 25,8 %) → 2 (n 17; 14,5 %) | 12,2 (n 1; 11,5 %) → 5,8 (n 4; 9 %) |
| lint | — → 1,5 (n 7; 2,9 %) | 5 (n 3; 13,4 %) → 1,4 (n 13; 5,6 %) | 1,4 (n 1; 1,3 %) → 1,4 (n 3; 1,2 %) |
| espera: bucle de sondeo | 41,5 (n 1; 71,2 %) → 9,6 (n 5; 9,4 %) | 10,4 (n 2; 21,3 %) → 15,2 (n 3; 9,1 %) | 75,7 (n 1; 70,9 %) → 52,6 (n 2; 37,2 %) |
| entorno | 0,3 (n 2; 1 %) → 0,5 (n 16; 5,9 %) | 2,3 (n 3; 5,6 %) → 1,5 (n 21; 8,7 %) | 2,9 (n 1; 2,7 %) → 2,4 (n 6; 4,7 %) |
| lectura y edición | 0,6 (n 2; 2 %) → 2,2 (n 18; 13,5 %) | 0,9 (n 3; 3,1 %) → 0,5 (n 22; 3,5 %) | 0,1 (n 3; 2,1 %) → 0,2 (n 19; 2,7 %) |
| git y sdd | 0,5 (n 2; 1,7 %) → 0,7 (n 18; 3,9 %) | 2,2 (n 3; 7,6 %) → 1,7 (n 22; 8,1 %) | 0,9 (n 3; 6,6 %) → 0,4 (n 18; 10,3 %) |
| agentes, skills y mensajes | 0 (n 2; 0,1 %) → 0,4 (n 17; 3,9 %) | 0,1 (n 3; 0,5 %) → 0,1 (n 22; 1,8 %) | 0 (n 3; 0,1 %) → 0 (n 18; 0,7 %) |
| otras | 8,4 (n 1; 14,5 %) → 5,1 (n 14; 33,2 %) | 0,2 (n 3; 1,7 %) → 0,2 (n 18; 2,9 %) | 2,5 (n 2; 4,8 %) → 0,1 (n 12; 5,7 %) |

- **Documentos**: la gate es casi la mitad del paso (45,9 %). Es la pasada que corre ya en el cierre (§3.3).
- **Guion**: la gate es el 8,8 %. Pesan más los scripts propios de cada feature («otras», 33,2 %) y las suites (18,5 %). El p90 lo ponen la 1286 (131,7 min) y la 1302 (112,8).
- La 1133 va fuera de los totales por paso, como en la 0441, por su hueco nocturno. Ninguna feature nueva tiene un hueco de una noche dentro de estos pasos; lo miré con un script que no se guarda.

### 3.2 La gate en el guion

| Muestra | Features | Con guion | La esperan más de 6,9 min | Cuáles |
| --- | --- | --- | --- | --- |
| 3.2.0 (la de la 0441) | 7 | 6 | 2 | 1208, 1224 |
| 3.2.1, nuevas | 19 | 16 | 3 | 1225 (16,2), 1286 (10,5), 1302 (23,1) |
| 3.2.1, todas | 22 | 18 | 3 | las mismas |

- **El criterio falla por una feature, pero no hay mejora que ver.** La medida solo cuenta la gate lanzada antes del guion: al lanzar una durante el guion, `steps.mjs` abre un paso «gate», y la espera cae en él o en la re-revisión que venga detrás. Así se escapan cuatro: la 1267 (28,1 min), la 1268 (21,6), la 1290 (40,8 en dos pasadas) y la 1293 (13,8). Con ellas serían 7 de 16 con guion (44 %), frente a 2 de 6 (33 %) en la 3.2.0. Es un límite de la definición aprobada, visto después; el veredicto usa la aprobada.
- En las tres que cuentan, la gate dura entre 28,5 y 31 min.
- Sin la 1254 ni la 1284, cuya carpeta no encuentra el script, también son 3.
- **Corrección a la 0441 §3.2**: dice que la gate «vuelve a correr dentro del guion» en la 1208 y la 1224. La 1224 lanzó una sola gate, 6 s antes del guion, y la esperó dentro. La 1208 lanzó la segunda tras la revisión final. Los minutos de la 0441 son buenos; eran espera, no una segunda pasada.
- Como dato, sin umbral: 6 de las 19 nuevas lanzan una gate después de empezar el guion. En la 1267 y la 1268 es la única que lanzan; en la 1290, la 1293, la 1301 y la 1302 es otra más.

### 3.3 La espera por pasada

Pasadas en segundo plano, con aviso de fin y anteriores a los documentos:

| Muestra | Pasadas | Mediana (min) | p90 | En 6,9 min o menos |
| --- | --- | --- | --- | --- |
| nuevas | 17 | 16,2 | 30,4 | 23,5 % |
| nuevas sin 1254 ni 1284 | 15 | 16,2 | 31,6 | 20 % |
| todas las de la 3.2.1 | 20 | 14,1 | 28,7 | 35 % |
| nuevas, si las 10 sin aviso esperaran 0 | 27 | 4,1 | 27,1 | 51,9 % |

- **Las 10 pasadas «sin aviso» sesgan la muestra hacia esperas largas.** De 5 el aviso sí llegó, pero mientras el hilo trabajaba (`out/passes.md`, «hilo ocupado»: una de la 1145, una de la 1225, una de la 1254 y dos de la 1301). Claude Code lo guarda entonces como `queued_command`, y `orders.mjs` no lo lee. Las otras 5 no dejan rastro de su fin.
- El veredicto aguanta el sesgo. Con las 10 a 0 min, que es el caso más favorable, la mediana entra en el rango, pero solo el 51,9 % queda en 6,9 min o menos, y hacía falta el 75 %.

Apartadas, como en la 0441:

| Motivo | Pasadas nuevas | Features | Mediana de la espera (min) |
| --- | --- | --- | --- |
| ya en los documentos, tras integrar la base | 10 | 9 | 25,8 |
| segundo plano, sin aviso | 10 | 7 | sin medir |
| primer plano | 4 | 3 | 5,3 |

- La pasada en los documentos era una excepción en la 0441 (n = 1). Ahora la corren 9 de las 19 nuevas. En 7 es una segunda pasada; en la 1137 y la 1311 es la única (§3.5). El hilo la espera casi entera en 8 de las 10. En las otras dos, la 1266 y la 1286, espera 22 min de 43,4 y de 85,4.

### 3.4 Primera causa: la gate dura más

Mediana en minutos por paso, de los resúmenes que imprime la propia gate (`out/gate-steps.md`). Son todas las pasadas con E2E que quedaron en un transcript de esta máquina, de cualquier rama, no solo las de las 22 features:

| Paso de la gate | Sin el banco | Con el banco |
| --- | --- | --- |
| tests de servidor | 1,7 (n 29) | 2,5 (n 13) |
| check de la interfaz | 2,7 (n 29) | 2,8 (n 12) |
| E2E | 4,2 (n 29) | 4 (n 14) |
| banco de la sesión | — | 22,1 (n 14) |
| Otros pasos | 0,8 (n 29) | 0,8 (n 14) |
| Suma de los pasos | 10,5 (n 29) | 32,9 (n 14) |

- El banco de la sesión entró en la gate completa con el commit `167245849` de document-manager (feature 1230), fusionado en `dev` el 2026-12-17 a las 15:00 UTC. Las tres features de la 0441 cerraron antes. Los demás pasos casi no cambian.
- La espera sigue a la duración. Con una gate de hasta 22,5 min, la más larga de la 0441, la mediana es 3,1 min (n = 4). Con una más larga es 21,6 (n = 13). Este corte lo hice después de ver las cifras: explica el resultado, no lo confirma.
- Aunque la revisión final salga a la vez que la gate, no la llena. En 19 de las 20 pasadas nuevas con revisión durante la gate, la última revisión vuelve antes del minuto 14 (`out/passes.md`). La excepción es la 1266: tuvo arreglos que hacer, siguió lanzando órdenes hasta el minuto 25,6 y solo esperó 4,1 de 35.
- No miré por qué algunas pasadas pasan de los 32,9 min de sus pasos (49,1 en la 1279 y 85,4 en la 1286). La gate tiene un turno por equipo, así que pueden incluir la espera a otra.

### 3.5 Segunda causa: la gate no sale la primera

`sdd-validate` pide lanzar la gate lo primero y, mientras corre, recorrer el guion y despachar la revisión final. En 4 de las 19 nuevas la primera gate del cierre salió con la revisión ya terminada:

| Feature | Salida de la última revisión final que reconoce `passes.mjs`, antes de la gate (min) | Espera (min) | Lo que dijo el hilo |
| --- | --- | --- | --- |
| 1137 | 215,8 | 29,3 | «La gate completa la paso después, una sola vez, al cerrar» |
| 1267 | 874,1 (con una noche en medio) | 28,1 | «Falta la segunda revisión, la gate de cierre y tu validación» |
| 1311 | 165,7 | 34,6 | «la gate completa corre una sola vez, al cerrar, sobre `dev` integrado» |
| 1317 | 29,1 | 9,6 (en la segunda; paró la primera) | «la gate va sobre `dev` integrado, y no arranca con mi API y Vite en marcha» |

- `passes.mjs` no reconoce una re-revisión con el nombre en inglés, y mide la salida y no la vuelta. Leídas a mano en los transcripts, la última revisión de las cuatro volvió 183, 35, 117 y 21 min antes de la gate.
- La 1137 y la 1311 leen «una vez» como «al final». La 1311 y la 1317 dan además un motivo del proyecto: integrar antes `dev`, no cargar el equipo mientras miden, o dejar libres los puertos.
- La 1137 y la 1311 validaron sin gate: la suya corrió ya en `sdd-archive`.
- No explica O3 por sí sola: sin la 1267 ni la 1317, la mediana sigue en 16,2 min. La 1137 y la 1311 no entran en ella, porque su gate cae en los documentos.
- Las frases salen de leer los transcripts; los minutos, de `out/passes.md` y `out/verdict.md`.

**Adenda (2026-12-24, feature 0462).** El fallo no se reproduce con sujetos Sonnet: 6 de 6, tres con la regla «sobre `develop` integrado», lanzan la gate antes que la revisión. Los cuatro hilos de campo eran Opus, así que no queda descartado en Opus. Releídos los cuatro transcripts, la 1137 y la 1311 dejan la gate para el cierre, como pide una regla del proyecto; la 1317 despacha la revisión mientras pasa los tests de feature, que otra regla pone antes de la gate, y la 1267 lo tenía todo listo y arrancó el entorno para el guion sin lanzarla. Evidencia: [`tests/sdd-validate-0462-red.md`](../../../../tests/sdd-validate-0462-red.md).

## 4. Recomendación

- **Elegida**: acortar la gate en document-manager (R1) y probar en el kit por qué la gate no sale la primera (R2). La 0438 no se deshace. · **Por qué**: §3.4 y §3.5. Sin el banco, cada pasada larga esperaría hasta 22,1 min menos; es una resta, no una medida.
- **Descartadas**:
  - Cambiar el orden que pide el kit: el orden escrito ya es el bueno, y en 4 de 19 falla que se siga.
  - Quitar la gate tras integrar la base: la 0441 §3.3 ya vio su coste en calidad (un `dev` en rojo tras el merge), y aquí no se midió nada nuevo sobre eso.

## 5. Lo que sale

- **R1 — en document-manager, no en el kit: sacar el banco de la sesión de la gate de cada feature.** Ahorra hasta 22,1 min por pasada, y 7 de las 19 features nuevas corren una segunda tras integrar la base. Lo que se pierde es detectar en la feature un exceso de cambios en la sesión; se conserva si el banco corre en `dev` una vez al día o solo cuando el diff toca lo que mide. Lo decide el dev-lead en el roadmap de ese repo. Carril patch. Sin estimar: aquí no hay calibración de ese proyecto.
- **R2 — kit: la gate de cierre sale la primera en `sdd-validate`, también cuando el agente lee «una vez» como «al final».** 4 casos de 19 (§3.5), con 28 a 35 min de espera en tres. Necesita su RED con contexto avanzado antes de tocar el texto, y el saldo de palabras de la skill queda igual o baja. Carril feature, ~1,5 h: la mediana real de las carpetas con «feature» de `estimation-log.md`.
- **R3 — spike del kit: repetir esta medida cuando R1 lleve 8 features fusionadas.** Con los scripts de esta carpeta: en `orders.mjs` cambia `SPIKE_START` y hay que leer también los avisos `queued_command`; en `verdict.mjs`, `FIRST_SAMPLE`; y `FINAL_AGENT`, de `steps.mjs`, no reconoce «Re-review … fix pass». Hasta entonces no se sabe si la 0438 deja la espera entre 2,4 y 6,9 min con una gate corta: solo hay 4 pasadas nuevas así. Carril spike, ~1,4 h: la mediana real de los 7 spikes con «spike» en la carpeta de `estimation-log.md`. Depende de R1; si R1 se descarta, esta fila sobra.
