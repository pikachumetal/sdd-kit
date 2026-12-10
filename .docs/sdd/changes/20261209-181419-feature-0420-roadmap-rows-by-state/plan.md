---
id: 20261209-181419-feature-0420-roadmap-rows-by-state
feature: 0420
title: Plan de implementación — Cada fila del roadmap vive en la sección de su estado y en orden fijo
spec: ./spec.md
status: draft
created: 2026-12-09
---

# Plan de implementación — Cada fila del roadmap vive en la sección de su estado y en orden fijo

## Decisiones que he tomado yo — valida estas

1. **Modelo/effort por task**: Native, la sesión implementa las cuatro tasks con el modelo de la sesión (el dev-lead mantuvo Opus al aprobar la spec, opción «Apruebo»; el plan carga el diseño y en Native iría igual de bien en Sonnet effort medium). La revisión final de rama **no** sigue esto: sus ejes van con el modelo de `sdd-verify` —Spec con `sdd-kit:effort-high` + `opus`, Código con `sdd-kit:effort-high` + `sonnet`—.
2. **Ejecución**: Native — cuatro tasks, Task 2 y 3 dependen solo de la interfaz pura `sortRoadmap` de Task 1, un error lo caza el test de su propia task, el coste de un error que llegue a la rama es bajo (herramienta interna con suite), y el plan cabe en un contexto.
3. **Decisión técnica que la spec no fija**: el orden canónico se implementa con dos constantes (`NOW_ORDER = ['✅','🧪','🔄','⏳']`, `LATER_ORDER = ['⏳','⏸️']`) y un sort **estable** (`Array.prototype.sort` lo es en Node ≥ 12); la agrupación por persona se calcula con un índice de primera aparición por (estado, persona) sobre la lista concatenada de candidatas.
4. **Riesgo alto**: que el check de orden y `sort` diverjan; se mitiga haciendo que el check de orden **corra `sort` y compare** (una sola fuente de verdad del orden).
5. **Coste estimado**: ~3–4 h de implementación; sin despacho de subagentes (Native), salvo la revisión final de rama.
6. Review Focus: 3 entradas que la spec no fija del todo, con su comportamiento esperado; ver la sección.

**Goal**: que `sdd roadmap check` falle con una fila fuera de la sección de su estado o con `Now` desordenada, y que `sdd roadmap sort` recoloque y ordene `ROADMAP.md` de una pasada, estable e idempotente.

**Architecture**: una función pura `sortRoadmap(lines)` en `cli/src/roadmap/sort.ts` reclasifica y ordena las filas de `Now`/`Next`/`Later`; el verbo `sdd roadmap sort` la expone, `roadmap publish` la corre antes de commitear, y los checks nuevos de `now-next-later.ts` la reutilizan (el de orden compara su salida).

