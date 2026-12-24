---
id: 20261224-105141-patch-0467-cli-test-timeout
task: 0467
title: Patch — los topes generales de los tests de la CLI aguantan la máquina cargada
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0467-cli-test-timeout
commit: ce9ddabd7
---

# Patch 0467 — los topes generales de los tests de la CLI aguantan la máquina cargada

Validación: dev-lead — quien lo nota es quien lanza el gate con varias sesiones a la vez; en este repo es en campo (`validation.mode: field`)

## Capacidades

- Ninguna, porque ninguna capacidad describe los topes de los tests de este repo: `closing-suite` describe la suite del cierre de un proyecto, no cuánto espera cada test del kit.

## 1. Síntoma

«Con varias sesiones a la vez, un test de `cli:test` que lanza git pasa de los 20 s del tope general y hay que repetir el gate entero.» (petición del dev-lead; tickets de los patches 0451 §1 y 0466 §1)

- 0451: dos tests de `scan.test.ts`, a 20.727 y 22.928 ms. Después, suelto y con la CPU al 99 %, un test llegó a 29,3 s. Ya lleva 60 s propios.
- 0466: `transcript-mold.test.ts › el clon sale de un origen con HEAD en develop…`, `Error: Test timed out in 20000ms.`
- 0462 (ticket §3 y su fila de «Por triar» de `debt.md`, llegados con este patch abierto): el mismo test de `transcript-mold.test.ts`, y el `beforeAll` de `done.test.ts › sdd task done con «Topes de palabras»`, `Error: Hook timed out in 10000ms.`

La carga de aquellas sesiones no se ha recreado. Lo que se reproduce es el criterio de la fila, con un test sonda sin tope propio que tarda 40 s, y lo mismo con un `beforeAll` (§4, casos 1 y 3).

## 2. Causa raíz

`cli/vitest.config.ts` fija `testTimeout: 20_000` para todo test que no declara el suyo. Lo puso el patch 0400, cuando los tests sin tope propio que pasaban de los 5 s por omisión llegaban a 5,7 s con carga. Los de los tickets encadenan órdenes de git en serie, y cada proceso tarda más en arrancar con la máquina cargada: en la 0400 se midió ese efecto.

El test de la 0466 lanza once procesos de git desde el propio test, más los de `cloneAt`. Sin carga, el fichero entero (14 tests) tarda 3,45 s en esta rama, así que ni el test ni el código que prueba están colgados: el tope queda corto para el tiempo que llega a tardar con carga. Que la carga causara el rojo de la 0466 es una inferencia: nadie midió la CPU durante él.

El de la 0462 es otro tope. La configuración no fija `hookTimeout`, así que un `beforeAll` tiene los 10 s por omisión de vitest. El describe de `done.test.ts` declara `timeout: 60_000`, pero ese valor solo cubre sus tests: la sonda del caso 3 lleva el mismo y su `beforeAll` cae a los 10 s.

## 3. Fix

- **Fichero(s)**: `cli/vitest.config.ts` y `.docs/sdd/steering/architecture.md`
- **Cambio**: `testTimeout` pasa de 20 a 60 s, y `hookTimeout` se fija en 60 s, con los casos que los miden en los comentarios. 60 s es el doble del pico registrado (29,3 s) y el tope que ya llevan `scan.test.ts` y `notices.test.ts`. `architecture.md` mandaba dar 20 s propios a un fichero lento del conjunto rápido, que ahora sería bajarle el tope: remite al general.
- **Decisiones**:
  - Subir el tope general de 20 a 60 s; a cambio, un test colgado tarda 60 s en dar rojo — dev-lead (propuesta de la petición y de la fila 0467)
  - Ampliar el alcance con `hookTimeout: 60_000`; a cambio, un `beforeAll` colgado tarda 60 s en dar rojo, no 10 — dev-lead (respuesta «1» a la pregunta de este patch, 2026-12-24; lo propuso la sesión de `develop`)
  - Los tests que declaran su propio tope no se tocan, tampoco los que declaran 20 s, que ahora quedan por debajo del general — dev-lead («Fuera de alcance» de la petición)
  - Las sondas de 40 s no se quedan en la suite: alargarían cada gate y cada pre-commit para comprobar un valor de configuración — sin el dev-lead (no cambia nada que vea un usuario del kit)

## 4. Verificación

- Fila propuesta: ninguna: el patch no añade tests

Gate: `moon run kit:test-headless cli:typecheck cli:test` → kit:test-headless: corrió 972/972 (sin filtro: cambia el build) · cli:typecheck: corrió (sin filtro: cambia el build) · cli:test: corrió 3285/3300 (15 saltados por la suite; sin filtro: cambia el build) · 5 min 54 s · sobre el árbol del commit del arreglo, salvo una cita del comentario de `cli/vitest.config.ts` y otra de este fichero, corregidas después por la revisión

Una pasada anterior, sin `hookTimeout` y antes de poner la rama al día con `develop`, también salió en verde (965/965 y 3285/3300, 3 min 46 s).

Las sondas eran un solo test en `cli/test/probe-0467.test.ts`: la primera espera 40 s con `setTimeout` en el test, sin tope propio; la segunda, en el `beforeAll` de un describe con `timeout: 60_000`. Se borraron tras los casos 2 y 4.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `pnpm exec vitest run test/probe-0467.test.ts` con el test de 40 s y `testTimeout: 20_000` | ✅ falla, como se esperaba: `Error: Test timed out in 20000ms.`, 20.014 ms |
| 2 | la misma orden con `testTimeout: 60_000` | ✅ 1/1, 40,46 s |
| 3 | la misma orden con el `beforeAll` de 40 s y sin `hookTimeout` | ✅ falla, como se esperaba: `Error: Hook timed out in 10000ms.` |
| 4 | la misma orden con `hookTimeout: 60_000` | ✅ 1/1, 40,24 s |

Revisión (Sonnet, effort medium), dos vueltas, sin Critical:

- Important, `architecture.md` mandaba dar 20 s propios a un fichero lento, por debajo del tope nuevo: arreglado.
- Minor, cinco precisiones de cifras y citas en este fichero y en el comentario de `cli/vitest.config.ts`: arregladas.
- Opcional, «no sale» en presente sobre `Test timed out in 5000ms` en el mismo párrafo de `architecture.md`: rechazado, es la medida histórica de la 0285 y no viene de este patch.

Validación en campo: 2026-12-24 · gate de cierre en verde · THEN «un test sin tope propio que tarda 40 s pasa»: ejecución real (casos 1 y 2) · lo mismo con un `beforeAll`: ejecución real (casos 3 y 4) · los tests de los tickets con la máquina cargada: no probado, la carga no se recreó

## 5. Tiempo (ligero)

- Estimación: 0,3 h + 0,08 h del gate de cierre (4 min 34 s, patch 0466)
- Inicio: 2026-12-24T10:51Z
- Esfuerzo real: 0,29 h — reloj de la sesión 1,22 h desde 2026-12-24T10:51Z, sin 56 min de espera al dev-lead (1 espera)
- Desvío: −24 % sobre 0,38 h
- Coste de la sesión: 2,75 $ (hilo 2,09 $ + subagentes 0,65 $)
- Coste de sujetos: no aplica
