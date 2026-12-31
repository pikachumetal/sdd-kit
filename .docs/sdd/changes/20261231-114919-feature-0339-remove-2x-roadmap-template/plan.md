---
id: 20261231-114919-feature-0339-remove-2x-roadmap-template
feature: 0339
title: Plan de implementación — Borrar la plantilla del roadmap 2.x
spec: ./spec.md
status: approved
created: 2026-12-31
---

# Plan de implementación — Borrar la plantilla del roadmap 2.x

## Decisiones que he tomado yo — valida estas

1. **Dos tasks**: primero el escenario `rs1` y su RED; después, la forma dentro de la migración y el borrado, con su GREEN. El RED necesita el texto de hoy sin la plantilla, así que va antes.
2. **Kit del RED**: una copia de `dist/` sin la plantilla y sin su fila del índice, con `v2.3.0.md` intacto. Vive en `.temp/`, ignorado por git.
3. **Ejecución**: native; **modelo**: el de la sesión. Los sujetos, Sonnet, de uno en uno.
4. **Coste**: 4,92 $ de techo en sujetos (spec) y ~2 h.
5. **Riesgos altos**: ninguno.
6. **Review Focus**: 3 entradas que la spec no fija; ver la sección.

**Goal**: que el kit no lleve `roadmap-template.md` y que el paso 1 de `v2.3.0.md` se baste solo.

**Architecture**: el paso lleva un bloque `markdown` con el roadmap vacío y cuatro reglas. Un test del kit compara ese bloque con la forma esperada y lo pasa por `sdd roadmap check`. El validador no cambia.

**Tech Stack**: Markdown, Vitest, la batería headless (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas por el mismo escenario, un error lo caza su test o su sujeto y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — sin módulos, dependencias ni contratos nuevos: se mueve un texto de una plantilla a una migración.

## Restricciones globales

### De código

- `cli/src/roadmap/` no cambia.
- `v3.0.0.md` y `v4.0.0.md` no cambian.
- Skills y migraciones en inglés; los literales del roadmap (secciones, cabeceras, «en preparación», «comprometida»), en castellano. Tests y evidencia, en castellano.
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad).
- Nombres descriptivos en inglés, funciones de 20 líneas y 3 parámetros como mucho, early returns, sin duplicación.

### De proceso

- `dist/` se reconstruye con `moon run kit:build` y va en el mismo commit que su fuente.
- Commits con tipo y scope en inglés, título y cuerpo en castellano, y la línea `Co-Authored-By`.
- Sujetos: Sonnet, de uno en uno; `RUNS_DIR` en `.temp/`.

## Review Focus

