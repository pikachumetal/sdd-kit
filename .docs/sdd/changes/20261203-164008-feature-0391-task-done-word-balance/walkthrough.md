---
id: 20261203-164008-feature-0391-task-done-word-balance
feature: 0391
title: Walkthrough — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple

## 1. Cambios realizados

- **CLI** (`6fc687a`):
  - `cli/src/spec/words.ts` lee `sin medir` en cualquiera de las dos celdas de la fila (`BudgetRow.unmeasured`).
  - `spec words` avisa de una fila `sin medir` que la rama no cambia, y falla si la cambia.
  - `checkChangedWords` mide solo las filas cuyo recuento cambia frente al merge-base.
  - `baseRef` se mueve desde `spec/verbs.ts`.
  - `cli/src/tasks/done.ts`: `requireWordBudget`, después de `--test-timeout` y antes de los tests. Si una fila no cumple, escribe sus líneas en stderr y la task no se registra (sale con 1).
  - Sin `merge.into` avisa y sigue. Si git falla, para con `git dijo:`.
  - Tests: `cli/test/spec/words.test.ts` y `cli/test/tasks/done.test.ts`. Los de `task done` corren dentro del proceso, con un repo compartido.
- **Plantilla y batería** (`3ce015d`):
  - `spec-template.md` («Topes de palabras») cambia «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words …` con lo previsto escrito y construido…» por «`sdd task done` mide cada fila que cambia la rama y no registra la task si incumple o sigue `sin medir`.». Saldo de `sdd-templates`: −2.
  - La fila CO2P de la batería de `sdd-propose` quita la medida sobre lo escrito. CO2P-C cuenta el párrafo por su cifra, sola (41-43) o sumada a las 52 medidas (93-95).
  - Evidencia: `tests/sdd-templates-0391-smoke.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,44 h — reloj de la sesión 2,42 h desde 2026-12-03T15:28Z, sin 59 min de espera al dev-lead (4 esperas)
- Desviación: −0,06h (−4 %)
- Causa de la desviación: no aplica (|desviación| ≤ 30 %); esperas 15:31Z 8 min, 15:50Z 14 min, 16:13Z 5 min, 16:50Z 32 min
- Compactación: sí, en la Task 2 → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 51.923.082 — claude-opus-5-5 51.923.082
- Tokens de subagentes: 3.529.634 en 6 despachos — Revisor de dominio spec 0391 claude-opus-5-5 664.620 / 3 min; Re-review fix pass final review claude-opus-5-5 614.763 / 2 min; Revisor técnico spec 0391 claude-sonnet-5-5 195.199 / 1 min; Final review — Spec axis claude-opus-5-5 1.287.848 / 3 min; Segunda ronda spec 0391 claude-sonnet-5-5 407.258 / 1 min; Final review — Code axis claude-sonnet-5-5 359.946 / 1 min
- Coste de la sesión: 21,77 $ (hilo 18,11 $ + subagentes 3,66 $)
- Coste de sujetos: 0,60 $ en 1 sujeto sonnet — smoke `co2p` 0,60 $
- Review de spec: 2 revisores y segunda ronda · hallazgos 26, aceptados 21

## 3. Desviaciones del plan

- La decisión 12 decía 19 palabras y saldo −4. En realidad son 21 y −2: el recuento se hizo a mano. Va en «Enmiendas» y el saldo ≤ 0 se cumple.
- La decisión 13 tiene una enmienda aprobada por el dev-lead (opción «1»): CO2P-C acepta también el total 93-95. El humo `co2p-1` escribió la fila con el total contado, y la expresión aprobada solo leía el sumando.

### Decisiones tomadas sin el dev-lead

- Los tests de `task done` corren en proceso (`process.chdir` + `run`), con un repo compartido y una rama por caso — lanzar la CLI por caso tardaba 46 s — si falla, un caso arrastra estado de otro: cada caso parte de `develop` con `checkout -f` y borra el ledger.
- La línea base dio 3 timeouts en `critical-path.test.ts > gitBase` y se atribuyeron a la carga de la máquina, con el fichero solo 32/32 — si se equivoca, es un rojo real de la base. El gate de cierre lo descartó: `cli:test` en verde.
- `done.test.ts` cambia respecto a su copia RED solo en el tipado del bucle que pidió el typecheck — ninguno.
- El paquete de la revisión final excluye `dist/**`, que es la copia construida de `skills/` y `cli/` — si falla, un error del build queda sin revisar. El gate corrió sobre `dist/`.

### Revisión final

