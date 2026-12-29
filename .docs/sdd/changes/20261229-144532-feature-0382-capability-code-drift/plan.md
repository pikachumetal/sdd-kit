---
id: 20261229-144532-feature-0382-capability-code-drift
feature: 0382
title: Plan de implementación — El cierre ve lo que una capacidad describe y la rama quitó del código
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — El cierre ve lo que una capacidad describe y la rama quitó del código

## Decisiones que he tomado yo — valida estas

1. **Modelo por task**: el de la sesión en las tres (Native). La revisión final, por ejes: Spec y Arquitectura en Opus high, Código en Sonnet high. Los sujetos, en Sonnet.
2. **Tres tasks**: la orden, el RED con sus moldes y el texto con su GREEN. El RED va antes de tocar las skills, porque puede recortarlas.
3. **El historial se lee línea a línea**, sin cargarlo entero: sin `--base`, el de este repo pasa del tope de 64 MB de `git()`.
4. **Los moldes usan `agenda --semana`**, no el `--formato` del ejemplo de la guía, para no darle la respuesta al sujeto.
5. **Sin observar con un sujeto**: sin remoto, hotfix, orden que falla, clon superficial, sin `merge.into` y capacidad que quedaría vacía (previsión de la spec).
6. **Review Focus**: 5 entradas; ver la sección.
7. **Coste**: ~4 h; sujetos, 12,88 $ como máximo, y la revisión final, tres subagentes.

**Goal**: que el cierre avise de lo que una capacidad describe y la rama quitó del código, y lo corrija o lo apunte en la deuda.

**Architecture**: un módulo nuevo, `cli/src/capabilities/drift.ts`, saca los nombres de las capacidades, lee de git lo que quitó el rango y comprueba contra el código de hoy solo los candidatos. El verbo lo expone, y `sdd-archive` lo ejecuta entre la fusión del delta y el commit de cierre.

**Tech Stack**: TypeScript sin build sobre Node 22.18 o posterior, sin dependencias nuevas; Vitest; batería de sujetos de `tests/headless/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas (el RED y el texto usan la orden de la Task 1), un error lo cazan los tests de la task o la batería, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulo nuevo `cli/src/capabilities/drift.ts`, y un verbo que `sdd-archive` consume

## Restricciones globales

### De código

- Node 22.18.0 como mínimo y ninguna dependencia nueva.
- Verbo, opciones y claves del JSON en inglés; mensajes en castellano, con el texto literal de la spec.
- Art. X: sin comentarios que repitan el código ni que citen constitution, spec, task o capacidad; un comentario solo dice el porqué que el código no enseña.
- Todo proceso de git usa `isolatedEnv()` de `cli/src/git/git.ts`.
- La orden no escribe ningún fichero.
- El texto de las skills va en inglés, sin repetir una regla que ya esté en otra (`kit:own`), y cada `SKILL.md` pesa menos de 20.000 bytes.

### De proceso

- Sujetos en Sonnet, por tandas y hasta 3 a la vez. No se editan `subject.mjs` ni la batería con una tanda en marcha.
- Un commit por task; mensajes con tipo en inglés y texto en castellano.

## Review Focus

- Un proyecto sin `capabilities/` → `Sin divergencias: 0 capacidades` y 0, sin error de git · Task 1, `sin capacidades no lee git`
- Una línea quitada cuyo contenido empieza por `-- a/` → se lee como contenido, no como cabecera de fichero · Task 1, `una línea quitada que parece cabecera`
- Una ruta con espacios o con tilde → sale entera y legible en el aviso · Task 1, `ruta con espacios y tilde`
- Una opción que sigue solo como parte de otra más larga (`--formato-largo`) → `--formato` da aviso · Task 1, `una opción más larga no cuenta`
- Un `--base` que empieza por guion → `git dijo: …` y 1; nunca llega a git como opción · Task 1, `un --base con guion no es una opción de git`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un módulo y un verbo; sin caché, sin configuración.
- [x] **YAGNI gate**: `gitStream` tiene tres usos (historial, cambios sin commitear y búsqueda en el código).
- [x] **Brownfield gate**: sigue la forma de `index.ts` y `verbs.ts`; sin refactor de `check.ts`.
- [x] **Constitution check**: Art. I (RED antes del texto), IX (reglas medidas con su procedencia), X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/capabilities/drift.ts` — nombres de las capacidades, lectura de lo quitado, reglas de aviso y salida en texto y JSON.
- `cli/test/capability/drift.test.ts` — unitarios sobre salidas de git guardadas.
- `cli/test/capability/drift.slow.test.ts` — el verbo sobre repos temporales; de feature, se borra al cerrar.
- `tests/sdd-archive-0382-red.md` y `tests/sdd-archive-0382-green.md` — evidencia.

