---
id: 20261229-105438-feature-0463-closing-remeasure-short-gate
feature: 0463
title: Walkthrough — Spike: volver a medir el cierre de document-manager con la gate corta
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Spike: volver a medir el cierre de document-manager con la gate corta

## 1. Cambios realizados

- `research.md` (Task 1, `eb4bc04c9`; corregida en el commit de cierre). Veredicto: **faltan datos**.
  - La espera por pasada tiene una mediana de 9,9 min (8 pasadas de 8 features). Baja 6,3 min frente a los 16,2 de la 0443 y 2,3 frente a esa muestra recalculada (12,2). La spec pedía 5 frente a las dos.
  - La gate sale antes que la revisión final en las 8 features, y ninguna valida sin gate.
  - El hilo sigue parado 13,7 min de mediana por pasada, porque no toca el código mientras corre la gate.
- `orders.mjs`, con `out/orders.md`, `out/orders-0443.md` y `out/orders-0443-queued.md` (`eb4bc04c9`): la copia de la 0443 con las dos muestras, los avisos `queued_command` y el arreglo del reloj.
- `verdict.mjs` y `out/verdict.md` (`eb4bc04c9`): la mediana contra las dos referencias y la regla de la spec.
- `passes.mjs` y `out/passes.md` (`eb4bc04c9`): el orden de la gate y lo que corre mientras. En el commit de cierre gana `--agents`.
- `gate-steps.mjs` y `out/gate-steps.md` (`eb4bc04c9`): cuánto dura cada paso de la gate. En el commit de cierre gana la tabla por feature.
- `waiting.mjs` y `out/waiting.md` (commit de cierre): la espera si el sondeo de la gate y las pausas del hilo también contaran. Con las dos cosas saldría «ha mejorado».

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,6 h (más 0,3 h de revisión: 0,9 h)
- Esfuerzo real: 1,06 h — reloj de 2 sesiones 1,13 h desde 2026-12-28T16:26Z, sin 5 min de espera al dev-lead (3 esperas)
- Desviación: +0,16 h (+18 %) frente a 0,9 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: sí, tras la Task 1 (en la validación) → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 12.533.118 — claude-opus-5-6 12.533.118
- Tokens de subagentes: 5.580.430 en 3 despachos — Revisión final eje Spec 0463 claude-opus-5-6 1.576.185 / 10 min; Revisión del último arreglo 0463 claude-sonnet-5-6 2.188.321 / 9 min; Re-revisión eje Spec 0463 claude-opus-5-6 1.815.924 / 8 min
- Coste de la sesión: 12,79 $ (hilo 9,06 $ + subagentes 3,73 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- `orders.mjs` cambia en más de lo previsto: el reloj de la CLI y dos formas de lanzar la gate.
- `research.md` lleva dos cuentas que el plan no pedía, «Hilo parado» y la espera por feature. La segunda va rotulada como posterior a las cifras.

### Decisiones tomadas sin el dev-lead

- **`orders.mjs` cuenta las esperas a un proceso como ejecución** — la 0474 cambió `clock.ts` y sin esto la 0443 no da sus 16,2 min — si está mal, falla la calibración.
- **La gate se reconoce también tras un salto de línea y llamando a su script** — sin eso la 0842 y la 1132 salen sin gate — la 0443 no cambia, porque no usa esas formas.
- **Se añaden «Hilo parado», la espera por feature y la tabla de lo que corre durante la gate** — explican el veredicto, que no cambia — si sobran, se borran.
- **`waiting.mjs` se añade después de la re-revisión** — esta avisó de que la definición de la 0443 cuenta como trabajo el sondeo de la gate — el veredicto sigue con la definición aprobada, aunque la lectura más amplia daría «ha mejorado»; si sobra, se borra y §3.1 pierde su segunda tabla.
- **Sin `sdd-tdd`** — en un spike la Evidencia sustituye a los tests RED — si está mal, los scripts quedan solo con la calibración como prueba.

## 4. Verificación

### 4.1 Builds

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: saltada (spike que solo toca su carpeta de `.docs/sdd/changes/`; la decisión es de `sdd-validate`, no del filtro) · cli:test: saltada (lo mismo)

Línea base sobre `bb49006f9`: `moon run cli:typecheck cli:test` → cli:typecheck: salida 0 · cli:test: 3363/3378 (15 saltados), 55 s. El pre-commit (`cli:test-docs`, 1253/1268, 15 saltados) pasa en cada commit.

CI de la rama: cae antes de correr la suite, dos veces sobre `d98fa224a` (`Failed to load plugin from ghcr.io/moonrepo/node_toolchain:1.0.5 registry`, `Not authorized`); `develop` cae igual en `2d355f8fc`, también relanzada. Por la regla 7 de `CLAUDE.md`, en local sobre `d98fa224a`: `moon run kit:test-headless` → 994/994, 2 min 58 s.

### 4.2 Validación

Validación en campo: 2026-12-29 · `sdd task done` relanzó los cuatro scripts desde la raíz: `calibración: 17 pasadas, 16,2 min · recalculada: 22 pasadas, 12,2 min · gate corta: 8 pasadas, 9,9 min · veredicto: faltan datos`, y las tres muestras con `cuadre: 0 diferencias > 1 min · sin dominio: sí`. Las 41 pasadas de la 0443 salen iguales a las publicadas. O1 a O4 tienen su fila y su evidencia en `research.md` §2. Medido con una persona: nada.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `eb4bc04c9`: 2 Important y 7 Minor, todos corregidos en la pasada de fix. Re-revisión (`sdd-kit:effort-high` + opus): los 9 resueltos, y un aviso nuevo, que la definición de espera no ve el sondeo de la gate. Revisión de ese arreglo (`sdd-kit:effort-high` + sonnet): 1 Important, el sondeo en segundo plano, y 3 Minor, corregidos en el commit de cierre. Todo juntado en el cierre.

sin revisar: el último arreglo de `orders.mjs` y `research.md`, dentro del commit de cierre — cuenta también el sondeo en segundo plano. Sus cifras, 14,9 y 17,9, son las que el revisor calculó por su cuenta.

### 4.3 Residuales / deuda generada

- La espera del cierre sigue abierta: R1 de `research.md` pasa a la fila 0486 del roadmap.
- La 1348 y la 1353 quedan sin medir: no hay transcripts de sus ramas en esta máquina.

## 5. Aprendizajes

- Lo medido vive en `research.md`, y lo que propone, en la fila 0486. No hay aprendizajes para los documentos de anclaje.

Retro: documento o skill desmentido → ticket del kit: `sdd ledger ruling --write` falla con «no hay ledger» antes del primer `sdd task done`, aunque la skill pide anotar los rulings durante la task
Retro: error que cazaría un chequeo → ticket del kit: la 0474 cambió `clock.ts` y los scripts de medida ya cerrados que lo importan dejaron de dar sus cifras sin que nada avisara

## 6. Adendas
