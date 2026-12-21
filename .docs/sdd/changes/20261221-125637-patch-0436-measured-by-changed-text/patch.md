---
id: 20261221-125637-patch-0436-measured-by-changed-text
task: 0436
title: Patch — `sdd spec measured` lee el párrafo que el Scope reescribe
type: patch
solution: causa raíz
status: done
created: 2026-12-21
branch: patch/0436-measured-by-changed-text
commit: 3ace04532
---

# Patch 0436 — `sdd spec measured` lee el párrafo que el Scope reescribe

Validación: dev-lead — en campo (`validation.mode: field`): el uso real de `sdd spec measured` en el repaso de coherencia de las próximas specs del kit, a través de los tickets de `sdd-feedback`.

## Capacidades

- Modificadas: `cli` — cambia «`sdd spec measured` lista las reglas medidas de las skills y ficheros que la spec toca»: una línea `- Entra:` con un fichero y un «literal» lista las baterías de las skills que nombra el párrafo de ese fichero que contiene el literal

## 1. Síntoma

Fila 0436 y [ticket de la feature 0435](../../field-reports/20261215-091457-feature-0435-spec-writing-own.md) §1: la spec de la 0435 reescribía párrafos de `skills/sdd-spec-writing/SKILL.md`, y `sdd spec measured` solo listó de `sdd-grilling` «El porqué primero». Trece filas de `sdd-grilling` cuyo texto repite `sdd-spec-writing` salieron en dos rondas de review. Segundo caso: [ticket de la feature 0415](../../field-reports/20261210-141449-feature-0415-measured-rules-listing.md) §4, `co9` no salía porque la señal solo leía «Lo que se retira».

Reproducido el 2026-12-21 sobre `develop` (`dcc2cd3a4`) con una spec mínima cuyo Scope dice ``- Entra: `skills/sdd-spec-writing/SKILL.md`, el párrafo «Get them describing» reescrito.``: `sdd spec measured` lista 8 filas, ninguna «Descubrimiento abierto, sin recomendación, hipótesis ni menú» de `tests/batteries/sdd-grilling/battery.md`. Sobre la spec real de la 0435, lo mismo: de `sdd-grilling`, solo «El porqué primero». `co9` sí sale ya sobre la spec de la 0415: lo arregló su enmienda del 2026-12-10 (las líneas `- Entra:` del Scope cuentan).

## 2. Causa raíz

`touchedBy` (`cli/src/spec/measured.ts:67`) arma la señal solo con lo que la spec escribe: rutas, nombres de skill y «literales» de «Lo que se retira» y de las líneas `- Entra:`. Nunca abre el fichero que nombra la línea `- Entra:`, así que el texto del párrafo que se reescribe no entra en la señal. `isCandidate` (`:88`) casa esa señal con `Regla` y `Origen` de cada fila de «Procedencia».

Con la spec mínima, la señal es la ruta `skills/sdd-spec-writing/SKILL.md` (skill `sdd-spec-writing`, sin batería propia) y el literal «Get them describing», que ninguna `Regla` contiene. La fila «Descubrimiento abierto…» no nombra `sdd-spec-writing` ni ese fichero: solo sale «El porqué primero», la única fila de `sdd-grilling` que nombra `sdd-spec-writing`.

Casar el texto del párrafo con las filas palabra a palabra no lo arregla: las `Regla` están en castellano y el párrafo en inglés («keep every question open and free of sample answers»), y no comparten ninguna palabra ni frase. Lo que une el párrafo con la batería es que nombra la skill: «…are `sdd-grilling`'s rules» (`skills/sdd-spec-writing/SKILL.md:62`).

## 3. Fix

- **Fichero(s)**: `cli/src/spec/measured.ts`, `cli/test/spec/measured.test.ts`
- **Cambio**: una línea `- Entra:` que nombra un fichero entre comillas invertidas y un «literal» hace que se lea ese fichero. El párrafo que contiene el literal (líneas seguidas sin una en blanco) aporta las skills que nombra entre comillas invertidas, y cada una lista su batería entera, como si el Scope la nombrara. Sin «literal» no se lee el fichero.
- **Decisiones**:
  - El párrafo nombrado aporta la batería entera de las skills que nombra; no se filtra dentro de ella, porque nada une una fila en castellano con un párrafo en inglés. Con el criterio salen las 19 filas de `sdd-grilling` (en la pregunta del carril dije 17: conté mal), y en la 0435 la review añadió 13 — dev-lead («1», 2026-12-21)
  - Sin «literal» en la línea no se lee el fichero entero: `skills/sdd-spec-writing/SKILL.md` nombra 8 skills, `sdd-propose` entre ellas — dev-lead («1», 2026-12-21)

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 951/951 · cli:typecheck: corrió · cli:test: corrió 3105/3120 (15 skipped). Total: 242 s.

Validación en campo: 2026-12-21 · THEN «con una spec cuyo Scope reescribe «Get them describing» de `skills/sdd-spec-writing/SKILL.md`, `sdd spec measured` lista «Descubrimiento abierto, sin recomendación, hipótesis ni menú» de `sdd-grilling`»: ejecución real sobre el repo con `dist/` de `3ace04532` (caso 3) y test «lists the batteries of the skills the paragraph names…» · `co9` de la 0415 sale: ejecución real (caso 4) · gate de cierre en verde · no probado: una spec real nueva que nombre el párrafo con «literal» en su Scope; lo prueba el próximo repaso de coherencia de una spec del kit, a través de `sdd-feedback`.