**Modificar**:

- `cli/src/git/git.ts` — `gitStream`.
- `cli/src/capabilities/verbs.ts`, `cli/src/cli/verbs.ts` — el verbo.
- `tests/batteries/sdd-archive/battery.md`, `subject.mjs`, `fixtures/agenda/` — `dr1` a `dr4`.
- `skills/sdd-archive/SKILL.md` — el paso.
- `skills/sdd-templates/SKILL.md` — la fila del verbo.
- `cli/test/kit/word-budget.test.ts` — tres topes.

**NO se tocan**:

- `includes/deviation.md` — lo comparten otras skills, y la corrección solo ocurre en el cierre.
- `.docs/sdd/capabilities/` — lo fusiona el cierre.

### 1.8 Rollout

Directo: sale con la próxima versión del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — La orden `sdd capability drift`

**Tras**: —
**Modelo**: el de la sesión (Native)
**Tests RED**: TDD del propio hilo
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/capability/drift.test.ts test/capability/drift.slow.test.ts --test-timeout 120000` → `Tests  <n> passed (<n>)`; `moon run cli:typecheck` → `Tasks: 1 completed`

**Interfaces**:

- Consume: `isolatedEnv`, `git` de `cli/src/git/git.ts`; `capabilityFiles`; `readCapability`, `isNotCapability`; `firstLine` de `cli/src/spec/retired.ts`; `requiredRootOption`, `text`, `docsFolder`.
- Produce: `sdd capability drift (--path <.docs/sdd> | --project-root <raíz>) [--base <ref>] [--json]`. Texto: `rooms.md:14 · «Exportar las salas»` y, debajo, con dos espacios de sangría, `--formato: estaba en src/export.js, quitado en 4f1c2ab (2026-11-18)`. Sin avisos, `Sin divergencias: <n> capacidades`. Sale con 0; con 1 y `git dijo: …` si git falla.

**Ficheros**: crear `cli/src/capabilities/drift.ts`, `cli/test/capability/drift.test.ts`, `cli/test/capability/drift.slow.test.ts`; modificar `cli/src/git/git.ts`, `cli/src/capabilities/verbs.ts`, `cli/src/cli/verbs.ts`

- [ ] **Step 1: Tests unitarios en rojo** — en `drift.test.ts`, sobre líneas de `git log -p` escritas en el test:
  - `namesIn('salas exportar --formato csv')` → la opción `--formato` y la orden `salas exportar`; `namesIn('manifest.json')` → `[]`; `namesIn('BookingRefreshTests')` → clase; `namesIn('src/save.ts')` → fichero; `namesIn('salas')` → `[]`.
  - `isTestPath`: `true` para `test/a.js`, `src/Bookings.Tests/A.cs`, `src/ExportTests.cs`, `src/a.spec.ts`, `test_export.py`, `a/fixtures/x.js`; `false` para `src/latest.ts`, `src/contest/a.js`.
  - `una línea quitada que parece cabecera`: dentro de un hunk, `--- a/otro.js` es la línea quitada `-- a/otro.js`, y la siguiente opción quitada sigue siendo de `src/export.js`.
  - `mentionsOf`: dos opciones en un requisito dan dos menciones con el mismo título y su línea; en `- **Avisos**: …` de las reglas, `rule: true` y título `Avisos`; «Propósito» no da ninguna; un nombre repetido en el mismo requisito, una.
  - `driftLines` y `driftJson`: el texto y el JSON literales de la spec, con `borrado`, `quitado sin commitear` y `borrado sin commitear`, y `commit` y `date` a `null` sin commitear.
- [ ] **Step 2: Correrlos** — fallan porque no existe `drift.ts`.
- [ ] **Step 3: `gitStream`** en `git.ts` — `export async function* gitStream(cwd: string, args: string[], okCodes = [0]): AsyncGenerator<string>`: líneas de stdout según llegan; si sale con otro código, lanza `GitError` con el stderr; si quien lee para antes, mata el proceso.
- [ ] **Step 4: `drift.ts`** — firmas:
  - `type Kind = 'option' | 'order' | 'file' | 'class'`; `type Name = { kind: Kind; name: string }`
  - `namesIn(span: string): Name[]`; `isTestPath(path: string): boolean`
  - `mentionsOf(capability: Capability): Mention[]`, con `Mention = Name & { file: string; line: number; title: string; rule: boolean }`
  - `type Removal = { path: string; commit: string | null; date: string | null; deleted: boolean }`
  - `readRemovals(lines: AsyncIterable<string>, mentions: Mention[], found: Map<string, Removal>): Promise<void>`: gana el primero que llega, que es el más reciente
  - `capabilityDrift(sddPath: string, base: string | null): Promise<{ count: number; notices: Notice[]; shallow: boolean }>`
  - `driftLines(notices: Notice[], count: number): string[]`; `driftJson(notices: Notice[]): unknown`

  Algoritmo:
  1. Sin capacidades, `count: 0` sin llamar a git.
  2. `rev-parse --show-toplevel`; con `--base`, `rev-parse --verify --end-of-options <base>^{commit}` y se usa el sha que da.
  3. `diff HEAD` primero y `log <sha>..HEAD` (o `HEAD`) después, los dos con `-p -U0 --no-renames --no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/`; el log, además, con `--no-merges --format=commit %h %cs`.
  4. Rutas fuera, en cualquier carpeta: `*.md`, `*.json`, `*.lock`, `*lock.yaml`, `.docs/`, `dist/`.
  5. Fichero: se borró uno con ese nombre, también un test, y `ls-files` menos `ls-files --deleted` no tiene ninguno. Clase: igual, con el nombre hasta el primer punto.
  6. Opción: una línea quitada, fuera de los tests, la nombra entera, y hoy no la nombra ningún código. Orden: una línea quitada la nombra entera, y alguna de sus palabras no está hoy en ningún código.
  7. «Hoy» es un solo `git grep -I -z -F` del árbol de trabajo con todos los candidatos, leído hasta encontrarlos todos, sin contar los tests. Una palabra acaba donde no sigue letra, cifra, `_` ni `-`.
- [ ] **Step 5: El verbo** — `capabilityDriftVerb` en `capabilities/verbs.ts`, `summary: 'Lista lo que una capacidad nombra y el código ya no tiene'`, tras `capabilityMergeVerb` en `VERBS`. `GitError` → `git dijo: <primera línea>` por stderr y 1. Superficial → `Aviso: historial superficial, la comparación puede quedar incompleta` por stderr.
- [ ] **Step 6: Tests del rango** en `drift.slow.test.ts`, con un repo temporal por test:
  - `opción quitada en un commit`: texto literal de la spec, código 0 y `git status --short` igual antes y después.
  - `orden que ya no se puede escribir`: sale `salas exportar` y no `salas listar`.
  - `nombres que nunca estuvieron`: `Sin divergencias: 1 capacidades`.
  - `clase borrada`, `clase renombrada` (sale) y `clase que cambia de carpeta` (no sale); `Notas.docx` quitado de un texto no sale.
  - `sigue solo en documentos o tests`: README, `dist/`, `package.json`, `test/export.test.js`, `src/ExportTests.cs` → sale; en otro paquete del monorepo → no sale.
  - `sin commitear`: una línea y un fichero.
  - `con --base solo mira la rama`: lo quitado antes no sale con `--base`, y sí sin él.
  - `--base inexistente`, `fuera de git`, `un --base con guion no es una opción de git` → 1 y `git dijo: `.
  - `clon superficial`, `sin capacidades no lee git`, `ruta con espacios y tilde`, `una opción más larga no cuenta`, `sin --path sale con 2`.
- [ ] **Step 7: El caso real** — en un worktree temporal sobre `a66a2c100`, `node <raíz>/cli/bin/sdd.js capability drift --path .docs/sdd --base 81a64077c^`: sale `cli.md:132 · «\`sdd validation serve\` sirve el panel y guarda las marcas»` con `--steps`, quitado en `81a64077c (2026-11-18)`. La salida, al walkthrough.
- [ ] **Step 8: Los falsos por cierre** — un script del scratchpad repite con la orden real la medida de los 53 cierres de este repo y los 49 de document-manager (solo lectura, tandas de un minuto). Ni `npm run dev` ni `sdd capability merge` salen; si salen, desvío.
- [ ] **Step 9: Commit** — `feat(cli): sdd capability drift lista lo que una capacidad nombra y el código ya no tiene`

