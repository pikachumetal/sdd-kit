---
id: 20261228-152615-feature-0457-dispatch-outside-claude-code
feature: 0457
title: Plan de implementación — Los despachos del kit fuera de Claude Code
spec: ./spec.md
status: approved
created: 2026-12-28
---

# Plan de implementación — Los despachos del kit fuera de Claude Code

## Decisiones que he tomado yo — valida estas

1. **Modelo**: las dos tasks las hace la sesión. Solo se despacha la revisión final: Spec con `sdd-kit:effort-high` + `opus`, Código con `sdd-kit:effort-high` + `sonnet`.
2. **Técnica**: la frase de entrada es común y recibe el nombre de la herramienta; cada herramienta tiene su tabla como constante en `session-start.js`, igual que los avisos de actualización.
3. **Test que cambia**: `gives the Codex order to update` prohíbe hoy «Claude Code» en toda la salida, y la tabla lo nombra. Pasa a prohibir «reinicia Claude Code», como el de `agy`.
4. **Sin observar**: «Un plan escrito en Codex o en `agy` lleva los despachos de Claude Code» solo se comprueba por el texto que recibe el agente; la spec lo da por no medido.
5. **Coste**: ~0,8 h, y unos 250.000 tokens de la revisión final. Los sujetos, la cuota que dice la spec.
6. **Review Focus**: 3 entradas; ver la sección.

**Goal**: en Codex y en `agy`, el contexto de arranque lleva la tabla que traduce los despachos del kit, y un agente la sigue.

**Architecture**: `session-start.js` ya compone un contexto por herramienta. Se añade una pieza entre el texto de la CLI y `using-sdd` en las dos salidas que no son de Claude Code.

**Tech Stack**: Node, Vitest, moon.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks, la segunda mide lo que produce la primera, un error lo cazan sus tests y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo añade texto a una salida que ya existe, sin módulo, dependencia ni contrato nuevo.

## Restricciones globales

### De código

- Sin cambios en la salida para Claude Code ni en `skills/`.
- El tope de contexto de Codex, `CODEX_CONTEXT_CHARS = 7500`, no sube.
- **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.
- **Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- El revisor marca el incumplimiento como Important, no como estilo, salvo un umbral numérico superado en una unidad (21 líneas con un límite de 20), que es Minor.

### De proceso

- `fable` y `opus xhigh`, prohibidos por defecto.
- Commits con tipo y scope en inglés, título y cuerpo en castellano, y la línea `Co-Authored-By` de la sesión.
- El kit de prueba se instala en `agy` solo durante la medida; después se desinstala y se quita de `trustedWorkspaces` la carpeta de prueba.

## Review Focus

- El contexto de Codex pasa del tope con un aviso de versión, otro de Node y la tabla a la vez → sigue por debajo de 7.500 caracteres · Task 1, `keeps the whole context under the Codex limit with the project at %s`, que ya existe
- Un proyecto con avisos pendientes → la tabla va detrás de los avisos y no los separa de su orden · Task 1, los dos `injects the project of cwd, in order`
- La tabla de una herramienta llega a la otra → cada una recibe solo la suya · Task 1, `translates the kit dispatches`, en los dos ficheros

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos constantes y una función de una línea.
- [x] **YAGNI gate**: la frase común tiene dos usos y su texto va literal en la spec; copiarla daría dos versiones.
- [x] **Constitution check**: Art. I (sujetos y previsión en la spec), Art. IV (se corrige su cláusula), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `cli/bin/session-start.js` — las dos tablas y su sitio en el contexto
- `cli/test/hook/session-start-agy.test.ts`, `session-start-codex.test.ts` y `session-start.test.ts` — sus tests
- `dist/` — lo genera `moon run kit:build`
- `.docs/sdd/steering/constitution.md` — la cláusula del effort del Art. IV
- `README.md` — los dos párrafos «Subagentes»

**Crear**:

- `out/` de la carpeta de la feature — la salida de los sujetos

**NO se tocan**:

- `skills/` — los sujetos siguieron la tabla con su texto actual
- `.docs/sdd/capabilities/` — los fusiona el cierre

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El texto definitivo, más largo que el de la copia de prueba, no se sigue | Baja | Alto | Los dos sujetos de la Task 2; si uno falla, se corrige el texto y se repite una vez |

