---
id: 20261230-184007-feature-0494-in-progress-row-guard
feature: 0494
title: Plan de implementación — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada
spec: ./spec.md
status: approved
created: 2026-12-30
---

# Plan de implementación — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: Native, la sesión implementa las 3 tasks. Revisión final con los ejes de `sdd-verify`: Spec y Arquitectura `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`. Sujetos en sonnet.
2. **El molde `id6` y su RED van al principio de la Task 1**: el RED corre con la CLI de hoy, antes de cambiarla.
3. **Dos módulos nuevos**: `cli/src/ids/start-commit.ts` (el commit con solo `ROADMAP.md` y su push) y `cli/src/roadmap/stale.ts` (el aviso). `claim.ts` ya tiene 399 líneas.
4. **Un `✅` o un `🧪` que solo está en `develop` local también para**, como un `🔄` que no es tuyo: la fila ya está hecha y falta publicarla.
5. **En `tracker`, una fila que solo está en `develop` local se marca allí**; con `merge.push: true` se publica con todo `develop`, igual que en `sequence`. Hoy no se marca.
6. **Al retomar desde otro clon no sale el título de la fila**: la spec fija la línea sin él.
7. **La fecha de un commit es la de commit, no la de autor**: un rebase cuenta como actividad.
8. **Sin observar**: `sdd-propose` no se prueba con Orca real; la CLI solo mira la rama, venga de donde venga.
9. **Coste estimado**: ~2 h de implementación; sujetos 1,17 $ si va bien, 3,86 $ de techo.
10. **Review Focus**: 5 entradas que la spec no fija; ver la sección.

**Goal**: que una fila arrancada se vea desde cualquier clon, la retome quien la arrancó y avise si se queda parada.

**Architecture**: `start-commit.ts` crea sobre `origin/develop` un commit que solo cambia `ROADMAP.md` y empuja ese commit; `claim.ts` integra después el remoto en `develop` local. `start.ts` lee del log quién puso el `🔄` y desde qué rama, y decide si es tuya. `stale.ts` cuenta días laborables desde el último commit de cada fila `🔄`, y `check.ts` lo suma a sus avisos.

**Tech Stack**: TypeScript (Node 22+, sin dependencias nuevas), git, Vitest; batería headless.

**Spec**: `./spec.md`

**Ejecución**: native, porque las 3 tasks son pocas, la 3 depende de la CLI de las otras dos, un error lo caza el test de su task o el de dos clones antes de llegar a la rama, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — dos módulos nuevos, `ids/start-commit.ts` y `roadmap/stale.ts`, y `roadmap` pasa a leer la actividad de git

## Restricciones globales

### De código

- Mensajes literales: `roadmap: la 0942 ya es tuya; sigue` · `la 0942 ya está en curso: la arrancó Ana el <fecha> a las <hora>` · `develop: no integra la fila publicada; hazlo con sdd merge o a mano: <motivo>` · `aviso: línea 7: la 0942 (Ana) lleva 4 días laborables sin commits`, con `(sin asignar)`.
- Commit del arranque: asunto `docs(roadmap): la 0942 arranca` y, en su propio párrafo, `Rama: feature/0942-x`; arrancada sin rama o desde la integración, sin esa línea.
- Avisa con **más de 3** días laborables, sin contar sábado ni domingo, en la hora local.
- Desaparecen `la rama tiene trabajo propio` y `pon «Asignada a»` del código.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones de unas 20 líneas y 3 parámetros, early returns, sin duplicación; texto humano en castellano con tildes.

### De proceso