**Tech Stack**: TypeScript sobre Node (type-stripping, `.prototools`), Vitest, moon; CLI del kit en `cli/src/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son cuatro tasks encadenadas solo por la interfaz pura `sortRoadmap` de Task 1, un error lo caza el test de su task, el coste de un error en la rama es bajo (herramienta interna con suite) y el plan cabe en un contexto. `execution: auto` en `sdd-kit.json`: el handoff recomienda, y recomiendo native. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — `sort.ts` es un fichero más dentro de `cli/src/roadmap/`, sin dependencia nueva en un manifest ni contrato nuevo entre módulos; el verbo sigue el patrón de los demás de `verbs.ts`.

## Restricciones globales

### De código

- Node ≥ el de `.prototools`; TypeScript con type-stripping (sin `enum`, sin `namespace`).
- Mensajes del validador y del verbo, en castellano; las secciones `Now`, `Next`, `Later`, en inglés.
- `STATE_PREFIXES = ['⏳', '🔄', '✅', '🧪 validación diferida a', '⏸️ aparcada:']` (de `tables.ts`): úsalo, no redefinas los prefijos.
- Mensajes de error con la forma vigente `ROADMAP.md: línea <n>: <regla>`, los textos exactos del Delta de la spec.
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code; funciones ~20 líneas, ≤3 params, anidamiento ≤3.

### De proceso

- Política de modelos: el tier más barato que resuelve con calidad; gama media como suelo si hay que interpretar prosa. Ejecución por defecto `auto` (`sdd-kit.json`).
- Commits: tipo/scope en inglés, cuerpo en castellano; `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`; referencian la 0420. Hook de comandos: sin `*` suelto ni tokens `/palabra`.

## Review Focus

- Una fila `🔄 Ana` cuyo texto de persona lleva espacios dobles o un sufijo (`🔄 Ana  `) → la persona se compara con los extremos recortados, de modo que `🔄 Ana` y `🔄 Ana␣` agrupan juntas · Task 1, `sortRoadmap agrupa personas con espacios de extremos recortados`.
- Un `ROADMAP.md` con finales de línea CRLF → `sort` preserva el final de línea y la línea en blanco final; no reescribe fuera de las tablas · Task 1, `sortRoadmap preserva CRLF y el resto del fichero`.
- Una sección `Next` o `Later` que queda sin filas tras recolocar → la tabla conserva cabecera y separador, sin filas, y `check` la da por válida · Task 1, `sortRoadmap deja la tabla vaciada con cabecera y separador`.

---

## Phase -1 — Pre-Implementation Gates

- [ ] **Simplicity gate**: una función pura + un verbo + checks que la reutilizan; no hay forma más simple sin duplicar el orden en el check.
- [ ] **YAGNI gate**: sin abstracciones; el orden canónico son dos constantes.
- [ ] **Brownfield gate**: retrocompatible (añade checks y un verbo; `sort` solo reordena); respeta el patrón de `verbs.ts` y de `now-next-later.ts`; sin refactor fuera de scope.
- [ ] **Constitution check**: Art. V (migración para el cambio de forma, Task 4); Art. X (comentarios, clean code).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/roadmap/sort.ts` — función pura `sortRoadmap(lines)` y los helpers de estado/persona; reordena y recoloca las filas de `Now`/`Next`/`Later`.
- `cli/test/roadmap/sort.test.ts` — tests de `sortRoadmap` y del verbo `sdd roadmap sort`.
- `skills/sdd-upgrade/references/migrations/v3.1.0.md` — migración que corre `sdd roadmap sort ROADMAP.md`; versión propuesta, la confirma el corte de la release.

**Modificar**:

- `cli/src/roadmap/verbs.ts` — añadir `roadmapSortVerb`.
- `cli/src/cli/verbs.ts` — registrar `roadmapSortVerb` en `VERBS`.
- `cli/src/roadmap/now-next-later.ts` — checks de sección-estado, orden de `Now` (vía `sort`) y orden de `Later`.
- `cli/src/roadmap/publish.ts` — correr `sort` sobre `ROADMAP.md` (por basename) antes de commitear.
- `cli/test/roadmap/now-next-later.test.ts` — casos de los checks nuevos.
- `cli/test/roadmap/publish.slow.test.ts` — caso de publish que ordena.
- `skills/sdd-templates/templates/now-next-later-template.md` — orden por estado y persona (línea 5 y bloque de Estado, línea 9).
- `skills/sdd-archive/references/records.md` — §Roadmap: tras marcar la celda, correr `sdd roadmap sort`.
- `skills/sdd-roadmap/SKILL.md` — entrada «Reorder or change» (línea 79): el orden por estado y persona y la mención a `sdd roadmap sort`.

**NO se tocan**:

- `cli/src/roadmap/parse.ts`, `tables.ts` — el parseo y `STATE_PREFIXES` ya sirven; se reutilizan.
- `skills/sdd-end-release/` — sigue recogiendo de `Now`; con las ✅/🧪 ya en `Now`, deja de perderlas sin cambiar.
- `skills/sdd-propose/`, `sdd-implement/`, `sdd-worktrees/` — el arranque no escribe estado en el roadmap.

### 1.2 Modelo de datos

