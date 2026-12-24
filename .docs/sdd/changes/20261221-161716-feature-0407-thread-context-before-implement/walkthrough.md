---
id: 20261221-161716-feature-0407-thread-context-before-implement
feature: 0407
title: Walkthrough — Spike: qué llena el contexto del hilo antes de implementar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-21
---

# Walkthrough — Spike: qué llena el contexto del hilo antes de implementar

## 1. Cambios realizados

- `context.mjs` y `out/context.md` (Task 1, `78769fd`; retocado en la pasada de fix, juntada en el commit de cierre). Lee los transcripts de siete features cerradas (lite 0411 y 0416, full 0405 y 0420, patch 0436 y 0442, spike 0441) y reparte, en cada respuesta, lo que crece el contexto entre los bloques que entraron en ella. Da tablas por feature, por clase y carril, por pieza, de candidatas a leerse por índice, por grupo de recorte y de coste por carril. Reutiliza `readSession`, `phaseStarts` y `readPrices` de `cli/src/session`.
- `research.md` (Task 2, `516fda0`; retocado en el commit de cierre).
  - El arranque es fijo: 68–70 k en las siete. Hasta la implementación entran 115 k de mediana, de 19 k en un patch a 296 k en una full.
  - Releer hasta el cierre lo que entra cuesta 3,25 $ de mediana por feature.
  - Leer por índice ahorraría como mucho 0,94 $ por feature (29 %), y ninguna candidata llega sola a 0,5 $.
  - Salen cuatro filas: R1–R4 → 0445–0448.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,8 h (más 0,3 h de revisión: 1,1 h)
- Esfuerzo real: 0,60 h — reloj de la sesión 0,80 h desde 2026-12-21T16:03Z, sin 12 min de espera al dev-lead (3 esperas)
- Desviación: −0,50 h (−45 %) frente a 1,1 h
- Causa de la desviación: sin medir
- Compactación: sí, en la pasada de fix de la revisión final → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 26.865.981 — claude-opus-5-5 26.865.981
- Tokens de subagentes: 6.271.511 en 2 despachos — Final review Spec axis 0407 claude-opus-5-5 3.587.126 / 7 min; Re-review fix pass 0407 claude-opus-5-5 2.684.385 / 4 min
- Coste de la sesión: 15,14 $ (hilo 11,35 $ + subagentes 3,79 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- `context.mjs` añade tablas que el plan no nombraba: el coste y el ahorro por feature, los grupos de recorte y el coste por carril, que sostienen las filas `R`.
- La revisión final cambió el hilo de cada feature: solo cuenta la sesión de su primer turno, porque 0411, 0416 y 0420 tenían una sesión paralela en el mismo worktree. Las cifras de coste y ahorro bajaron (de 3,94 a 3,25 $ y de 1,14 a 0,94 $), y el orden de R1–R4 no cambió.

### Decisiones tomadas sin el dev-lead

- Worktree ya existente, `pnpm install` hecho y línea base sin correr: el spike solo toca `.docs/` — si algo de `cli/` estuviera roto en la base, lo vería la gate de cierre.
- `branchHistory` de `phases.mjs` no está exportada, así que `context.mjs` saca los commits de la rama con su propio `git log` (tras la revisión, sin `--first-parent`) — si me equivoco, el inicio de la implementación difiere del de la 0383.
- Las salidas de orden se agrupan con una `shellKey` propia y no con la de `orders.mjs` de la 0441 — si me equivoco, alguna orden agrupa distinto; no cambia tokens ni dólares.
- Las rutas de `changes/` se agrupan como `changes/<propia>/` o `changes/<otra>/` — si me equivoco, se pierde qué feature ajena se leía.
- Solo los `attachment` que llegan al modelo cuentan como arnés — si me equivoco, el arnés queda corto.
- El razonamiento llega vacío en los transcripts y su parte se reparte entre los demás bloques del paso — si me equivoco, «escrito por el hilo» queda corto.
- Columnas y tablas de más para sostener las filas `R` — si me equivoco, solo son columnas más.
- En la 0420, `ROADMAP.md` y `capabilities/roadmap.md` son el objeto de la feature y no cuentan para R4 — si me equivoco, R4 ahorra 0,72 $ más en la 0420.
- `responsesOf` partida en dos funciones para no pasar de 20 líneas — si me equivoco, una función queda en el umbral.
- `WORKTREES` fijo a `D:/code/.worktrees/sdd-kit` (la decisión 9 limita la medida a esta máquina) — en otra máquina no encuentra la muestra.
- `capabilityIndex` lee `capabilities/` de hoy, no del día de la feature — mueve decimales del ahorro.
- `priceOf` cobra como Opus 5.5 un modelo sin precio — en esta muestra no cambia nada.
- Un fichero no `.md` con líneas «# » podría salir como candidata — en la muestra no pasa.
- Sin verificar, porque la muestra no tiene casos: una skill cargada desde la caché, el camino † y el ajuste de una sesión retomada — una muestra con esos casos necesita mirarlos.
- `compactionsOf` toma las compactaciones de todos los ficheros, no solo del hilo — en la muestra las siete son del hilo; en otra, una compactación paralela cortaría relecturas.
- El origen de una skill es «caché» para cualquier ruta que no sea `dist/`, y se toma el merge más reciente si una rama se fusiona dos veces — ningún caso en la muestra.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: saltada (la rama solo toca `.docs/` y `*.md`) · cli:typecheck: saltada (ídem) · cli:test: saltada (ídem) · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-12-21 · `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs` → `features: 7 · cuadre: 0 diferencias > 1 % · compactadas en la ventana: 0 · respuestas sin reparto: 0 · <synthetic>: 0`. Cada objetivo de `research.md` §2 tiene su fila con evidencia en `out/context.md`. No probado: una skill cargada desde la caché, una compactación dentro de la ventana y una sesión retomada, porque la muestra no tiene ningún caso.

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — piezas por feature con tokens, minutos y dólares, cuadre a ±1 % | ejecución real | 7 features, 0 diferencias, 0 respuestas sin reparto |
| O2 — agregado por pieza y clase, con n, medianas y carril | ejecución real | 6 clases por carril; 62 piezas cubren el 90 % |
| O3 — candidatas ordenadas por ahorro, cada salida como fila `R` | ejecución real | 26 candidatas, 5 grupos; R1–R4 → 0445–0448 |

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `516fda0`: 2 Important y 8 Minor, todos arreglados en la pasada de fix, juntada en el commit de cierre. Re-revisión (`sdd-kit:effort-high` + opus): los 10 resueltos y 3 Minor nuevos; 2 arreglados en el cierre (revisado en el hilo: `research.md`, 2 líneas) y 1 con ruling.

### 4.3 Residuales / deuda generada

- _Ninguna_: lo que sale va a las filas 0445–0448.

## 5. Aprendizajes

- Para medir un hilo por transcripts, el hilo es la sesión de su primer turno: 3 de 7 worktrees tenían otra sesión paralela que arranca en limpio y no relee lo del hilo → `research.md` §3.4, con `context.mjs` para la próxima medida.
- El cuadre de un reparto por diferencias es exacto por construcción; lo que comprueba la medida es contar lo que no se reparte → `research.md` §3.4.

Retro: documento o skill desmentido → ticket del kit: el paquete de `sdd review brief --re-review` solo trajo el diff de `context.mjs`; el re-revisor sacó a mano con `git diff` el de `research.md` y `out/context.md`, que eran la mitad de la pasada de fix