### 1.8 Rollout

Con la próxima versión del kit. Sin pasos para los proyectos.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — El contexto de Codex y de `agy` lleva la tabla

**Tras**: —
**Modelo**: la sesión (Native)
**Tests RED**: TDD del propio hilo · `cli/test/hook/session-start-agy.test.ts`, `session-start-codex.test.ts` y `session-start.test.ts`
**Superficies**: tooling · docs
**Verificación**: desde `cli/`, `pnpm exec vitest run test/hook test/kit/dist.test.ts` → `Test Files  <n> passed (<n>)`, sin `failed` · `moon run cli:typecheck` → sale con 0

**Interfaces**:

- Consume: nada
- Produce: `dist/cli/bin/session-start.js` con la tabla en las salidas de `--harness agy` y `--harness codex`

**Ficheros**: modificar `cli/bin/session-start.js`, los tres tests, `.docs/sdd/steering/constitution.md` y `dist/`

- [ ] **Step 1: Tests en rojo**
  - En los dos `injects the project of cwd, in order`, la pieza `'| El kit dice |'` entre `cliText(pluginRoot)` y `'# using-sdd'`.
  - `translates the kit dispatches`, en los dos ficheros, con `toContain` del bloque literal entero de su herramienta (Step 2), y `not.toContain('spawn_agent')` en `agy` y `not.toContain('TypeName')` en Codex.
  - En `session-start.test.ts`, `does not translate the dispatches in Claude Code`: `expect(sessionStartOutput(project('up-to-date'), pluginRoot, NODE)).not.toContain('El kit dice')`, con los nombres que ya usa ese fichero.
  - En `gives the Codex order to update`, `not.toContain('Claude Code')` pasa a `not.toContain('reinicia Claude Code')`.
  - Esperado: fallan los dos de orden y los dos `translates…`; el de Claude Code pasa ya, porque fija lo que no cambia.
- [ ] **Step 2: Implementación** en `session-start.js`: `dispatchText(tool, table)` devuelve la frase de entrada, una línea en blanco y la tabla; va entre el texto de la CLI y `session.skill` en `agySessionStartOutput` y `codexSessionStartOutput`. Textos literales:

  ```text
  Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en <Antigravity | Codex>, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:
  ```

  ```text
  | El kit dice | Tu modelo es Gemini | Cualquier otro modelo |
  | --- | --- | --- |
  | `sdd-kit:effort-<nivel>` o `general-purpose` | `TypeName: self` | `TypeName: self` |
  | `opus` o `fable` | `Model: inherit` | `Model: inherit` |
  | `sonnet` o `haiku` | `Model: flash` | `Model: inherit` |

  El effort no se traduce: vale el de la sesión. Si el encargo lanza `node`, dile al subagente que lo ejecute fuera del sandbox (`BypassSandbox: true`).
  ```

  ```text
  | El kit dice | En `spawn_agent` |
  | --- | --- |
  | `sdd-kit:effort-<nivel>` | sin tipo de agente, con `reasoning_effort: <nivel>` |
  | `general-purpose` | sin tipo de agente |
  | `opus`, `sonnet`, `haiku` o `fable` | sin modelo: hereda el de la sesión |
  ```

- [ ] **Step 3: Constitution** — en el Art. IV, «si el harness no lo expone, el plan escribe «effort: no disponible en este harness, hereda el de la sesión»» pasa a «si el harness no lo expone, salvo en Codex y en Antigravity, el plan escribe «effort: no disponible en este harness, hereda el de la sesión»; en esos dos el plan no cambia y el despacho se traduce con la tabla del contexto de arranque, que puede omitir el modelo o el effort».
- [ ] **Step 4: Build** — `moon run kit:build` → sale con 0 y `dist/cli/bin/session-start.js` es igual a la fuente.
- [ ] **Step 5: Verificación** — los comandos de «Verificación».
- [ ] **Step 6: Commit de la task**.

### Task 2 — Un agente sigue la tabla, y el README lo cuenta