N/A.

### 1.3 Migraciones

`skills/sdd-upgrade/references/migrations/v3.1.0.md` (Task 4): corre `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" roadmap sort ROADMAP.md --project-root <root>`; si `sort` aborta (estado no reconocido u otra forma mala), la migración para y remite a `sdd roadmap check` para arreglarlo a mano. El número de versión lo confirma el corte de la release (`sdd-end-release`).

### 1.4 Contratos API

El verbo `sdd roadmap sort ROADMAP.md --project-root <root>`: positional `FILES` (un `ROADMAP.md`), `--project-root`. Reescribe en sitio, exit 0 al reescribir; exit ≠ 0 con mensaje si el basename no es `ROADMAP.md`, si es el roadmap 2.x, o si el roadmap no está bien formado (ver Task 1).

### 1.5 UX

N/A.

### 1.6 Dependencias

Ninguna nueva. Reutiliza `parse.ts`, `tables.ts` (`STATE_PREFIXES`, `rowsOf`, `tableBlocks`), `now-next-later.ts` y `publish.ts`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El check de orden y `sort` divergen | media | alto | el check de orden corre `sort` y compara; una sola fuente de verdad |
| Agrupar por persona cambia «qué sigue» de `sdd-roadmap` | media | medio | `wn3` en la batería; la recomendada es la primera ⏳ tras `sort`, determinista |
| El saldo de palabras de una skill sube | media | medio | `sdd task done` mide por task; compensar dentro de cada skill (spec §Topes) |

### 1.8 Rollout

Directo en el kit; a los proyectos, por la migración `v3.1.0.md` al actualizar con `sdd-upgrade`.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — `sortRoadmap` y el verbo `sdd roadmap sort`

**Tras**: —
**Modelo**: Native — la sesión (Opus; iría bien en `sdd-kit:effort-medium` + `sonnet`).
**Tests RED**: hilo principal · `cli/test/roadmap/sort.test.ts`, escritos antes del código y en el commit de la task (TDD del hilo):
- `sortRoadmap recoloca una ✅ de Next a la cabeza de Now`: dado un `ROADMAP.md` con una `✅` en Next y filas `🔄 Ana`, `⏳` en Now, la salida tiene la `✅` la primera de Now y las `🔄 Ana` juntas sobre la `⏳`.
- `sortRoadmap desempata: nativas antes que recolocadas`: con una `✅` nativa en Now y una `✅` que viene de Next, la nativa va antes.
- `sortRoadmap agrupa personas con espacios de extremos recortados`: `🔄 Ana`, `🔄 Bea`, `🔄 Ana␣` → las dos de Ana juntas.
- `sortRoadmap es idempotente`: `sortRoadmap(sortRoadmap(x)) === sortRoadmap(x)`.
- `sortRoadmap preserva CRLF y el resto del fichero`: cabecera, `Perfil de control:`, cabeceras de tabla y finales de línea CRLF intactos.
- `sortRoadmap deja la tabla vaciada con cabecera y separador`: si Next queda sin filas, conserva cabecera y separador.
- `sortRoadmap no agrupa por persona en Next ni ordena entre dos ⏳ de Later`.
- `el verbo aborta con estado no reconocido`: una fila con estado `hecho` → lanza/rechaza con `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check`, exit ≠ 0, sin reescribir.
- `el verbo rechaza un basename que no es ROADMAP.md y el roadmap 2.x`: exit ≠ 0 con mensaje.
- `el verbo aborta con una sección ausente o una cabecera/celda mala`: exit ≠ 0, remite a `check`.

