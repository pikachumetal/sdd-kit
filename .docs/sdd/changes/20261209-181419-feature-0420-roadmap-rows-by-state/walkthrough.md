---
id: 20261209-181419-feature-0420-roadmap-rows-by-state
feature: 0420
title: Walkthrough — Cada fila del roadmap vive en la sección de su estado y en orden fijo
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Cada fila del roadmap vive en la sección de su estado y en orden fijo

## 1. Cambios realizados

- **CLI — orden del roadmap** (`cli/src/roadmap/`):
  - `sort.ts` (nuevo): función pura `sortRoadmap(lines)` más los helpers `canonicalState`, `ownerOf`, `targetKind`, `orderedRows` y las constantes `NOW_ORDER`/`LATER_ORDER`. Reclasifica cada fila a la sección de su estado y ordena Now (✅, 🧪, 🔄, ⏳; dentro de cada estado, las filas de cada persona juntas por orden de primera aparición, las sin persona al final) y Later (⏳ antes de ⏸️), estable e idempotente; aborta sin reescribir ante un roadmap mal formado (estado no reconocido, sección ausente, cabecera o nº de celdas malo) remitiendo a `sdd roadmap check`. Commits 3564aa808 (Task 1), e3247708d (pasada de fix).
  - `verbs.ts` + `cli/src/cli/verbs.ts`: verbo `sdd roadmap sort ROADMAP.md --project-root <raíz>`, reescribe en sitio, exit 0; rechaza un basename que no es `ROADMAP.md`. Commit 3564aa808.
  - `now-next-later.ts`: checks nuevos de sección-estado (una ✅/🧪/🔄 en Next da «va en Now», una ⏸️ en Now/Next «va en Later») y de orden (Now por comparación con `sortRoadmap` —fuente única del orden—, Later por `LATER_ORDER`), con los textos literales del Delta. Commit 54a326efd (Task 2).
  - `publish.ts`: `roadmap publish` ordena `ROADMAP.md` (por basename) dentro del cerrojo de merge antes de commitear; si `sort` aborta, falla y no commitea. Commit 954eb44 (Task 3).
- **Skills, plantilla y migración** (Task 4, commits 043af2b94, 9d5d4e4c9):
  - `skills/sdd-templates/templates/now-next-later-template.md`: el orden por estado y persona sustituye «La prioridad es el orden de las filas» y la colocación por sección reemplaza «Later solo admite ⏳ y ⏸️».
  - `skills/sdd-archive/references/records.md`: §Roadmap añade correr `sdd roadmap sort` tras marcar la celda (conservando los literales a1/A6, a9, a2/P1, sp1).
  - `skills/sdd-roadmap/SKILL.md`: «Reorder or change» pasa al orden por estado y persona y nombra `sdd roadmap sort`; se retira el aviso «release section/version in Now» (duplicado de §Prepare a release y la plantilla).
  - `skills/sdd-upgrade/references/migrations/v3.1.0.md` (nuevo): corre `sdd roadmap sort ROADMAP.md`; si aborta, para y remite a `sdd roadmap check`. Nº de versión por confirmar en el corte de la release.
  - `ROADMAP.md` del repo reordenado con el verbo nuevo (dogfood, R3).
- **Baterías** (Task 5, commits 3e634d9d5, 41b8b71f7): en `a9` de `sdd-archive` la 0010 nace `⏳` en Next con su rama abierta (`onlyRow0010(true)`, solo en `reservas-300`) y el cierre la lleva a Now con `sort`; en `wn3` de `sdd-roadmap` la 0019 pasa a `⏳ Ana` y queda primera tras `sort`. La medida A/B, en campo.
- **Molde `salas3-current` de `sdd-upgrade`** (Task 6, commits a546a187b, ac4ef6426): toma la versión del kit con `putKitMarker`; con la migración `v3.1.0` se quedaba en 3.0.6 y `molds.test.ts` daba rojo.
- **Tests de feature borrados** (85f71ca22): los tres de `publish` ordena, que `kit:critical-path` da `fuera:`.
- **Capacidad** `roadmap`: `sdd capability merge` aplicó el delta (4 ADDED, 1 MODIFIED, 5 «Reglas de la capacidad» sustituidas). Sin commitear; lo integra el cierre.
- Filas de deuda que salda la 0420: ninguna (brief «Salda: —»).

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3.5h
- Esfuerzo real: 3,98 h — reloj de 2 sesiones 17,71 h desde 2026-12-09T17:09Z, sin 824 min de espera al dev-lead (4 esperas)
- Desviación: +0,48 h (+14 %)
- Causa de la desviación: dentro de ±30 %; la Task 5 (fix de la validación, a9 y wn3) no estaba en la estimación.
- Compactación: sí, en la Task 4 → Native; sí, en la Task 5 → Native
- Modelo del hilo: Opus 4.8, effort no registrado (spec, plan, Tasks 1-4 y validación) → Opus 5.5, effort no registrado (Task 5 y cierre)
- Tokens del hilo: 83.591.035 — claude-opus-4-8 73.807.349; claude-opus-5-5 9.783.686
- Tokens de subagentes: 4.688.095 en 7 despachos — Re-revisión Task 5 feature 0420 claude-sonnet-5-5 1.841.665 / 4 min; Review spec técnica claude-sonnet-5-5 133.107 / 1 min; Review spec ronda 2 claude-sonnet-5-5 601.459 / 1 min; Review spec dominio claude-sonnet-5-5 505.456 / 1 min; Revisión final — eje Spec claude-opus-4-8 875.328 / 6 min; Revisión final — eje Código claude-sonnet-5-5 508.284 / 2 min; Re-revisión pasada de fix 0420 claude-opus-4-8 222.796 / 2 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-4-8); la sesión de revisión final midió 16,22 $ aparte
- Coste de sujetos: no aplica (A/B de a9 y wn3 en campo)
- Review de spec: 2 revisores y una segunda ronda · hallazgos 30, aceptados 28 → review.md