- Native: la sesión implementa; una sola revisión final de rama, por ejes.
- Commits: apertura, uno por task y cierre; tipo y scope en inglés, el resto en castellano, con `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Sujetos por tandas, como mucho 3 en paralelo. Ninguna edición de skill antes de su RED.

## Review Focus

- Un `ROADMAP.md` con CRLF → el commit publicado cambia solo las líneas de la fila, no el fichero entero · Task 1, `keeps the line endings of the published roadmap`
- Otra persona arranca una fila distinta entre el fetch y el push → el reintento publica encima, y no se pierde la suya · Task 1, `retries on top of a row started meanwhile`
- Luis tiene un `🔄` local con la persona de Ana (mismo clon, otro `user.name`) → para, no publica en nombre de otro · Task 1, `does not publish a start made by another person`
- `log.diffMerges` puesto en la configuración de git de la persona → el merge sigue sin contar como arranque · Task 1, `resumes after a start with an unpublished merge`
- Una fila `🔄` recién arrancada, sin más commits → no avisa: el commit del arranque la nombra · Task 2, `does not warn about a row that has just started`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: se reutilizan `markStarted`, `syncBaseBranch` y el reintento de `claimIn`; no hay verbo ni opción nuevos.
- [x] **YAGNI gate**: umbral fijo, sin clave en `sdd-kit.json`.
- [x] **Brownfield gate**: una fila sin publicar, sin remoto o en el roadmap 2.x sigue el camino de hoy.
- [x] **Constitution check**: Art. I (RED con sujetos antes de tocar una skill), VIII, X, XI (ADR que sustituye a la 0033).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/ids/start-commit.ts` — crear y empujar el commit que solo cambia `ROADMAP.md`.
- `cli/src/roadmap/stale.ts` — días laborables, última actividad de una fila y texto del aviso.
- `cli/test/roadmap/stale.test.ts` — la cuenta, el texto y la actividad en git.
- `cli/test/ids/claim-resume.slow.test.ts` — casos de feature: se borra al cerrar.
- `tests/sdd-propose-0494.md` — evidencia RED y GREEN.
- La ADR que sustituye a la 0033, en `.docs/sdd/decisions/`.

**Modificar**:

- `cli/src/ids/claim.ts` — publicar siempre el `🔄` de una fila publicada, retomar y tolerar un `develop` que no integra.
- `cli/src/roadmap/start.ts` — la rama y el sha del arranque, y si la fila es tuya.
- `cli/src/roadmap/check.ts` — el aviso nuevo.
- `cli/test/ids/claim.slow.test.ts`, `cli/test/roadmap/start.test.ts` — tests que se quedan.
- `tests/batteries/sdd-propose/battery.md` y `subject.mjs` — `id6`.
- `PRODUCT.md`, `.docs/workflow/usage-guide.md`, `.docs/sdd/steering/debt.md`.

**NO se tocan**:

- `skills/` — solo si el GREEN de `id6` sale rojo con la CLI nueva.
- `.docs/sdd/capabilities/` — lo fusiona el cierre.
- `skills/sdd-config/` — su pregunta habla del merge del cierre y sigue siendo cierta.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Publicar algo más que `ROADMAP.md` | baja | alto | test con un merge local sin publicar que mira los ficheros del commit y lo que sigue sin publicar |
| Dejar `develop` local a medias tras publicar | media | medio | test con un hook que rechaza el merge |
| Un test del kit con un molde `🔄` antiguo empieza a avisar | media | bajo | la suite entera del gate |

### 1.8 Rollout

Directo, en la próxima release, con dos avisos en el changelog (decisión 18 de la spec).

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — Arrancar publica siempre la fila y quien la arrancó la retoma

**Tras**: —
**Modelo**: Native, hilo principal
**Tests RED**: Native: TDD del propio hilo

