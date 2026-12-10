---
id: 20261203-144116-feature-0392-verdict-prose-row-quote
feature: 0392
title: Walkthrough — battery.mjs verdict da por leída una fila en prosa solo con la cita literal del sujeto
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — `battery.mjs verdict` da por leída una fila en prosa solo con la cita literal del sujeto

## 1. Cambios realizados

- `tests/headless/battery.mjs` (`d3263fc`): `verdict` lee `<salida>/readings.txt` (`readingLines`), busca cada cita en la salida del sujeto (`subjectOutput`: su `texts.txt` y los ficheros de `<etiqueta>/`, con los espacios colapsados) y decide por fila en prosa qué sujetos que pasan no tienen cita válida (`quoteState`: forma `<etiqueta> · <fila> · «<cita>»`, 3 palabras o más, cualquier id de una fila combinada). `statedVerdict` da `sin leer: <fila>[ en <etiquetas con +>]` con filas separadas por `; ` y la cola `cítalas en <salida>/readings.txt: …`, o `leídas con cita en …`; `judge` le pasa las etiquetas que pasan y suma las notas `readings.txt no casa en …`. Cabecera actualizada.
- `cli/test/kit/headless/battery.test.ts` (`d3263fc`): 14 tests nuevos en «las citas de readings.txt» (uno por decisión de la spec, el Review Focus y el caso de la 0387), y los 6 `toBe` de `puerta verde` con `; ` y la cola.
- Pasada de fix de la revisión final (juntada en el cierre): la salida del sujeto se une fichero a fichero por un NUL, para que una cita no cruce de uno a otro; notas sin duplicar; un escenario `verde` sin filas en prosa también avisa de sus líneas que no casan; `judge`, `quoteState` y `statedVerdict` bajo los umbrales de Art. X (`passingLabels`, `cachedOutputs`, `readingOf`); 4 tests más, uno con el fs real.
- `.docs/sdd/steering/operations.md` y `cli/test/kit/word-budget.test.ts` (`d3263fc`): la frase de `readings.txt` en «Baterías por skill»; tope 20927 → 20978 (medido 20957).

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2,9h (spec + plan 1,2h, implementación 1h, revisión 0,3h, cierre 0,4h)
- Esfuerzo real: 1,06 h — reloj de la sesión 2,63 h desde 2026-12-03T13:38Z, sin 94 min de espera al dev-lead (3 esperas)
- Desviación: −1,84 h (−63 %)
- Causa de la desviación: las esperas al dev-lead, 13:39Z 1 min; 13:47Z 40 min; 14:32Z 53 min, quedan fuera del esfuerzo; la implementación salió en una task Native sin vueltas de código, y el cierre aún no está medido en la cifra
- Compactación: sí, en la pasada de fix de la revisión final → Native (plan de una task)
- Modelo del hilo: Opus 5.5, effort no registrado (toda la feature)
- Tokens del hilo: 32.724.354 — claude-opus-5-5 32.724.354
- Tokens de subagentes: 3.220.933 en 6 despachos — Revisión final 0392 eje Spec claude-opus-5-5 1.110.084 / 3 min; Revisor spec 0392 ronda 2 claude-sonnet-5-5 385.557 / 1 min; Revisor spec 0392 técnica claude-sonnet-5-5 245.908 / 1 min; Revisor spec 0392 dominio claude-sonnet-5-5 239.836 / 1 min; Revisión final 0392 eje Código claude-sonnet-5-5 664.016 / 2 min; Re-revisión 0392 pasada de fix claude-opus-5-5 575.532 / 2 min
- Coste de la sesión: 13,97 $ (hilo 11,22 $ + subagentes 2,75 $)
- Coste de sujetos: no aplica
- Review de spec: 2 revisores y segunda ronda · hallazgos 27, aceptados 24 (y 1 en parte)

## 3. Desviaciones del plan

- El anuncio preveía 2 tasks y el plan las juntó en una (la nota de `operations.md` describe el entregable de la Task 1).

### Decisiones tomadas sin el dev-lead