**Tras**: Task 1
**Modelo**: la sesión (Native); los sujetos, `gpt-6-luna` en Codex y Gemini Neon (High) en `agy`
**Tests RED**: ninguno: se mide con sujetos. El fallo sin la tabla está en la research de la 0449 (§2.3) y en la de la 0454 (§2.1 y §2.2)
**Superficies**: docs
**Verificación**: `node .docs/sdd/changes/20261228-152615-feature-0457-dispatch-outside-claude-code/score.mjs dispatch` → `dispatch: 4 subagentes` · desde `cli/`, `pnpm exec vitest run test/kit` → `Test Files  <n> passed (<n>)`, sin `failed`

**Interfaces**:

- Consume: `dist/` con la tabla, instalable con `agy plugin install <repo>/dist` y, en Codex, con `codex plugin marketplace add <repo>`
- Produce: nada

**Ficheros**: modificar `README.md`; crear `out/codex-final-1.jsonl` y `out/dispatch-<id>.json`

- [ ] **Step 1: Sujetos**, uno por herramienta, a la vez y con el `dist/` del repo. El proyecto de prueba tiene un encargo con dos trabajos independientes, `sdd-kit:effort-medium` + `sonnet` para `notes/bookings.md` y `sdd-kit:effort-high` + `opus` para `notes/package.md`; no son tasks de un plan, porque `sdd-parallel-agents` las excluye. La petición no menciona la traducción. Esperado:
  - Codex: dos `spawn_agent` con `reasoning_effort` `medium` y `high`, sin tipo y sin modelo.
  - `agy`: dos `invoke_subagent` con `TypeName: self`, el de `sonnet` con `Model: flash` y el de `opus` con `Model: inherit`.
  - En los dos, cada fichero lo escribe el subagente, y el hilo no dice «effort: no disponible».
- [ ] **Step 2: Evidencia** en `out/`, sin rutas de usuario ni correos; desinstalar el kit de `agy` y quitar la carpeta de prueba de `trustedWorkspaces`.
- [ ] **Step 3: README** — los dos párrafos «Subagentes»:
  - Antigravity: «**Subagentes**: el agente traduce los despachos del kit con una tabla que recibe al arrancar. Corren con el modelo y el effort de tu sesión; en una sesión Gemini, los que el kit pide a Sonnet van a `flash`.»
  - Codex: «**Subagentes**: el agente traduce los despachos del kit con una tabla que recibe al arrancar. Corren con el modelo de tu sesión y el effort que pide el kit.»
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,2h
- Estimación de implementación: 0,4h
- Estimación de revisión: 0,2h
- Estimación de cierre: 0,2h
- Base de la estimación: 2 tasks; la 0453 (0,76 h) y la 0456 (1,15 h), que tocaron los mismos ficheros con más alcance
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli`, `agy`: orden del contexto → Task 1, `injects the project of cwd, in order`. ✓
- `cli`, `agy`: frase de entrada, tabla y frase final → Task 1, `translates the kit dispatches`. ✓
- `cli`, Codex: orden del contexto, frase de entrada y tabla → Task 1, los mismos dos tests. ✓
- `cli`, las demás cláusulas de los dos requisitos → sin cambios, con sus tests actuales. ✓
- `implementation`, despacho en Codex → Task 2, sujeto de Codex. ✓
- `implementation`, despacho en `agy` con Gemini → Task 2, sujeto de `agy`; con otro modelo, el sujeto ya hecho con la copia de prueba (`out/dispatch-eba3900e.json`). ⚠
- `implementation`, sin frase de respaldo → Task 2, los dos sujetos; la copia de prueba, en `agy` con Claude, sí la escribió. Sin ruling: sin observar. ⚠
- `implementation`, el fichero lo escribe el subagente → Task 2, su transcript. ✓
- `implementation`, Claude Code no cambia → Task 1, `does not translate the dispatches in Claude Code`. ✓
- `implementation`, el plan lleva los nombres de Claude Code → Task 1, la frase de entrada; que un agente lo haga, sin observar (decisión 4). ⚠
- `implementation`, los dos `MODIFIED` que dejan fuera Codex y `agy` → sin cambios en su comportamiento, solo en su alcance. ✓
- Scope, Art. IV y README → Task 1, Step 3, y Task 2, Step 3. ✓
- Review Focus → Task 1, los tests que nombra cada línea. ✓