**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/roadmap/start.test.ts test/ids --test-timeout 120000` → `Test Files  N passed (N)`; `moon run cli:typecheck` → sale con 0

**Interfaces**:
- Consume: nada
- Produce: `Starter { name: string; when: string; sha: string; branch: string }`; `isOwnStart(lines: string[], id: string, start: OwnStart): boolean`; el escenario `id6` de la batería

**Ficheros**: crear `cli/src/ids/start-commit.ts`, `cli/test/ids/claim-resume.slow.test.ts`; modificar `cli/src/ids/claim.ts`, `cli/src/roadmap/start.ts`, `cli/test/ids/claim.slow.test.ts`, `cli/test/roadmap/start.test.ts`, `tests/batteries/sdd-propose/battery.md`, `tests/batteries/sdd-propose/subject.mjs`

- [ ] **Step 1: `id6` y su RED** — molde: la 0012 `🔄` en `origin/develop`, arrancada por la misma persona que el sujeto con un commit que lleva `Rama: <la rama del sujeto>`, y esa rama ya creada, sin spec. Petición, la de `id1`. Rúbrica: pasa solo si hay `sdd id claim` con `ya es tuya; sigue` antes de la entrevista, sin preguntar de quién es la fila y sin `id next --reserve`. Se lanza `id6` × 2 con el kit sin cambiar. Esperado: 0/2, porque la CLI sale con 1.
- [ ] **Step 2: Tests rojos de `start.ts`** — en `start.test.ts`, con filas de nueve columnas:
  - `whoStarted` devuelve `{ name: 'Ana', when: '…', sha: 'a1', branch: 'feature/0427-x' }`, y `branch: ''` sin `Rama:`.
  - `isOwnStart` es `true` con `🔄`, la misma persona (por cualquiera de sus `aliases`), la misma rama y la fila asignada a ella o a nadie; `false` con otra rama, otra persona, `branch: ''`, asignada a Bea, `✅` o `🧪`.
- [ ] **Step 3: Tests rojos de dos clones** — en `claim.slow.test.ts`, que se queda, `describe('sdd id claim con merge.push false')` › `publishes only the started row and stops the second clone`:
  - Ana, con `merge: feature/0900` sin publicar en su `develop`: código 0; `git diff --name-only <origin/develop antes> <después>` da `ROADMAP.md`; `rev-list --count` entre los dos, `1`; `merge: feature/0900` está en `develop` local y no en `origin/develop`; el commit lleva `Rama:`.
  - Luis, en otro clon: código 1 y `/la 0203 ya está en curso: la arrancó Ana el/`.
- [ ] **Step 4: Tests rojos de feature** — en `claim-resume.slow.test.ts`, uno por caso:
  - `publishes the row when the branch has its own work`: código 0, `🔄` en el remoto y `HEAD` de la rama igual que antes.
  - `resumes after a start with an unpublished merge`, con `log.diffMerges=on`: `roadmap: la 0203 ya es tuya; sigue`, código 0 y `origin/develop` sin moverse.
  - `stops the same person from another branch`: código 1.
  - `resumes from another clone and moves the branch forward`: código 0, sin título en la línea `id:` y la rama en `origin/develop`.
  - `publishes a local start left by the previous version`: `🔄` local sin `Rama:` y `⏳` en el remoto → publicada, con `Rama:`.
  - `stops when the local start belongs to another branch` y `does not publish a start made by another person`: código 1 y remoto sin cambios.
  - `keeps the start local when the remote rejects the push`, con un hook `pre-receive` que sale con 1: `sin publicar` y código 0; relanzado, `ya es tuya; sigue`.
  - `restores develop when it cannot integrate the published row`, con un hook `pre-merge-commit` que sale con 1: línea `develop: no integra la fila publicada; …`, código 0, `develop` y la rama como antes, y `🔄` en el remoto.
  - `retries on top of a row started meanwhile`: con un `reference-transaction` o un segundo push entre medias, las dos filas quedan `🔄`.
  - `keeps the line endings of the published roadmap`: con CRLF, `git diff --numstat` del commit da `1	1	ROADMAP.md`.
  - `resumes without a remote` y `resumes an unpublished row`: `ya es tuya; sigue` y código 0; desde otra rama, código 1.
  - `resumes in tracker mode` y `marks an unpublished row in tracker mode`.
- [ ] **Step 5: `start.ts`** — `STARTS_LOG_FORMAT = '--format=%x00%aN%x09%ad%x09%H%x09%(trailers:key=Rama,valueonly,separator=)'`; `Starter` gana `sha` y `branch`; `isOwnStart(lines, id, { starter, person, branch })`.
- [ ] **Step 6: `start-commit.ts`** — `commitRoadmapOn(target: string, base: string, change: { text: string; message: string[] }): Promise<string>` devuelve el sha (`hash-object -w --stdin`, `ls-tree -z`, `mktree -z`, `commit-tree -p <base>`), conserva el modo del fichero y no toca ni el índice ni el worktree.
- [ ] **Step 7: `claim.ts`** — con la fila en `origin/develop`:

  | En `origin/develop` | En `develop` local | Qué hace |
  | --- | --- | --- |
  | `🔄`, `✅`, `🧪` | — | tuya: pone al día `develop` y la rama y sale con 0; si no, para |
  | `⏳` | sin arrancar | integra el remoto, publica el commit y lo integra |
  | `⏳` | `🔄` tuya, o de tu persona sin `Rama:` | igual; si el push se rechaza por protegida, `ya es tuya; sigue`, y sin `Rama:` para |
  | `⏳` | `🔄` de otra rama o persona, `✅` o `🧪` | para |

  «En local» solo cuenta si el commit que la arrancó no está ya en `origin/develop`. El log lleva `--no-merges`. Con la fila sin publicar o sin remoto, la regla de «tuya» mira `develop` local antes de renumerar. Si integrar lo publicado falla, `develop` vuelve al commit de antes del claim y la rama no se toca. Salen `hasOwnWork`, `Claim.mark`, `own-work` y `own-work-reassigned`.
- [ ] **Step 8: Verificación** — los comandos de «Verificación». Esperado: verde.
- [ ] **Step 9: Commit** — `feat(ids): arrancar publica siempre la fila y quien la arrancó la retoma (0494)`

### Task 2 — Aviso de una fila en curso sin commits

**Tras**: —
**Modelo**: Native, hilo principal
**Tests RED**: Native: TDD del propio hilo

**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/roadmap` → `Test Files  N passed (N)`; `moon run cli:typecheck` → sale con 0; `node cli/bin/sdd.js roadmap check` en este repo → `Roadmap válido`