**Superficies**: tooling
**Verificación**: `npx vitest run test/roadmap/sort.test.ts` desde `cli/` → `Tests  <n> passed (<n>)`.
**Interfaces**:
- Consume: de `cli/src/roadmap/parse.ts` y `tables.ts`: `parseSections`, `tableBlocks`, `rowsOf`, `STATE_PREFIXES`, el tipo `Row` (cells, index). De `now-next-later.ts`: `HEADER`, `kindOf`.
- Produce:
  - `sortRoadmap(lines: string[]): string[]` — reordena/recoloca las filas de Now/Next/Later; lanza `DomainError`/`UsageError` ante roadmap mal formado (estado no reconocido, sección ausente, cabecera o celdas malas). Pura salvo el throw.
  - `ownerOf(state: string): string | null` — texto tras el prefijo ⏳/🔄/✅, recortado; `null` para 🧪/⏸️ o prefijo a secas.
  - `sectionOfState(state: string): 'Now' | 'Next' | 'Later'` — Now para ✅/🧪/🔄, Next para ⏳, Later para ⏸️ (⏳ es válido en las tres; devuelve la sección de orden canónico para ⏳ = cualquiera, usado solo por el check de sección para no marcar ⏳).
  - `NOW_ORDER = ['✅','🧪','🔄','⏳']`, `LATER_ORDER = ['⏳','⏸️']`.
  - `roadmapSortVerb: Verb` (noun `roadmap`, verb `sort`), registrado en `cli/src/cli/verbs.ts`.

**Ficheros**: crear `cli/src/roadmap/sort.ts`, `cli/test/roadmap/sort.test.ts`; modificar `cli/src/roadmap/verbs.ts`, `cli/src/cli/verbs.ts`.

- [ ] **Step 1: RED** — escribe los tests de arriba con sus asserts y los valores de la spec; corre y comprueba que fallan.
- [ ] **Step 2: Implementación** — `sort.ts` con `sortRoadmap` y helpers; el verbo en `verbs.ts` (lee el positional, llama a `sortRoadmap`, reescribe en sitio con `writeFileSync`), registrado en `VERBS`.
- [ ] **Step 3: Build** — `moon run cli:typecheck`. Esperado: verde.
- [ ] **Step 4: Verificación** — `npx vitest run test/roadmap/sort.test.ts` desde `cli/`.
- [ ] **Step 5: Commit**.

### Task 2 — Checks de sección-estado y de orden en `roadmap check`

**Tras**: Task 1
**Modelo**: Native — la sesión.
**Tests RED**: hilo principal · casos nuevos en `cli/test/roadmap/now-next-later.test.ts` (fixtures de línea exacta, como los existentes):
- `una ✅ y una 🔄 Ana en Next, y una ⏸️ en Now`: `ROADMAP.md: línea <n>: la <id> está ✅: va en Now`, íd. para `🔄`, y `… está ⏸️ aparcada: va en Later`; exit 1.
- `🔄/🧪/✅ en Later siguen con «no admitido en «Later»», no «va en Now»`.
- `una 🧪 en Next da «va en Now»`.
- `Now desordenada (⏳, 🔄 Ana, ✅, 🔄 Ana)`: `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄, ⏳ y, dentro de cada estado, las filas de cada persona juntas`, una vez, en la línea de la primera fila que `sort` movería; exit 1.
- `🔄 sin persona sobre 🔄 Ana`, y `🔄 Ana, 🔄 Bea, 🔄 Ana` dan el fallo de orden; `🔄 Ana, 🔄 Ana, 🔄 Bea` no.
- `Later con ⏸️ sobre ⏳`: `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️`; exit 1.
- `el check de orden ignora las filas fuera de su sección` (una ✅ en Next no añade fallo de orden de Now).
- `Next con ⏳ Ana antes de ⏳ sin persona no da fallo de orden`.
- `un Now ordenado y un Later ordenado → Roadmap válido` (lo que `sort` deja es válido).

**Superficies**: tooling
**Verificación**: `npx vitest run test/roadmap/now-next-later.test.ts` desde `cli/` → `Tests  <n> passed (<n>)`.
**Interfaces**:
- Consume: de `sort.ts` (Task 1): `sortRoadmap`, `ownerOf`, `NOW_ORDER`, `sectionOfState`. De `now-next-later.ts`: `nowNextLaterProblems`, `kindOf`, `rowsOf`.
- Produce: `nowNextLaterProblems` devuelve además los fallos de sección-estado (por fila) y de orden (Now vía comparar con `sortRoadmap`; Later vía `LATER_ORDER`). El check de orden corre `sortRoadmap` y, si la salida difiere, marca la primera fila de la sección cuya posición cambia.