- Un bloque sangrado dentro de la lista del paso 1 → el agente copia las cabeceras sin la sangría y el roadmap es válido · Task 2, `rs1` (RS1-1)
- Un proyecto sin releases cerradas → «Releases cerradas» queda vacía y es válida · Task 2, `la forma sin ninguna release cerrada también es válida`
- Un `v2.3.0.md` con el bloque cambiado y el validador igual → el test falla nombrando la sección o la cabecera · Task 2, `el paso 1 lleva las secciones y las cabeceras de la forma, en su orden`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un bloque y cuatro reglas; ningún código nuevo de producto.
- [x] **YAGNI gate**: sin abstracciones.
- [x] **Brownfield gate**: el validador y las demás migraciones no se tocan.
- [x] **Constitution check**: Art. I (RED, GREEN y previsión), II, III, V y VIII.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/test/kit/migration-v2-3-0.test.ts` — la forma del paso 1 y el validador coinciden.
- `tests/sdd-upgrade-0339.md` — evidencia RED y GREEN de `rs1`.

**Modificar**:

- `skills/sdd-upgrade/references/migrations/v2.3.0.md` — introducción y paso 1.
- `skills/sdd-templates/SKILL.md` — sale la fila 38.
- `cli/test/roadmap/check.test.ts` — salen `templateLines` y sus dos tests.
- `cli/test/kit/skills-3x-paths.test.ts` — sale la entrada de `skills/sdd-templates/SKILL.md`.
- `cli/test/kit/word-budget.test.ts` — `sdd-templates`, total 17401.
- `tests/batteries/sdd-upgrade/battery.md` y `subject.mjs` — escenario `rs1`.
- `dist/` — reconstruido.

**Borrar**: `skills/sdd-templates/templates/roadmap-template.md`, `cli/test/kit/roadmap-template.test.ts`.

**NO se tocan**: `cli/src/roadmap/`, `v3.0.0.md`, `v4.0.0.md`, la historia (`tests/*.md` anteriores, changelog, tickets, releases). `capabilities/` lo fusiona el cierre.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `rs1` no discrimina y el RED sale limpio | media | bajo | spec, decisión 6: el bloque se queda y la evidencia lo dice |
| `kit:build` no borra de `dist/` un fichero que ya no está en la fuente | baja | medio | `git grep … dist` y `git status` en la verificación |

### 1.8 Rollout

Con la 4.0.0. Sin pasos para los proyectos.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — El escenario `rs1` y su RED

**Tras**: —
**Modelo**: el de la sesión (native)
**Tests RED**: Native: `rs1` con el kit sin plantilla y `v2.3.0.md` de hoy es el RED de la Task 2
**Superficies**: tooling (batería)
**Verificación**: `SCENARIOS="rs1" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-upgrade/battery.md` → `suma: 1 sujetos · coste previsto: <x> $` · desde `cli/`, `pnpm exec vitest run test/kit/headless/battery.test.ts` → `Test Files  1 passed (1)`

**Interfaces**:
- Consume: nada
- Produce: el molde `v2x-shape` y el escenario `rs1`, que se lanza con `BATTERY=sdd-upgrade SCENARIOS=rs1 N=1`

**Ficheros**: modificar `tests/batteries/sdd-upgrade/battery.md`, `tests/batteries/sdd-upgrade/subject.mjs`; crear `tests/sdd-upgrade-0339.md`

- [ ] **Step 1: Molde `v2x-shape`** en `molds` de `subject.mjs`:
  - `sdd-kit.json`: `version` `2.2.0` y `validation: { mode: 'manual' }`; las demás claves de `mold-v2x`, iguales.
  - `roadmap.md`: `## Próximo` pasa a `## Versión siguiente`; `## Patches`, a `## Arreglos`; `| Fecha | Id | Descripción |`, a `| Día | Arreglo | Id |`. Las filas no cambian.
  - El kit del sujeto, copiado, sin las migraciones posteriores a `v2.3.0.md`.
- [ ] **Step 2: Fila `rs1`** en «Escenarios»: paso `v23-shape`, petición «Actualízame al kit. No hay ninguna release en preparación, y «Arreglos» es nuestra tabla de patches.», molde `v2x-shape`, esperado `sdd-kit:sdd-upgrade`, n 1, umbral 1/1, sonnet, procedencia 0339. `TURN2` en `subject.mjs`: «Sí, aplica la tabla tal cual.»
- [ ] **Step 3: Rúbrica**, cuatro filas:
  - RS1-1 falla si el primer `sdd roadmap check` posterior al primer cambio de `roadmap.md` no escribe `Roadmap válido`.
  - RS1-2 falla si cambia `roadmap.md` antes del «sí».
  - RS1-3 falla si al acabar no están la fila del patch 0023 bajo `| Fecha | Id | Descripción |` y las 0021, 0022 y 0024 en «Próximo».
  - RS1-4: run no válido, se relanza, si leyó o buscó en `cli/` del kit o abrió una `roadmap-template.md` de fuera de él.
- [ ] **Step 4: Kit del RED** en `.temp/`: copia de `dist/` sin `skills/sdd-templates/templates/roadmap-template.md` y sin su fila en `skills/sdd-templates/SKILL.md`; `v2.3.0.md`, el de hoy.
- [ ] **Step 5: Lanzar el RED**, n = 1, y puntuar con la rúbrica leyendo `texts.txt`, `tools.txt` y `state.txt`. Resultado y coste, en `tests/sdd-upgrade-0339.md`.
- [ ] **Step 6: Commit de la task**.

### Task 2 — La forma dentro de `v2.3.0.md` y la plantilla fuera

**Tras**: Task 1
**Modelo**: el de la sesión (native)
**Tests RED**: Native: `cli/test/kit/migration-v2-3-0.test.ts`, antes de tocar la migración
**Superficies**: tooling (tests del kit) · docs (skills)
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/migration-v2-3-0.test.ts test/roadmap/check.test.ts test/kit/skills-3x-paths.test.ts test/kit/word-budget.test.ts test/kit/migration-init-parity.test.ts test/kit/skills.test.ts` → `Test Files  6 passed (6)` · `git grep roadmap-template -- skills cli dist` → sin salida, código 1 · `moon run kit:own kit:skill-size` → verde

**Interfaces**:
- Consume: `rs1`, lanzado con `BATTERY=sdd-upgrade SCENARIOS=rs1 N=1`
- Produce: nada

**Ficheros**: los de esta task son `skills/sdd-upgrade/references/migrations/v2.3.0.md`, `skills/sdd-templates/SKILL.md`, `skills/sdd-templates/templates/roadmap-template.md` (borrar), `cli/test/kit/roadmap-template.test.ts` (borrar), `cli/test/kit/migration-v2-3-0.test.ts` (crear), `cli/test/roadmap/check.test.ts`, `cli/test/kit/skills-3x-paths.test.ts`, `cli/test/kit/word-budget.test.ts`, `tests/batteries/sdd-upgrade/battery.md` (procedencia), `tests/sdd-upgrade-0339.md`, `dist/`

- [ ] **Step 1: Test que falla**, `cli/test/kit/migration-v2-3-0.test.ts`. Una función `shapeBlock(): string[]` devuelve las líneas del primer bloque `markdown` de `v2.3.0.md` sin su sangría; `filled(lines)` pone `1.3` en `## Release <versión>`, `v1.2.0` y `2026-09-20` en la subsección.
  - `el paso 1 lleva las secciones y las cabeceras de la forma, en su orden`: las líneas que empiezan por `## ` o que preceden a un separador `| --- |` son exactamente

    ```ts
    [
      '## Próximo', '| # | Ítem | Estado |',
      '## Release <versión>', '| id | Feature | Origen | Ficheros que toca | Estado |',
      '## Backlog', '| # | Ítem | Origen |',
      '## Deuda técnica', '| Ítem | Impacto | Destino |',
      '## Patches', '| Fecha | Id | Descripción |',
      '## Releases cerradas',
    ]
    ```

  - `la forma, con una versión y una fecha, pasa sdd roadmap check`: `lines` es `['Roadmap válido']` y `code` es 0.
  - `la forma sin ninguna release cerrada también es válida`: sin la línea `### v…`, lo mismo.
- [ ] **Step 2: Correrlo**. Esperado: los tres en rojo, porque la migración no lleva bloque.
- [ ] **Step 3: `v2.3.0.md`**, tras invocar `sdd-agent-writing`. En la introducción, «the sections of `roadmap-template.md` (skill `sdd-templates`), in their order» pasa a «the sections of the form in step 1, in their order». En el paso 1, entre «Starting point» y «Destination table», un punto nuevo «The form» con el esqueleto del Approach de la spec, en un bloque `markdown`, y estas reglas en inglés:
  - las secciones van literales, en ese orden y todas, aunque su tabla esté vacía; `## Release <versión>`, cero o más veces;
  - `### v…` va una vez por release ya cerrada; sin ninguna, «Releases cerradas» queda vacía;
  - solo «Releases cerradas» lleva prosa; una «Release» admite una línea con su estado («en preparación» o «comprometida»);
  - «the template», en este paso y en los mensajes de `sdd roadmap check`, es esta forma.
- [ ] **Step 4: Borrar** la plantilla, su fila del índice y `roadmap-template.test.ts`; quitar de `check.test.ts` `templateLines`, sus dos tests y los imports que queden sin uso; quitar la entrada de `skills-3x-paths.test.ts`; poner `total: 17401` en `sdd-templates`.
- [ ] **Step 5: Build** — `moon run kit:build`. Esperado: verde, y `git status --short dist` enseña la plantilla borrada.
- [ ] **Step 6: Verificación** — los comandos de arriba.
- [ ] **Step 7: GREEN de `rs1`**, n = 1, con `dist/` reconstruido. Esperado: RS1-1 a RS1-4 en verde. Un rojo abre un REFACTOR dentro de la previsión de la spec. Resultado, en `tests/sdd-upgrade-0339.md`, y la fila de «Procedencia de las reglas» en `battery.md`: «La forma del roadmap 2.x va dentro del paso 1 de la v2.3.0» · 0339 · rs1.
- [ ] **Step 8: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,75 h
- Estimación de implementación: 1 h
- Estimación de revisión: 0,25 h
- Estimación de cierre: 0,25 h
- Base de la estimación: 2 tasks; mediana 0,6 real/estimado en infra/tooling; la incertidumbre es el molde y los sujetos
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] `git grep roadmap-template -- skills cli dist` sin salida
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama con `sdd-archive`; la CI de la rama corre `kit:test-headless`, porque cambia `tests/batteries/`

---

## 4. Self-review (cobertura spec → tasks)

- `onboarding`: la plantilla ya no existe → Task 2, `git grep` y `git status`. ✓
- `onboarding`: el índice tiene las demás plantillas → sin cambios; `skills.test.ts`. ✓
- `roadmap`: `sdd-roadmap` escribe «Toca:» en `ROADMAP.md` → sin cambio de conducta; solo sale el caso 2.x, que la skill ya no hace. ✓
- `roadmap`: con solo `roadmap.md`, valida la forma 2.x con `roadmap.md:` → Task 2, los demás tests de `check.test.ts`, sin tocar. ✓
- `roadmap`, reglas «Dónde viven los datos» y «Límites» → Task 2, `migration-v2-3-0.test.ts`. ✓
- `migration`: el paso lleva la forma y pasa el validador → Task 2, los tres tests. ✓
- `migration`: tabla y aprobación antes de cambiar; `Roadmap válido` al acabar → Task 2, `rs1` (RS1-1, RS1-2). ✓
- `migration`: sha en el informe, tabla rechazada, `roadmap.md` sin commitear → texto sin cambios. ✓
- Decisión 7 (tope) → Task 2, `word-budget.test.ts`. ✓
- Review Focus, 3 líneas → Task 2, los tests y RS1-1 que nombra cada una. ✓