- Las decisiones 2 a 12 del ✋ de la spec, aprobadas con ella.
- Un escenario `verde` sin filas en prosa también deja la nota de la decisión 8: la decisión 9 («sin filas en prosa, sigue `verde`») habla del estado — si estaba mal, una línea de más en `readings.txt` da un aviso que nadie pidió.
- Quitado el `replace` del BOM: `trim` ya quita U+FEFF, lo fija su test — si no, la primera línea no casaría y la fila quedaría sin leer, el lado seguro.
- Declinados del eje Código, sin cambio: las aserciones previas siguen la decisión 9; la cita de 3 palabras sin vínculo con la fila es el límite aceptado de la decisión 4; el tope de `operations.md` es el de la decisión 11; los nombres de test con número de feature siguen la convención del fichero.

## 4. Verificación

### 4.1 Builds

- Línea base en `baseline-0392` sobre `d6889ec`: `moon run kit:test-headless cli:typecheck cli:test` → kit:test-headless: corrió 864/864 · cli:test: corrió 2827/2842 (15 skipped) · cli:typecheck: corrió.
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: 1 rojo (timeout de 5 s en `notices.test.ts` > «every skill text is free of source versions», intermitente de `debt.md`, fila «Intermitente…») · cli:typecheck: corrió · kit:test-headless: cortada por moon al fallar cli:test. Tras el rojo en d3263fc, sin arreglo: `pnpm exec vitest run test/kit/notices.test.ts` → 16/16 · `moon run cli:test` → cli:test: corrió 2841/2856 (15 skipped) · `moon run kit:test-headless` → kit:test-headless: corrió 869/878 (no corrió en la pasada roja), 9 rojos de carga en `mold-commands.test.ts`, `molds.test.ts` (g2: `extract.mjs salió con 1`) y `run.test.ts` (timeout de 30 s), ninguno sobre `verdict` · los tres ficheros solos, `SDD_KIT_HEADLESS=1 pnpm exec vitest run test/kit/headless/mold-commands.test.ts test/kit/headless/molds.test.ts test/kit/headless/run.test.ts --test-timeout 120000 --maxWorkers 8` → 503/503 · sobre d3263fc.
- Tras la pasada de fix (juntada en el cierre): `pnpm exec vitest run test/kit/headless/battery.test.ts test/kit/word-budget.test.ts` → 318/318 · pre-commit `cli:test` → 2845/2860 (15 skipped) · cli:typecheck: corrió · `moon run kit:test-headless` → 882/882.
- Revisión final: Spec opus+high, With fixes (2 Minor) · Código sonnet+high, With fixes (1 Important, 6 Minor) · Arquitectura no (plan; sin señales en el diff), sobre d3263fc. Pasada de fix: juntada en el cierre, 9 hallazgos (3 RED→GREEN, 6 con la suite). Re-revisión: d3263fc..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, limpia.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-03 · battery.test.ts 318/318 (22 tests de las citas, uno por decisión, el Review Focus y el caso de la 0387) · kit:test-headless 882/882 · guion recorrido sobre la salida real de la 0387 · revisión final Spec y Código sobre d3263fc, re-revisión limpia sobre la pasada de fix.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Una fila en prosa cuenta leída solo con la cita literal del sujeto | «con la cita literal de cada sujeto en cada fila, leídas con cita»; guion: cita real de `co2p-1` | ✅ |
| Sin cita, la fila sigue `sin leer` | «sin readings.txt…», «una fila citada en parte…», «caso de la 0387»; guion: cita inventada de `co2p-2` → `CO2P en co2p-2` | ✅ |

- Guion recorrido en el hilo: `SCENARIOS=co2p node tests/headless/battery.mjs verdict tests/batteries/sdd-propose/battery.md <copia de refactor3/out de la 0387>` → sin `readings.txt`, `co2p · 2/2 · umbral 2/2 · puerta verde · sin leer: CO2P; L · en …co2p-*.texts.txt · cítalas en …readings.txt: <etiqueta> · <fila> · «<frase>»`; con una cita real de `co2p-1` en CO2P y L y una inventada de `co2p-2` en CO2P, `sin leer: CO2P en co2p-2; L en co2p-2 · … · readings.txt no casa en co2p-2 CO2P`, salida 0.

### 4.3 Residuales / deuda generada

- Ninguno.

## 5. Aprendizajes

- Bajo carga de otras sesiones, `kit:test-headless` dio 9 rojos de entorno en tres ficheros que pasan solos (503/503) → ticket del kit, segundo caso de la fila de `molds.test.ts` bajo carga en `debt.md`.
- Retro: sin señales