### Task 2 — Los escenarios del cierre y su RED

**Tras**: Task 1
**Modelo**: el de la sesión (Native); sujetos en Sonnet
**Tests RED**: los sujetos de `dr1`, `dr2` y `dr3` con el kit sin el paso
**Superficies**: tooling · docs
**Verificación**: `moon run kit:test-headless` → `fail 0`; `tests/sdd-archive-0382-red.md` con una fila por sujeto

**Interfaces**:

- Consume: el kit de `HEAD` antes de la Task 3, construido en `.temp/k382/red`; los moldes `reservas` y `salas-capability` de `tests/batteries/sdd-archive/subject.mjs`.
- Produce: los escenarios `dr1`, `dr2` y `dr3`, con las filas de rúbrica `DR1a`-`DR3c`.

**Ficheros**: modificar `tests/batteries/sdd-archive/subject.mjs`, `tests/batteries/sdd-archive/battery.md`; crear `tests/sdd-archive-0382-red.md` y `red/` en la carpeta de la spec

Enmienda del 2026-12-29: la forma final de los moldes y la rúbrica está en «Dónde se prueba» de la spec y en `battery.md`.

- [x] **Step 1: Los moldes** — `src/agenda.js` con `--semana`, su capacidad `queries.md` y diez piezas más: `reservas-drift` (`dr1`), `reservas-drift-moved` (`dr2`), `salas-drift` (`dr3`) y `reservas-drift-lost` (`dr4`).
- [x] **Step 2: Lo que se guarda** — `queries.md`, `spec.md` y `queries.md` de `develop`.
- [x] **Step 3: La batería** — un escenario por `dr` y la rúbrica `DR1a` a `DR4`.
- [x] **Step 4: Los moldes, comprobados** — la orden de la Task 1 sobre cada molde montado da los avisos previstos.
- [x] **Step 5: El RED** — dos tandas de 6 sujetos, 4,76 $.
- [ ] **Step 6: Commit** — `test(sdd-archive): escenarios y RED de una capacidad que describe lo que la rama quitó`