**Ficheros**: modificar `cli/src/roadmap/now-next-later.ts`, `cli/test/roadmap/now-next-later.test.ts`.

- [ ] **Step 1: RED** — los casos de arriba; corre y comprueba que fallan.
- [ ] **Step 2: Implementación** — `sectionStateProblems` (por fila, salvo ⏳) y `orderProblems` (Now por diff con `sortRoadmap`; Later por `LATER_ORDER`); añadidos a `nowNextLaterProblems`.
- [ ] **Step 3: Build** — `moon run cli:typecheck`.
- [ ] **Step 4: Verificación** — `npx vitest run test/roadmap/now-next-later.test.ts` desde `cli/`.
- [ ] **Step 5: Commit**.

### Task 3 — `roadmap publish` ordena `ROADMAP.md` antes de commitear

**Tras**: Task 1
**Modelo**: Native — la sesión.
**Tests RED**: hilo principal · casos en `cli/test/roadmap/publish.slow.test.ts`:
- `publish ordena ROADMAP.md antes de commitear`: un `ROADMAP.md` con una `✅` en Next; tras `publish`, el commit y el árbol de trabajo tienen la `✅` en Now y `roadmap check` da `Roadmap válido`.
- `publish de ficheros sin ROADMAP.md no ordena nada`.
- `publish falla si sort aborta`: `ROADMAP.md` con estado no reconocido → `publish` falla con el mensaje de `sort`, sin commitear.

**Superficies**: tooling
**Verificación**: `npx vitest run test/roadmap/publish.slow.test.ts --test-timeout 120000` desde `cli/` → `Tests  <n> passed (<n>)`.
**Verificación lenta**: `moon run cli:test-slow` · 83 s (corre en §3 / segundo plano).
**Interfaces**:
- Consume: de `sort.ts` (Task 1): `sortRoadmap`. De `publish.ts`: `publish`, `docsRelativePath`, el flujo de `commitFiles` dentro de `withMergeLock`.
- Produce: `publish` reescribe en sitio el `ROADMAP.md` que publica (reconocido por basename `ROADMAP.md`) con `sortRoadmap` antes de `commitFiles`; si `sortRoadmap` lanza, `publish` propaga el error y no commitea.

**Ficheros**: modificar `cli/src/roadmap/publish.ts`, `cli/test/roadmap/publish.slow.test.ts`.

- [ ] **Step 1: RED** — los casos de arriba; corre y comprueba que fallan.
- [ ] **Step 2: Implementación** — en `publish.ts`, antes de `commitFiles`, para cada fichero cuyo basename sea `ROADMAP.md`, leer, `sortRoadmap`, reescribir si cambia.
- [ ] **Step 3: Build** — `moon run cli:typecheck`.
- [ ] **Step 4: Verificación** — `npx vitest run test/roadmap/publish.slow.test.ts --test-timeout 120000` desde `cli/`.
- [ ] **Step 5: Commit**.

### Task 4 — Plantilla, skills y migración

**Tras**: Task 1
**Modelo**: Native — la sesión (edición de skills: invoca `sdd-agent-writing` en el Step 1).
**Tests RED**: hilo principal:
- `cli/test/roadmap/root-roadmap.test.ts`: `now-next-later-template.md` calcada sin bloques de ayuda da `Roadmap válido` (sigue valiendo con el orden nuevo).
- A/B de las reglas medidas donde su batería las mida: la fila `a9` de `tests/batteries/sdd-archive/battery.md` (el cierre corre `sort` y la fila queda en Now) y `wn3` de `tests/batteries/sdd-roadmap/battery.md` (la recomendada sigue siendo la primera ⏳), con el fixture ampliado (una ⏳ sin persona y una ⏳ Ana).
- `cli/test/kit/word-budget.test.ts`: `sdd-roadmap`, `sdd-archive` y `sdd-templates` siguen dentro de su tope (saldo ≤ 0).
- `cli/test/kit/measured-rules.test.ts`: las reglas a1/A6, a9, a2/P1, sp1 siguen literales en `records.md` (no salen de su origen).
- Un test del kit (o la batería `sdd-upgrade`) para la migración `v3.1.0.md`: sobre un `ROADMAP.md` con una fila fuera de su sección, la migración lo deja válido; si `sort` aborta, para sin tocar el fichero.