- Spec (opus+high) y Código (sonnet+high) sobre `3ce015d`: dos Important (`requireWordBudget` medía desde `process.cwd()` y no desde la raíz; faltaba el test del orden frente a la compactación) y cuatro Minor, arreglados en la pasada de arreglos, juntada en el commit de cierre. Re-revisión (opus+high): los seis resueltos, y un Minor nuevo de espacio arreglado en el cierre.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base origin/develop` → cli:test: corrió 2841/2856 (15 saltados) · kit:test-headless: corrió 864/864 · cli:typecheck: sin errores · 4 min 52 s · sobre `3ce015d`
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base 3ce015de0` → tras la revisión, arreglo de la revisión: cli:test: corrió 2843/2858 (15 saltados) · kit:test-headless: corrió 863/864, rojo en `molds.test.ts > reservas-cap (c1)` (`extract.mjs` salió con 1; solo pasa 2/2, molde de `sdd-archive` que la rama no toca) · cli:typecheck: sin errores

### 4.2 Smoke / tests

- Validación en campo: 2026-12-03 · gate `cli:test` 2841/2856 (15 saltados) y `kit:test-headless` 864/864 sobre `3ce015d`; tras el arreglo, `cli:test` 2843/2858 (15 saltados) y `kit:test-headless` 863/864, con el rojo de `molds.test.ts > reservas-cap (c1)` que solo pasa 2/2 · criterio de hecho con ejecución real · humo `co2p` 1/1 · revisión final Spec y Código sobre `3ce015d`, pasada de arreglos y re-revisión limpia; Minor de espacio revisado en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `task done` con `docs/a.md` en `52 / 60 · saldo ≤ 0` y una task que lo alarga escribe la línea del saldo y no registra la task | ejecución real (repo de prueba, `dist/cli/bin/sdd.js`): `docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0` · `Task 1 NOT recorded: … 1 de 1 filas no cumplen` · sale con 1 · ledger sin `complete`; y suite (`done.test.ts`) | ✅ |
| Fila dentro del tope: líneas por stdout y task registrada | suite (`records a task within the budget`) | ✅ |
| Fila que la rama no cambia: ni se nombra ni para | suite | ✅ |
| Fichero nuevo, carpeta, dos filas con una que falla (`1 de 2`) | suite | ✅ |
| `sin medir` que la rama cambia: desvío y no registra | suite (`done.test.ts`, `words.test.ts`) | ✅ |
| `sin medir` sin cambio: aviso en `spec words` | suite (`words.test.ts`) | ✅ |
| Spec sin filas o sin spec: no mide | suite | ✅ |
| Sin `merge.into`: un aviso y sigue | suite | ✅ |
| Git sin base: `Task <n> NOT recorded: git dijo:` | suite | ✅ |
| La plantilla deja de mandar montar la copia, saldo ≤ 0 | ejecución real: `sdd spec words` → `dist/skills/sdd-templates/: 17950 → 17948 (-2), tope 18010` · humo `co2p` 1/1 | ✅ |

### 4.3 Residuales / deuda generada

- _Ninguno_ de momento.

## 5. Aprendizajes

- El recuento a mano de la frase de la plantilla dio 19 palabras y eran 21: lo que se promete se mide con la CLI, que es lo que hace ahora `task done` → `capabilities/cli-tasks.md` y `cli.md` (delta fusionado)
- Una expresión de batería que lee una previsión acepta el sumando y el total: el sujeto contó bien y escribió 94 = 52 + 42 → `tests/batteries/sdd-propose/battery.md` (CO2P-C, enmienda de la decisión 13)
- Con la máquina cargada, dos tests se pusieron rojos y en solitario pasaban (`critical-path.test.ts > gitBase` en la línea base, `molds.test.ts > reservas-cap (c1)` en el gate del arreglo) → ticket del kit

Retro: búsqueda a ciegas → ticket del kit: el comando del humo que trae el plan (`SCENARIOS="co2p" N=1 node tests/headless/battery.mjs run …`) no lanza nada; `battery.mjs` pide de una en una `BATTERY`, `SPEC_DIR`, `PHASE`, `KIT_DIR`, `RUNS_DIR`, `COST_CAP`, `SUBJECT_CAP` y la pasada en seco, y hicieron falta cinco lanzamientos
Retro: error que cazaría un chequeo → ticket del kit: con la máquina cargada, `critical-path.test.ts > gitBase` (línea base) y `molds.test.ts > reservas-cap (c1)` (gate) se pusieron rojos y en solitario pasaban

## 6. Adendas