## 3. Desviaciones del plan

- **Baterías a9 (`sdd-archive`) y wn3 (`sdd-roadmap`) sin revisar/ampliar** — el Scope de la spec (`spec.md:65`) y la decisión 12 (`spec.md:48`) las ponían «Entra», y el plan §4 (líneas 281, 284) las marca ✓, pero la ejecución no las tocó (ruling R6, por `validation.mode: field`: las baterías son evidencia de campo, no un fichero de la task; el comportamiento queda cubierto por tests unitarios). Era una **desviación del Scope escrito**; el dev-lead eligió, el 2026-12-10, «a»: editarlas en rama y dejar la medida A/B en campo. Lo hizo la Task 5, sin enmienda de spec; su re-revisión cazó que `onlyRow0010` también montaba los moldes de rc1, rc2 y rn1 (RN4 habría fallado siempre) y se arregló con un parámetro que solo usa `a9`.

### Decisiones tomadas sin el dev-lead

- **R4 — `ownerOf` lee `→ <ids>` como persona**: fiel a la decisión 1 de la spec (texto tras el prefijo de emoji simple = persona). En pie; el efecto es orden cosmético de filas ✅ hechas. Posible enmienda de la decisión 1, elevada al dev-lead. Coste si está mal: reordena filas hechas de forma inesperada.
- **Minors del eje Código no arreglados** (ciclo de módulos `sort.ts`↔`now-next-later.ts`, duplicación bajo umbral del bloque read/sort/write, `ENOENT` crudo en `sort`, builder de roadmap repetido en tests, nits, test de migración por cadenas): en pie, sin efecto para quien usa la herramienta; romper el ciclo movería `HEADER`/`kindOf` (6 ficheros) para un acoplamiento intencional (fuente única del orden, R1).
- **R1** — el check de orden de Now compara con el comparador de `sort.ts` sobre las filas en su sección, no con el bloque entero — para no contar dos veces las recolocadas (decisión 10) — coste: la línea del fallo podría salir mal con una fila a la vez fuera de sección y desordenada.
- **R2** — la tabla «Reglas medidas que se mueven» de la spec va vacía, con prosa — ninguna regla medida cambia de fichero — coste: menos traza explícita.
- **R3** — el `ROADMAP.md` del repo se reordenó con `sort` en el commit de la Task 2 (dogfood) — coste: ninguno real.
- **R5** — el test de `publish` compara sin el salto final, que quita el helper `git()` — coste: ninguno.
- **R6** — no se editaron a9 ni wn3 en la Task 4 — validación en campo — coste: la revisión lo dio por desviación y el dev-lead la cerró con la Task 5.
- **R7** — la migración se llama `v3.1.0`; `plugin.json` sigue en 3.0.6 hasta el corte — coste: renombrar fichero y marcador si la release sale con otro número.
- **R8** — la tabla «Topes de palabras» se rellenó con lo medido (roadmap 3156/3630 saldo 0, archive 8001/8251 −6, templates 17932/18010 saldo 0) — la spec difería la medida — coste: re-medir en una reedición.
- **R9** — la enumeración del orden vive en el mensaje del checker y se retiró de `sdd-roadmap` el aviso «release section/version in Now», duplicado — saldo ≤ 0 — coste: ese aviso sale del flujo de reunión, sigue en §Prepare a release y la plantilla.
- **Task 5** — base movida en `ROADMAP.md` y en la batería de `sdd-archive`, sin solape con las líneas de la task — coste: conflicto en el merge de sincronización.
- **Task 5** — R4 sin respuesta del dev-lead: queda como está; la 0019 `⏳ Ana` es la fila con persona de wn3 — coste: otra fila si el dev-lead la quería distinta.
- **Compactación** en las Tasks 4 y 5: se siguió con Native.
- **Task 6** — el rojo de `molds.test.ts` (`salas3-current`) era de la rama: la sesión de revisión lo dio por flaky en el gate y lo destapó la suite tras el merge de sincronización — coste: ninguno, arreglado.
- **Task 6** — «Camino crítico» (llegó con la base, patch 0412) corrió tras el cierre y el merge de sincronización; el borrado de los tests `fuera:` va en su propio commit — coste: el borrado no está en el commit de cierre.