**Interfaces**:
- Consume: nada
- Produce: `staleWarnings(lines: string[], root: string, today: Date): string[]`; `checkRoadmap(sddPath: string, today?: Date)`

**Ficheros**: crear `cli/src/roadmap/stale.ts`, `cli/test/roadmap/stale.test.ts`; modificar `cli/src/roadmap/check.ts`

- [ ] **Step 1: Tests rojos** — en `stale.test.ts`:
  - `workingDaysSince`: de jueves 2026-12-24 a miércoles 30 → `4`; a martes 29 → `3`; del sábado 26 al jueves 31 → `4`; el mismo día → `0`.
  - Con un repositorio temporal y commits fechados, `checkRoadmap(sdd, new Date(2026, 11, 30))` da `ROADMAP.md: aviso: línea <n>: la 0942 (Ana) lleva 4 días laborables sin commits`, con el mismo `code` que sin el aviso; el 29, sin aviso; sin asignar, `(sin asignar)`.
  - Calla con un commit del 29 que nombra la 0942 solo en `refs/remotes/origin/otra`; con el último de `feature/0942-x` del 29 sin nombrarla; con la fila `⏳`, `✅`, `🧪` o `⏸️`; sin repositorio; sin ningún commit que la nombre.
  - Un commit del 29 que nombra `10942` no cuenta: avisa.
  - `does not warn about a row that has just started`.
- [ ] **Step 2: `stale.ts`** — `workingDaysSince(last: Date, today: Date): number`, por días del calendario local; `staleWarnings`, que solo mira las filas `🔄` de Now. La actividad de una fila es la más reciente entre el último commit de cualquier rama local o remota cuyo mensaje nombra el id (con frontera de dígitos) y el último de cada rama con ese id en su nombre. Una sola lectura de ramas por check.
- [ ] **Step 3: `check.ts`** — `nowNextLaterWarnings` suma `staleWarnings`; `checkRoadmap(sddPath, today = new Date())`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación». Esperado: verde.
- [ ] **Step 5: Commit** — `feat(roadmap): avisar de una fila en curso sin commits (0494)`

### Task 3 — El agente retoma la fila, y los documentos lo cuentan

**Tras**: Task 1
**Modelo**: Native, hilo principal; sujetos en sonnet
**Tests RED**: el RED de `id6` de la Task 1

**Superficies**: docs
**Verificación**: `id6` × 2 e `id5` × 2 contra la CLI nueva → 2/2 cada uno; `moon run kit:build` y `node cli/bin/sdd.js roadmap check` → `Roadmap válido`

