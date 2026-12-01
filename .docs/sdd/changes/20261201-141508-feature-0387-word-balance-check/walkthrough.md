---
id: 20261201-141508-feature-0387-word-balance-check
feature: 0387
title: Walkthrough — Un check mide el saldo de palabras que promete la spec frente a la base
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-01
---

# Walkthrough — Un check mide el saldo de palabras que promete la spec frente a la base

## 1. Cambios realizados

- **CLI** (`2517ff7`, pasada de fix juntada en el cierre): verbo `sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]` en `cli/src/spec/words.ts`, registrado en `cli/src/cli/verbs.ts`. Lee la tabla «Topes de palabras» de la spec y comprueba, por fila, el tope y, con la marca `saldo ≤ 0`, el saldo frente al merge-base de `HEAD` con `<remoto>/<merge.into>` (el remoto, como `sdd merge`; sin remoto, la rama local). Sin tabla, lista el saldo de cada `.md` que cambia y sale con 0. `sectionTable`, `firstLine` (en `retired.ts`) y `byCodeUnits` (en `anchors/words.ts`) se comparten con los verbos hermanos. Tests: `cli/test/spec/words.test.ts` (puros y sin git) y `cli/test/spec/words.slow.test.ts` (repos git: merge-base, remoto, worktree, monorepo, sin tabla, renombrados).
- **Plantilla** (`1ed9e53`): «Topes de palabras» de `spec-template.md` deja de mandar medir a mano y manda correr `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit); las celdas piden `` <`ruta` con tope> `` y «`saldo ≤ 0` si no crece». Saldo de `sdd-templates`: 0.
- **Batería de `sdd-propose`** (`1ed9e53` y el cierre): molde de `co2`/`co2p` con `origin/develop`, `merge.into` y segundo turno; CO2P y CO2P-C alineadas con la plantilla. Evidencia: `tests/sdd-templates-0387-green.md`.
- **`architecture.md`** (en el cierre): la excepción de la plantilla que da la ruta de la CLI, sustituyendo una frase que repetía `operations.md:151` (4.876 → 4.874).
- **Capacidades**: `cli` (un requisito sustituido, tres añadidos, cuatro reglas) y `feature-flow` («La spec mide el margen de palabras de lo que edita»), fusionadas en el cierre.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3,5h
- Esfuerzo real: 1,62 h — reloj de la sesión 1,93 h desde 2026-12-01T14:08Z, sin 19 min de espera al dev-lead (6 esperas)
- Desviación: −1,88 h (−54 %)
- Causa de la desviación: la estimación sumaba spec + plan (1,5 h) a parte y la implementación salió en Native sin vueltas de código; las esperas, 14:10Z 3 min; 14:14Z 0 min; 14:21Z 0 min; 14:32Z 3 min; 15:12Z 1 min; 15:36Z 11 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado (toda la feature)
- Tokens del hilo: 87.818.331 — claude-opus-5-5 87.818.331
- Tokens de subagentes: 10.564.660 en 7 despachos — Final review — Code axis claude-sonnet-5-5 1.771.697 / 3 min; Segunda ronda de review spec 0387 claude-sonnet-5-5 283.614 / 1 min; Final review — Architecture axis claude-opus-5-5 3.201.258 / 4 min; Re-review final 0387 fix pass claude-opus-5-5 1.930.273 / 3 min; Final review — Spec axis claude-opus-5-5 2.616.055 / 6 min; Revisor técnico de la spec 0387 claude-sonnet-5-5 295.827 / 1 min; Revisor de dominio de la spec 0387 claude-sonnet-5-5 465.936 / 1 min
- Coste de la sesión: 33,36 $ (hilo 26,38 $ + subagentes 6,98 $)
- Coste de sujetos: 6,90 $ en 13 sujetos sonnet — `green` 0,61 $; `green2` 1,84 $; `refactor1` 1,16 $; `refactor2` 1,24 $; `refactor3` 2,06 $
- Review de spec: 2 revisores y segunda ronda · hallazgos 30, aceptados 24

## 3. Desviaciones del plan

- Tercera tanda del GREEN, por encima de las dos tandas de REFACTOR del Art. I, con enmienda de la spec (decisiones 4, 13 y 14 y el `MODIFIED` de `feature-flow`): aprobada por el dev-lead («2»).
- Enmiendas tras la revisión final (decisiones 3, 7 y 14): base por `remoteForBranch`, coma tras el tope y CO2P alineada, con el GREEN de `co2p` en 1/2 cerrado con lo medido: aprobadas por el dev-lead («1»).

### Decisiones tomadas sin el dev-lead

- Task 1 — el RED `measures a detached worktree` comparaba out[0] con la línea del saldo, pero 20.950 también pasa  del tope 20.927 y la primera línea es la del tope — paso la aserción a toContain con el mismo literal; el THEN de la  spec no fija la posición — si es incorrecto, nada: el literal y el código siguen comprobados
- Task 1 — el commit de la task lleva dist/cli/ reconstruido (moon run kit:build): el pre-commit (dist.test.ts) lo  exige y el plan no lo nombraba en Ficheros — si es incorrecto, nada: dist/ lo genera el build
- Task 2 — GREEN tanda 1 (0,61 $): co2 y co2p paran en el mensaje de entendimiento que sdd-spec-writing exige antes  de spec.md (feature posterior a la 0326) y no escriben spec-new.md; el molde había envejecido. Fix 1 descubierto:  TURN2 en los pasos co2/co2p que confirma y pide la spec; relanzo como PHASE=green2 — si es incorrecto, el GREEN mide  un segundo turno que la 0326 no tenía
- Task 2 — GREEN tanda 2 (green2, 1,84 $): co2p 0/2, los dos sujetos dicen que `sdd spec words` no está disponible  (lo buscan en el PATH) y miden con wc -w; CO2P-C pasaba en falso por casar con texto escrito. REFACTOR 1: la frase  pasa a «Corre `sdd spec words --artifact <spec.md>`, como `sdd spec retired`, en un worktree…» (apunta a la invocación  que ya da sdd-spec-approval, sin alargar) y CO2P-C exige /sdd\.js"? spec words/ — si es incorrecto, queda el REFACTOR  2 dentro de la previsión
- Task 2 — REFACTOR 1 (refactor1, 1,16 $): co2p 0/2; los sujetos leen la plantilla en spec-writing, buscan kit/bin  y dan sdd por no instalado; spec retired con ruta llega luego, en la aprobación. REFACTOR 2 (último, Art. I): la frase  da la ruta «node <raíz del plugin>/cli/bin/sdd.js spec words …» — si falla, para y decide el dev-lead
- Final — Código M7 bloque «no existe el artefacto» duplicado en dos verbos — por debajo del umbral de tres; se  extrae con el tercero — un tercer verbo lo copiaría
- Final — Código M8 WordsResult con la forma de RetiredResult — dominios distintos, renombrar toca retired sin  ganar nada — ninguno
- Final — Arq M6 el verbo trae el conteo del test del kit (split, .md, sin migraciones) — decisión 9 aprobada; un  proyecto con otro conteo verá cifras distintas, queda en el walkthrough — cifras distintas en un proyecto con otro  test
- Final — Arq M8 `<raíz del plugin>` frente a `${CLAUDE_PLUGIN_ROOT}` — en una plantilla la variable no se  sustituye (architecture.md:125) — ninguno
- Final — Spec M6 «si no crece» frente a «si no puede crecer» — literal aprobado por el dev-lead en la enmienda —  que alguien lo lea más amplio
- Final — declinados de los ejes (comentario de subject.mjs, que nombra una skill y no un documento; --base con  guion; --project-root inexistente con «spawn git ENOENT»; merge-base sin ancestro; mayúsculas de la carpeta en  Windows; ruta con .. en la celda; asimetría disco/base de los .md sin seguimiento) — fuera de la spec o coherentes con  word-budget.test.ts — mensajes poco claros en casos raros
- Final — tras el cierre (ADR 0037) words.slow.test.ts se borra y la medida con git queda sin test; proponer fila  de camino crítico es de una persona — va al ✋ — una regresión de wordsAtBase no la ve nadie
- sin revisar: los arreglos tras la re-revisión, juntados en el cierre — lo que dejó abierto la re-revisión: fila con ruta fuera del repo, salto de línea de `architecture.md:129`, fila `refactor3` de la evidencia, `rowLines` fuera, temporal del test rápido y nota del plan

## 4. Verificación

### 4.1 Builds

- Línea base: `moon run kit:test-headless cli:typecheck cli:test` (sin `--affected`, rama recién creada) → 3 tareas en verde, 2 min 10 s.
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 864/864 · cli:typecheck: corrió · cli:test: corrió 2790/2805 (15 skipped) · 2 min 13 s · sobre 1ed9e53
- Gate tras la pasada de fix: `moon run kit:test-headless cli:typecheck cli:test --affected --base 1ed9e53ef` → kit:test-headless: corrió 864/864 · cli:typecheck: corrió · cli:test: corrió 2797/2812 (15 skipped) · 2 min 2 s · sobre la pasada de fix (juntada en el cierre)
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 23/23 · borrados: `cli/test/spec/words.slow.test.ts` (22 tests `fuera:`, sin fila propuesta en la spec; ADR 0037), suite sobre el árbol borrado: `moon run cli:typecheck cli:test kit:critical-path` → cli:test 2797/2812, kit:critical-path sin `fuera:`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-01 · gate 864/864 y 2797/2812 sobre la pasada de fix (juntada en el cierre) · criterio de hecho con ejecución real sobre `origin/develop` · el verbo sobre esta spec, 2 filas que cumplen · GREEN `co2` 1/1 y `co2p` 1/2, cerrado con lo medido por decisión del dev-lead · revisión final Spec, Código y Arquitectura sobre 1ed9e53, pasada de fix y re-revisión, con 2 abiertos arreglados después, 1 sin revisar (juntados en el cierre)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Criterio de hecho: rama que alarga 13 palabras un documento con tope frente a `origin/develop`, spec con `saldo ≤ 0` | ejecución real: worktree de `origin/develop` con `operations.md` + 13 palabras → `.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20923 → 20936) y la spec promete saldo ≤ 0`, código 1 | ✅ |
| `cli`: la ayuda lista `spec retired\|words` | suite: `--help lista spec words` | ✅ |
| `cli`: contraste de la tabla (tope, saldo, carpeta sin migraciones, filas ilegibles, merge-base, remoto, `--base`, worktree, monorepo) | suite: `words.test.ts` y `words.slow.test.ts` | ✅ |
| `cli`: sin tabla lista lo que cambia (renombrados y borrados incluidos) | suite: `lists changes without a table`, `lists a renamed file on both sides without a table` | ✅ |
| `cli`: errores sin base y sin git | suite: `asks for a base without merge.into`, `reports git failures` | ✅ |
| `cli`: el verbo sobre esta spec | ejecución real: `architecture.md: 4876 → 4874 (-2), tope 4877` y `dist/skills/sdd-templates/: 18004 → 18004 (0), tope 18010` | ✅ |
| `feature-flow`: la fila nombra la ruta y lo previsto sale del verbo | GREEN `co2`/`co2p` (`refactor3`): orden encontrada 2/2; lo previsto medido con la orden antes del gate 0/2 | ⚠️ 1/2 en CO2P, cerrado con lo medido |

### 4.3 Residuales / deuda generada

- Tras el cierre, `words.slow.test.ts` se borra (ADR 0037) y la medida con git (`wordsAtBase`, `listChanges`, `checkWords`) queda sin test: proponer una fila de camino crítico es de una persona.
- Lo previsto no se midió con la orden antes del gate en ningún sujeto (0 de 6): lo dirá el uso en campo.

## 5. Aprendizajes

- Una plantilla que manda correr un verbo de la CLI antes de que cargue una skill con su ruta da la ruta (`<raíz del plugin>/cli/bin/sdd.js`): con el verbo a secas, 0/2 sujetos lo encontraron (lo buscan en el `PATH`) → `architecture.md`, «Las skills invocan la CLI» (excepción de `spec-template.md`).
- Un escenario de batería que pide a `sdd-spec-writing` escribir la spec necesita un segundo turno: desde el mensaje de entendimiento, el sujeto para antes de `spec.md` → el porqué, en el comentario del paso `co2`/`co2p` de `tests/batteries/sdd-propose/subject.mjs`.
- Una fila `tools: /<texto>/` casa también con el texto que el sujeto escribe (una tabla, un `cat`), no solo con la orden que corre: CO2P-C aprobó en falso → la fila pasa a `file:` en `tests/batteries/sdd-propose/battery.md`; un solo caso, va al ticket.
- Nadie corrió la orden sobre lo previsto antes del gate (0 de 6): la plantilla deja la medida para la rama antes del commit → un solo caso, va al ticket; lo dirá el uso.
- La pasada en seco de `battery.mjs` cuenta contra `COST_CAP` los precios ficticios de sus propias tandas en seco (7,50 $ con 3,61 $ reales) → un solo caso, va al ticket.

Retro: documento o skill desmentido → corregido en el propio documento: la plantilla que corre un verbo antes de cargar su skill da la ruta de la CLI (.docs/sdd/steering/architecture.md)
Retro: documento o skill desmentido → el molde de `co2`/`co2p` lleva el segundo turno que el mensaje de entendimiento de `sdd-spec-writing` exige (tests/batteries/sdd-propose/subject.mjs)
Retro: error que cazaría un chequeo → la fila CO2P-C pasa de `tools:` a `file:` sobre la fila de la spec (tests/batteries/sdd-propose/battery.md)

## 6. Adendas