✋ sin revisar: ac4ef6426 — `salas3-current` usa `putKitMarker` en vez del literal `3.1.0`; aplica la propuesta del revisor de la Task 6.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (sesión de revisión, 238 s) → kit:test-headless: corrió, 1 rojo por carga de la máquina, verde aislado · cli:typecheck: corrió, exit 0 · cli:test: corrió 2934/2951, 1 rojo por carga, verde aislado · sobre 5f3e4a065. Tras los fixes, el pre-commit de 41b8b71f7 corrió `cli:typecheck` y `cli:test` enteras: 2948 passed, 16 skipped; `kit:roadmap` «Roadmap válido».
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 3 passed, 5 skipped · borrados:
  - roadmap/publish.slow.test.ts › sdd roadmap publish ordena ROADMAP.md › ordena ROADMAP.md antes de commitear, dejando commit y árbol iguales
  - roadmap/publish.slow.test.ts › sdd roadmap publish ordena ROADMAP.md › no ordena nada cuando los ficheros publicados no incluyen ROADMAP.md
  - roadmap/publish.slow.test.ts › sdd roadmap publish ordena ROADMAP.md › falla sin commitear si sort aborta por un estado no reconocido

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · tests de `sort`, `check`, `publish` y la migración en verde (2948/2964, 16 skipped) · script caminado con ejecución real (check antes → fallos de sección y orden, exit 1; `sort` exit 0; check después «Roadmap válido»; idempotente; estado no reconocido aborta sin reescribir) · revisión final Spec opus+high y Código sonnet+high sobre 5f3e4a065, re-revisiones limpias hasta 41b8b71f7. El uso real y las A/B de `a9` y `wn3` los miden los tickets de `sdd-feedback`.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Fila fuera de la sección de su estado → «va en Now» / «va en Later» | ejecución real + suite (`now-next-later.test.ts`) | verificado por el agente |
| Now desordenada → un fallo en la primera fila que se mueve; Later ⏳ antes de ⏸️ | ejecución real + suite | verificado por el agente |
| `sort` recoloca y ordena (desempate, persona agrupada, idempotente, aborta sin reescribir) | ejecución real + suite (`sort.test.ts`) | verificado por el agente |
| `publish` ordena `ROADMAP.md` antes de commitear; commit = árbol | suite (`publish.slow.test.ts`) | verificado por el agente |
| Al cerrar, la fila queda en Now en el sitio que le da `sort` | suite (migración) y molde de `a9`; A/B en campo | verificado por el agente en rama; sujetos, en campo |

### 4.3 Residuales / deuda generada

- Rojos del gate por carga de la máquina (~20 `claude.exe` concurrentes): ya cubiertos por la deuda 0400/0408; van al ticket. Uno de ellos, `molds.test.ts` (`salas3-current`), era de la rama: Task 6.
- A/B de `a9` y `wn3` sin medir: validación en campo.

## 5. Aprendizajes

- `rewrite` perdía en silencio una fila movida cuando su región quedaba con `start == lines.length` (Later vacío como última línea sin salto final): un bucle que avanza mientras `index < lines.length` nunca alcanza una región que empieza en el final; hay que volcar las regiones pendientes tras el bucle. Lo cazó el eje Código de la revisión final, no la suite (el caso no tenía test). Aprendizaje para los `*.test.ts` de `sort`: el borde «sin salto final» merece su caso. → `cli/test/roadmap/sort.test.ts` («sortRoadmap no pierde una fila movida a un Later vacío al final del fichero»).
- La fuente única del orden (el check de Now compara con `sortRoadmap`) evita que check y sort diverjan; la revisión lo confirmó como acierto (R1 del plan). → `capabilities/roadmap.md` («Now se ordena por estado y por persona…», por el delta).
- Un helper de molde que comparten varios escenarios (`onlyRow0010`: a9, rc1, rc2, rn1) no se cambia para uno solo: se parametriza. Lo cazó la re-revisión de la Task 5, no la suite (las baterías no corren en el gate). Un solo caso → ticket del kit.

Retro: documento o skill desmentido → ticket del kit: `sdd ledger rulings` solo sacó 6 de las 15 líneas `Ruling` del ledger (deja fuera las `Ruling R<n>:`), y `sdd-implement-native` «Finish» dice que pegar su salida basta.
Retro: error que cazaría un chequeo → ticket del kit: el cambio de `onlyRow0010` rompía RN4 de `rn1` y la suite siguió en verde; nada monta los moldes de las baterías ni prueba sus regex de rúbrica en el gate.