**Superficies**: docs, tooling
**Verificación**: `moon run kit:build` (reconstruir `dist/`) y `npx vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts test/roadmap/root-roadmap.test.ts` desde `cli/` → `Tests  <n> passed (<n>)`; `node dist/cli/bin/sdd.js roadmap check --path .docs/sdd` → `Roadmap válido`.
**Interfaces**:
- Consume: de Task 1, el verbo `sdd roadmap sort` (lo nombran la migración, `records.md` y `sdd-roadmap`).
- Produce: nada que otra task use.

**Ficheros**: modificar `skills/sdd-templates/templates/now-next-later-template.md`, `skills/sdd-archive/references/records.md`, `skills/sdd-roadmap/SKILL.md`; crear `skills/sdd-upgrade/references/migrations/v3.1.0.md`.

- [ ] **Step 1: Implementación** — invoca `sdd-agent-writing`; sustituye en `now-next-later-template.md` (línea 5, la frase de prioridad; línea 9, el bloque de Estado) por el orden por estado y persona; en `sdd-roadmap/SKILL.md`, la línea 79 por el orden nuevo y la mención a `sdd roadmap sort`; en `records.md` §Roadmap, añade tras marcar la celda la orden de correr `sdd roadmap sort` (conservando los literales a1/A6, a9, a2/P1, sp1); crea `v3.1.0.md`. Compensa el saldo de palabras dentro de cada skill (spec §Topes).
- [ ] **Step 2: Build** — `moon run kit:build`. Esperado: verde.
- [ ] **Step 3: Verificación** — los tests de arriba; `sdd task done` mide el saldo de cada fichero cambiado.
- [ ] **Step 4: Commit**.

---

### Task 5 — Escenarios a9 y wn3 con el orden nuevo (fix de la validación)

Origen: desviación de la revisión final (R6 dejó sin tocar a9 y wn3, que el Scope y la decisión 12 meten); el dev-lead eligió, el 2026-12-10, «a»: editarlas en rama y dejar la medida A/B en campo.

**Tras**: Task 4. **Modelo**: sesión.

**Evidencia en rama**: el molde de wn3 da «Roadmap válido» con `roadmap check` y `roadmap sort` no lo cambia; `node --check` del sujeto de `sdd-archive`. La campaña A/B (sujetos) es validación en campo (`validation.mode: field`).

**Ficheros**: `tests/batteries/sdd-archive/subject.mjs` (`onlyRow0010`: la 0010 nace `⏳` en Next, con su rama abierta, y el cierre la lleva a Now con `sort`), `tests/batteries/sdd-archive/battery.md` (N1 y procedencia de a9), `tests/batteries/sdd-roadmap/mold-salas-3-nofamily/ROADMAP.md` (la 0019 pasa a `⏳ Ana`), `tests/batteries/sdd-roadmap/battery.md` (fila wn3 y procedencia).

**Verificación**: `node dist/cli/bin/sdd.js roadmap check --project-root tests/batteries/sdd-roadmap/mold-salas-3-nofamily` → `Roadmap válido`; `node --check tests/batteries/sdd-archive/subject.mjs` → sin salida.

### Task 6 — El molde `salas3-current` de `sdd-upgrade` en la última migración (fix del cierre)