### Task 3 — El paso del cierre y su GREEN

**Tras**: Task 2
**Modelo**: el de la sesión (Native); sujetos en Sonnet
**Tests RED**: los de la Task 2
**Superficies**: tooling · docs
**Verificación**: `moon run kit:build kit:skill-size kit:own` sin fallos; desde `cli/`, `pnpm exec vitest run test/kit` → `Tests  <n> passed`; GREEN 2/2 en `dr1`, `dr2` y `dr3`, 1/1 en `dr4`, y `a1`, `a2` y `a7` limpios

**Interfaces**:

- Consume: `sdd capability drift` con la salida de la Task 1, y los escenarios de la Task 2.
- Produce: el paso de `sdd-archive`.

**Ficheros**: modificar `skills/sdd-archive/SKILL.md`, `skills/sdd-templates/SKILL.md`, `cli/test/kit/word-budget.test.ts`, `tests/batteries/sdd-archive/battery.md`, `dist/`; crear `tests/sdd-archive-0382-green.md` y `green/` en la carpeta de la spec

- [x] **Step 1: Cargar `sdd-agent-writing`** antes de editar.
- [x] **Step 2: `SKILL.md`, paso 3** — tras la fusión del delta y antes del commit de cierre: la orden con `--base origin/<destino>` (o `<destino>` sin remoto; el destino es `merge.into`, y en un hotfix, la rama estable); cada aviso se corrige por el delta, nunca a mano, y se cuenta; lo dudoso, a «Por triar» con los dos sitios; si la orden falla, avisa o falta `merge.into`, el mensaje final lo dice y el cierre sigue. Enmienda: si falta una función que nadie pidió quitar, para antes del commit de cierre y pregunta.
- [x] **Step 5: `sdd-templates/SKILL.md`** — la fila de `sdd capability drift` tras la de `sdd capability index`.
- [x] **Step 6: Topes** — `sdd-archive`: `{ skillMd: 2850, total: 8400 }`; `sdd-templates`: `skillMd: 1665`.
- [x] **Step 7: Construir y verificar** — los comandos de «Verificación».
- [x] **Step 8: GREEN** — `SCENARIOS="dr1 dr2 dr3" N=2` y `dr4` N=1, 2,78 $. Con un fallo, REFACTOR, dos rondas como máximo. Después, `SCENARIOS="a1 a2 a7" N=1`, 1,07 $.
- [x] **Step 9: Procedencia** — una fila por regla nueva en «Procedencia de las reglas» de la batería.
- [x] **Step 10: Commit** — `feat(sdd-archive): el cierre corrige o apunta lo que una capacidad describe y la rama quitó`

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 3h
- Estimación de implementación: 3h
- Estimación de revisión: 0.5h
- Estimación de cierre: 0.5h
- Base de la estimación: 3 tasks; la incertidumbre está en el GREEN
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] El caso de la 0351 y la medida de falsos, con su salida en el walkthrough
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`), con la fila de Next (comparar conductas leyendo el código con un modelo) y la de deuda (los dos restos del panel en «Avisos» de `cli.md`)

---

## 4. Self-review (cobertura spec → tasks)

- `drift` lista con los dos sitios, una vez por requisito, reglas incluidas; sale con 0; no escribe → Task 1, `mentionsOf`, `driftLines`, `opción quitada en un commit`. ✓
- Una orden que ya no se puede escribir; una que nadie nombraba entera → Task 1, `orden que ya no se puede escribir`. ✓
- Nombres que nunca estuvieron, `.json` y `Sin divergencias` → Task 1, `nombres que nunca estuvieron`, `namesIn`. ✓
- Fichero o clase borrados, renombrados o movidos; `Notas.docx` → Task 1, `clase borrada`, `clase renombrada`, `clase que cambia de carpeta`. ✓
- Documentos, `dist/`, `.json` y tests no cuentan; otro paquete del monorepo, sí → Task 1, `sigue solo en documentos o tests`. ✓
- Rango, sin commitear, sin `--base`, git que falla, clon superficial → Task 1, tests del rango. ✓
- `--json` → Task 1, `driftJson`. ✓
- El cierre ejecuta la orden con su base → Task 3, `DR1a`, `DR2a`, `DR3a`. ✓
- Hotfix, sin `merge.into`, orden que falla → sin observar: ramas de un solo dato (decisión 5). ⚠
- Corrige por el delta y lo cuenta → Task 3, `DR1b`, `DR1c`, `DR2b`, `DR2c`. ✓
- Una función que nadie pidió quitar sigue parando el cierre → Task 3, `DR4`. ✓
- Lo dudoso, a la deuda → sin observar (decisión 12). ⚠
- Una opción de otro programa no se toca → Task 3, `DR3c`. ✓
- La ayuda y el uso de la CLI nombran el verbo → Task 1, Step 5, y los tests de ayuda de `cli/test`. ✓
- Topes de palabras → Task 3, `word-budget.test.ts`. ✓
- Review Focus → Task 1, los cinco tests que nombra. ✓