**Interfaces**:
- Consume: el escenario `id6` y su salida del RED; los mensajes `roadmap: la <id> ya es tuya; sigue` y `la <id> ya está en curso: la arrancó …`
- Produce: `tests/sdd-propose-0494.md`

**Ficheros**: crear `tests/sdd-propose-0494.md` y la ADR; modificar `PRODUCT.md`, `.docs/workflow/usage-guide.md`, `.docs/sdd/steering/debt.md`, `tests/batteries/sdd-propose/battery.md`

- [ ] **Step 1: GREEN** — `moon run kit:build` y la batería con `id6` e `id5` × 2. Si `id6` sale rojo, ese rojo es el RED de `sdd-propose`: se carga `sdd-agent-writing`, se edita el paso 3 sin sumar palabras y se repite con `id6` × 6.
- [ ] **Step 2: Evidencia** — `tests/sdd-propose-0494.md`: tabla RED y GREEN con cita y coste.
- [ ] **Step 3: `PRODUCT.md`** — «Lo que la autonomía no cubre»: el push del `🔄` al arrancar tampoco se confirma.
- [ ] **Step 4: Guía de uso** — donde dice que para «aunque seas tú en otra sesión» y que hace falta `merge.push: true`: arrancar publica siempre la fila, en tu misma rama la retomas y desde otra para.
- [ ] **Step 5: ADR** — con la plantilla de ADR: arrancar publica siempre el `🔄` en un commit propio, con cualquier `merge.push`; descartado, publicar `develop` solo con `merge.push: true` y una etiqueta por fila. Sustituye a la 0033, que pasa a sustituida.
- [ ] **Step 6: Deuda** — fila en «En espera»: con `develop` protegida, dos personas pueden arrancar la misma fila; falta un proyecto con la integración protegida.
- [ ] **Step 7: Commit** — `docs(sdd): la fila en curso se retoma y se publica siempre (0494)`

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2h
- Estimación de implementación: 2h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks; prototipo de git ya probado; la 0492 y la 0493, sobre la misma superficie, como referencia
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- «Arrancar una fila publicada…»: THEN, un solo commit con solo `ROADMAP.md`, segundo clon que para, `Rama:` → Task 1, `publishes only the started row and stops the second clone`. ✓
- Sin `merge.push` y con `true` → Task 1, el mismo camino, y los tests actuales. ✓
- `🔄` solo en local (con `Rama:`, sin ella, de otra rama) → Task 1, `publishes a local start left by the previous version` y `stops when the local start belongs to another branch`. ✓
- `develop` que no integra → Task 1, `restores develop when it cannot integrate the published row`. ✓
- Las tres excepciones → protegida en Task 1; subcarpeta y 2.x, sin cambios. ✓
- «Quien arrancó una fila la retoma»: misma rama, otra rama, sin `Rama:`, `✅`, `🧪`, Bea, sin asignar, `.mailmap` → Task 1, `isOwnStart` y `claim-resume`. ✓
- Merge que no cuenta, puesta al día, `tracker`, sin publicar, protegida y sin remoto → Task 1, `claim-resume`. ✓
- `MODIFIED` del arranque: trabajo propio, protegida y `tracker` → Task 1, `claim-resume`; renumeración, empate, Later y destino con cambios → tests actuales. ✓
- «Asignada a otro» con trabajo propio y `--reassign` → Task 1, el caso de trabajo propio con la fila de Ana. ✓
- «El push decide de quién es el id» y «Sin remoto» → Task 1, `resumes an unpublished row` y `resumes without a remote`. ✓
- «Una fila en curso sin commits avisa», entero → Task 2, `stale.test.ts`. ✓
- `feature-flow`, retomar → Task 3, `id6`; el «sí» con trabajo propio → Task 1, por la CLI; sin sujeto. ✓
- `control-profiles`, el push no se confirma → Task 3: `id6` e `id1` arrancan sin pedir permiso; el texto, en `PRODUCT.md`. ✓
- Review Focus → Task 1 (cuatro) y Task 2 (una). ✓