Origen: la suite tras el merge de sincronización dio rojo en `cli/test/kit/headless/molds.test.ts` («el molde salas3-current de sdd-upgrade (r1) no queda por debajo de la última migración»: `expected '3.0.6' to be '3.1.0'`). La migración nueva `v3.1.0` (R7) sube la última migración y el molde se queda por detrás; con el marcador por debajo, el hook de inicio avisa de migrar y el sujeto de `r1` lo atendería en vez de su petición.

**Tras**: Task 5. **Modelo**: sesión.

**Tests RED**: el test de arriba, ya rojo.

**Ficheros**: `tests/batteries/sdd-upgrade/subject.mjs` (`salas3-current`: `"version": "3.1.0"`), `tests/batteries/sdd-upgrade/battery.md` (la descripción del molde dice la versión).

**Verificación**: `pnpm -C cli exec vitest run test/kit/headless/molds.test.ts -t "salas3-current"` → `1 passed`.

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1.5h
- Estimación de implementación: 3.5h
- Estimación de revisión: 1h
- Estimación de cierre: 0.5h
- Base de la estimación: 4 tasks, una función pura con bastantes casos de borde (orden estable, recolocación, formas malas), tres skills con saldo de palabras; incertidumbre media en la compensación del saldo. Referencia: features de la CLI del roadmap (0409, 0386) ~S-M.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (tope 5 min por pasada).
- [ ] Verificación de los criterios de éxito de la spec (§2).
- [ ] Spec satisfecha: cada requisito tiene su task (ver §4).
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`).

---

## 4. Self-review (cobertura spec → tasks)

- ADDED «Cada fila vive en la sección de su estado» (THEN «va en Now»/«va en Later») → Task 2, casos de sección-estado. ✓
- AND «🔄/🧪/✅ en Later siguen con «no admitido en Later»» → Task 2, caso de Later. ✓
- AND «va en Now se limita a Next» (🧪 en Next da «va en Now») → Task 2. ✓
- ADDED «Now se ordena…» (THEN «Now no está ordenada», una vez, en la primera fila que mueve) → Task 2, caso de Now desordenada. ✓
- AND «🔄 sin persona / dos personas intercaladas» → Task 2. ✓
- AND «Later no está ordenada: ⏳ antes de ⏸️» → Task 2, caso de Later. ✓
- AND «Next no agrupa por persona» → Task 2. ✓
- AND «el check de orden ignora filas fuera de su sección» → Task 2. ✓
- AND «lo que sort deja es válido» → Task 2, caso Now/Later ordenado. ✓
- ADDED «sdd roadmap sort recoloca y ordena» (desempate, idempotente, resto intacto, aborta, rechaza 2.x/basename) → Task 1, tests de `sortRoadmap` y del verbo. ✓
- ADDED «roadmap publish ordena antes de commitear» (commit=árbol, no-ROADMAP no ordena, falla si sort aborta) → Task 3. ✓
- MODIFIED «Con ROADMAP.md, lo hecho queda en Now…» (fila en Now tras sort; deuda saldada sale de Lista) → Task 4, A/B `a9`. ✓
- Reglas de la capacidad (Dónde viven los datos, Idioma, Límites, Avisos, Regla ante conflicto) → Task 4 (plantilla + capacidad por `capability merge` en el cierre); el comportamiento, Task 1–3. ✓
- «Reglas medidas» a1/A6, a9, a2/P1, sp1 → Task 4, `measured-rules.test.ts` (literales en origen). ✓
- «Reglas medidas» wn3 → Task 4, A/B `wn3`. ✓
- Migración (Art. V) → Task 4, test de la migración. ✓
- Topes de palabras (saldo ≤ 0) → Task 4, `word-budget.test.ts` + `sdd task done`. ✓
- Review Focus: persona con espacios → Task 1, `sortRoadmap agrupa personas…`. ✓ · CRLF → Task 1, `preserva CRLF`. ✓ · tabla vaciada → Task 1, `tabla vaciada con cabecera y separador`. ✓
- `sdd-end-release`, `sdd-propose/implement/worktrees` sin cambios → N/A (confirmado en spec, No entra). ✓