- Fila propuesta: ninguna: el test es de `cli:test` (unitario), fuera del alcance del camino crítico
- Tests de feature: `moon run kit:critical-path -- --extras --run` → «sin tests de feature» · borrados: ninguno

RED antes del fix: `pnpm exec vitest run test/spec/measured.test.ts` (en `cli/`) → «Tests 1 failed | 31 passed (32)»; falla «lists the batteries of the skills the paragraph names…» con `"sin reglas medidas candidatas"` en vez de las dos filas de `sdd-grilling`. «does not read the file without a «» literal» pasaba ya: es el control.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `pnpm exec vitest run test/spec/` (en `cli/`) | ✅ Test Files 4 passed (4) · Tests 98 passed (98) |
| 2 | `pnpm exec tsc --noEmit -p .` (en `cli/`) | ✅ sale con 0 |
| 3 | Criterio, sobre el repo real tras `moon run kit:build`: `node dist/cli/bin/sdd.js spec measured` con la spec mínima de §1 | ✅ `sdd-grilling · interviewer (E6); g2, g5, g8 · «Descubrimiento abierto, sin recomendación, hipótesis ni menú; …»`, entre las 19 filas de `sdd-grilling` (27 líneas en total; antes, 8) |
| 4 | No regresión `co9`: lo mismo sobre la spec de la 0415 | ✅ `co9` sale (1 línea) |
| 5 | La spec real de la 0435, cuyo Scope no da un «literal» del párrafo | igual que antes (9 líneas): sin literal no se lee el fichero, decisión del dev-lead |

Revisor (sonnet, effort medium): causa raíz, fix y test correctos; ningún Crítico ni Importante.

- Menor, `measured.ts` (`readText`): una ruta con `../` en la línea `- Entra:` leía fuera de `--project-root`. **Arreglado**: no se lee una ruta absoluta ni una que sale de la raíz. Lo cubre el test «does not read a file outside the project root», que falló sin la guarda («Tests 1 failed | 32 passed (33)») y pasa con ella.

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,07 h del gate de cierre (260 s, patch 0442)
- Inicio: 2026-12-21T12:56Z
- Esfuerzo real: 0,22 h — reloj de la sesión 0,22 h desde 2026-12-21T12:56Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −63 %, sin medir por huecos. La reproducción de los dos casos y la pregunta al dev-lead sobre cómo casar el texto se hicieron antes del Inicio, en `sdd-propose`, y no entran en el reloj; el fix es una función de una docena de líneas.
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `cli`

#### MODIFIED — `sdd spec measured` lista las reglas medidas de las skills y ficheros que la spec toca

- GIVEN una spec cuya «Lo que se retira o cambia de forma» nombra `skills/sdd-validate/SKILL.md` y `skills/sdd-templates/templates/spec-template.md`; la batería `tests/batteries/sdd-verify/battery.md` con una fila de «Procedencia de las reglas» cuya `Regla` nombra `sdd-validate` y otra que no nombra nada tocado; la batería `tests/batteries/sdd-validate/battery.md` con dos filas; y en `tests/batteries/sdd-propose/battery.md` una fila cuya `Origen` nombra solo `` `spec-template.md` `` (ningún nombre de skill tocada)
- WHEN se ejecuta `node sdd.js spec measured --artifact <spec.md>`
- THEN escribe, agrupadas por batería y ordenadas por batería y escenario, la fila de `sdd-verify` que nombra `sdd-validate`, las dos filas de `sdd-validate` (su batería es la de una skill tocada) y la fila de `sdd-propose` que cita `spec-template.md`, cada una con batería, escenarios y el texto de la regla, y sale con 0
- AND la fila de `sdd-verify` que no nombra nada tocado no sale
- AND la pertenencia a la batería de una skill tocada basta para listar una fila, nombre nada tocado o no
- AND una fila casa por un token de fichero (basename, ruta o glob) de `Regla` u `Origen`, no por la prosa que lo rodea
- AND una línea `- Entra:` del Scope cuenta como «Lo que se retira»: con «What is retired or changes form» entre «» lista la fila cuya `Regla` lo contiene; con `` `sdd-validate` `` (y `skills/sdd-validate/` en la raíz) lista la batería de `sdd-validate`; con `` `skills/x/guide.md` `` lista una fila cuyo `Origen` cita `` `guide.md` ``
- AND una línea `- Entra:` con `` `skills/sdd-spec-writing/SKILL.md` `` y «Get them describing» lee ese fichero de la raíz: el párrafo que contiene el literal (líneas seguidas sin una en blanco) nombra `` `sdd-grilling` ``, y se lista la batería de `sdd-grilling`; la de una skill que solo nombra otro párrafo no sale, y sin «literal» en la línea, o con una ruta absoluta o fuera de la raíz, el fichero no se lee
- AND lo que nombra una línea `- No entra:` no lista nada
