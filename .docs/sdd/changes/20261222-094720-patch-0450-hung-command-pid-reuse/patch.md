---
id: 20261222-094720-patch-0450-hung-command-pid-reuse
task: 0450
title: Patch — el test del comando colgado no se fía del PID
type: patch
solution: causa raíz
status: done
created: 2026-12-22
branch: patch/0450-hung-command-pid-reuse
commit: 3bb6771be
---

# Patch 0450 — el test del comando colgado no se fía del PID

Validación: dev-lead — en campo (`validation.mode: field`): los gates de las próximas ramas, que corren `kit:test-headless`, a través de los tickets de `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe `cli/test/kit/headless/mold-commands.test.ts`

## 1. Síntoma

`cli/test/kit/headless/mold-commands.test.ts` > «un comando que no termina da molde roto al tope y no deja vivo el proceso que lanzó» sale rojo a ratos con `AssertionError: expected true to be false`, en `expect(isAlive(pid)).toBe(false)`. El 2026-12-22 paró el gate de la 0428 (`kit:test-headless` 954/955) y salió igual en `origin/develop` (950/951); el fichero solo, 7/7 en las dos. Es la fila de «En espera» de `debt.md` que citan la feature 0380 y el patch 0400.

## 2. Causa raíz

El test lee el PID de `hang.pid` cuando la batería entera ya ha terminado, y pregunta `isAlive(pid)` (`process.kill(pid, 0)`, `tests/headless/lib.mjs:97`). Eso responde si algún proceso tiene ese número, no si vive el que lo escribió. Windows reparte pronto los PID libres, y entre el corte y la pregunta la suite lanza muchos procesos.

Medido el 2026-12-22 en Windows 11, antes de abrir el patch (petición del dev-lead):

- 27 de 40 PID de procesos `node` ya terminados volvieron a dar vivo mientras se lanzaban 942 procesos en 40 s; 1 de 40, justo tras el cierre.
- Un proceso terminado con un handle abierto por otro da `isAlive=false`: descartada la otra hipótesis de la fila.
- No se ha capturado el PID reutilizado dentro de un rojo real del test: que esa sea la causa de los rojos vistos se infiere de las dos medidas anteriores.

El `afterAll` tiene el mismo defecto con peor efecto: lanza `killProcess(pid, true)` (`taskkill /T /F`) sobre ese PID sin mirar de quién es, y puede matar un proceso ajeno con su árbol.

## 3. Fix

- **Fichero(s)**: `cli/test/kit/headless/mold-commands.test.ts`
- **Cambio**: el comando colgado del molde escribe un latido en `hang.beat` al arrancar y cada 200 ms. El test lo da por vivo si el fichero crece en 3 s, y por muerto si no. El `afterAll` solo mata el PID de `hang.pid` si el latido sigue avanzando: entonces el PID es todavía suyo.
- **Decisiones**:
  - `tests/headless/lib.mjs` (`isAlive`, `killProcess`, `runShell`) no cambia — dev-lead
  - la señal es el latido propuesto en la petición; la espera de 3 s (15 latidos) la fijé yo — sin el dev-lead (método, no cambia lo que ve el usuario)
- **Límite conocido**: un colgado vivo que pase 3 s sin escribir se daría por muerto. En el test del corte sería un verde de más, y en la limpieza, un proceso que queda vivo; en el test «un colgado que sigue vivo sale vivo», un rojo. La limpieza nunca mata un proceso ajeno por eso.

## 4. Verificación

- Fila propuesta: ninguna: el test del fix es de `kit:test-headless`, fuera del alcance de `kit:critical-path`, que cubre `cli:test-slow`
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

RED: `SDD_KIT_HEADLESS=1 pnpm exec vitest run test/kit/headless/mold-commands.test.ts -t "PID en manos"` desde `cli/`, con la lógica anterior (`isAlive` y `killProcess` sobre `hang.pid`) llevada tal cual a `hungIsAlive` y `killHung` → 1 failed, por las dos aserciones: da por vivo el PID ajeno (`expected true to be false`) y mata al ajeno (`expected false to be true`). Copia del RED en el scratchpad de la sesión.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | El mismo fichero entero, con el arreglo | ✅ 9/9 |
| 2 | `hang.pid` con el PID de un proceso vivo ajeno | ✅ no lo da por vivo, y el ajeno sigue vivo tras la limpieza |
| 3 | Mutación de `killHung`: mata sin mirar el latido | ✅ rojo «con el PID en manos de un proceso ajeno…» (`expected 'muerto' to be 'vivo'`) |
| 4 | Mutación de `runShell`: al tope mata solo la shell y sigue | ✅ rojo solo el test del colgado, en la aserción del latido (`expected true to be false`); el `afterAll` mató al colgado (0 procesos con `hang.beat` después) |
| 5 | Mutación de `runShell`: al tope mata solo la shell y espera el `close` (medida antes de los arreglos del revisor) | ✅ rojo: la batería no acaba y fallan los 7 tests que la leen; 0 procesos colgados después |
| 6 | `pnpm exec tsc --noEmit` | ✅ |

Las mutaciones se deshicieron: `tests/headless/lib.mjs` queda sin diferencias en git.

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 953/953 · cli:typecheck: corrió · cli:test: corrió 3105/3120 (15 skipped). Total: 258 s, sobre 3bb6771be.

Validación en campo: 2026-12-22 · `mold-commands.test.ts` 9/9 (ejecución real) · las dos mutaciones, la del corte y la de la limpieza, dan rojo (ejecución real) · gate de cierre en verde. No probado: un rojo real con el PID reutilizado, que nunca se ha capturado; lo dirán los próximos gates.

Revisor (sonnet, effort medium), sin críticos, dos importantes y dos menores:

- En Linux, un ajeno recién matado sigue de zombi y `isAlive` lo da por vivo: el test no habría visto el fallo en la CI (razonado, no ejecutado) — arreglado: espera 1 s al cierre del ajeno en vez de preguntar por su PID.
- El test del colgado vivo no limpiaba si fallaba antes de matarlo — arreglado con `finally`.
- Un colgado cortado entre escribir `hang.pid` y su primer latido daba `ENOENT` — arreglado: el primer latido se escribe al arrancar, junto al PID. No con el `existsSync` que proponía, que daría por muerto un comando que nunca arrancó.
- El «Límite conocido» de §3 decía «nunca un rojo falso» — arreglado: dice dónde sí puede haberlo.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,07 h del gate de cierre (242 s, patch 0436)
- Inicio: 2026-12-22T09:42Z
- Esfuerzo real: 0,35 h — reloj de la sesión 0,35 h desde 2026-12-22T09:42Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −39 %, sin medir por huecos. La causa venía medida en la petición, con la solución propuesta.
- Coste de sujetos: no aplica
