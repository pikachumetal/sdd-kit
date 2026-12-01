---
id: 20261201-111327-feature-0380-scenario-dry-run-gate
feature: 0380
title: Plan de implementación — battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual
spec: ./spec.md
status: approved
created: 2026-12-01
---

# Plan de implementación — battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort** — Native: la sesión implementa las dos tasks. Revisión final con los ejes de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`; sin eje Arquitectura (ver abajo).
2. **Ejecución** — native: 2 tasks encadenadas (la 2 consume el `.left.txt` de la 1), un error lo caza el test de su task y el plan cabe en un contexto.
3. **Directorio o fichero, sin método nuevo en `fs`** — la huella recorre la carpeta con `fs.list`, y una entrada se trata como fichero si `fs.read` no lanza; si lanza, como carpeta. Vale con `nodeFs` (EISDIR) y con `memoryFs` (ENOENT), sin añadir `isDir` a la interfaz `CampaignFs`.
4. **`git` inyectable** — `deps.git(args) → { code, stdout }`, corrido desde la raíz del repo; en `real-deps.mjs` con `spawnSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' })`. Sin `deps.git` (los `fakeDeps` actuales), la base cuenta como ilegible: los tests de hoy no cambian de rama.
5. **Base ilegible frente a batería nueva** — `git rev-parse --verify --quiet origin/develop` que falla, o un `battery.md` fuera del repo (ruta relativa que empieza por `..`), es base ilegible: la regla de nuevos no aplica y se avisa. Con la ref y la ruta dentro, `git show origin/develop:<ruta>` que falla es batería nueva: todos sus escenarios son nuevos.
6. **Cómo sabe la tanda real que un escenario nuevo no declaró** — sin marca, si es nuevo, no tiene filas `mold:` y ninguno de `RUNS_DIR/dry/<PHASE>/out/<id>-<n>.left.txt` tiene texto, el freno da el texto de «no declara su punto»; si no, el de «sin pasada en seco». Los dos van en un solo error, una línea por causa, con código 4.
7. **El aviso de base ilegible se escribe antes de lanzar** — `deps.log` antes del primer sujeto, para que las dos últimas líneas del log sigan siendo los veredictos (lo comprueban tests actuales).
8. **Coste** — ~1,5 h de implementación, sin sujetos; revisión final ~0,6 $ (dos ejes).
- Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `battery.mjs run` sin `DRY_RUN=1` sale con código 4 sin lanzar sujetos si algún escenario no tiene una pasada en seco con la huella actual de su molde, y `DRY_RUN=1 battery.mjs run` deja esa marca.

**Architecture**: `lib.mjs` guarda en seco la salida de `s.leave` en `<etiqueta>.left.txt`. `battery.mjs` calcula la huella de cada escenario, escribe la marca tras una pasada en seco limpia y frena la tanda real antes de `launchFilter`; la regla de escenarios nuevos lee el `battery.md` de `origin/develop` con `deps.git`.

**Tech Stack**: Node (`.mjs`), `node:crypto` (sha256), Vitest con `memoryFs` en `cli/test/kit/headless/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque 2 tasks encadenadas por el `.left.txt` de la Task 1, un error lo caza el test de su task y el plan cabe en un contexto (recomendado: `execution: auto` en `sdd-kit.json`). Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — todo queda dentro de `tests/headless/`: `deps` gana un `git` en el contrato que ya comparten `battery.mjs` y `real-deps.mjs`, sin módulo ni dependencia nuevos.

## Restricciones globales

### De código

- Mensaje del freno sin marca, literal: `sin pasada en seco del molde actual: <ids separados por ", "> — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE`, código 4.
- Mensaje del escenario nuevo sin declarar, literal: `<id> es nuevo y no declara su punto: añade s.leave o una fila mold:`, código 4.
- Aviso de base ilegible, literal: `sin origin/develop: no compruebo escenarios nuevos`.
- Marca en `RUNS_DIR/dry/<PHASE>/checked/<id>.txt`, `PHASE` por omisión `red`.
- Huella: sha256 de los ficheros de la carpeta de la batería salvo `battery.md` y los de nombre que empieza por `.` en su raíz (enmienda de la decisión 2: dentro de los moldes entran), ordenados por ruta relativa con `/`, contenido de CRLF a LF; más las celdas `Petición` y `Molde` de la fila y sus filas `mold:`. No entran `n`, `Umbral` ni `Modelo`.
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); un comentario solo dice el porqué que el código no muestra.

### De proceso

- Native: la sesión implementa; revisión final de `sdd-verify` con los ejes de la decisión 1.
- Commits: tipo/scope en inglés, título y cuerpo en castellano; uno por task al quedar limpia (`commit-milestones.md`); `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Una carpeta de batería con subcarpetas (`mold-*/`, `fixtures/`) → la huella recorre los ficheros de dentro y un cambio en uno de ellos la cambia · Task 2, `la huella recorre subcarpetas`.
- Un escenario con `n` = 2 donde solo una etiqueta registra `s.leave` → cuenta como declarado · Task 2, `nuevo con una etiqueta vacía y otra no deja marca`.
- `SCENARIOS` en la tanda real con un escenario marcado y otro no → frena nombrando solo el no marcado · Task 2, `frena nombrando solo los escenarios sin marca`.
- Una marca de una huella vieja tras cambiar la celda `Molde` → frena con «sin pasada en seco» · Task 2, `cambiar subject.mjs, un fichero o la celda Molde vuelve a frenar`.
- Un `s.leave` que falla en seco → `.left.txt` lleva lo que corrió hasta el fallo y no hay marca · Task 1, `en seco guarda la salida de s.leave también al fallar`; Task 2, `un molde roto no deja marca`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una huella sobre ficheros y celdas, una marca de texto; sin estado commiteado.
- [x] **YAGNI gate**: sin método nuevo en `fs`, sin válvula de escape.
- [x] **Brownfield gate**: la rama de seco sigue igual para los tests actuales; `run.mjs` y `campaign.mjs` intactos.
- [x] **Constitution check**: Art. X (comentarios); regla 6 de `CLAUDE.md`: ninguna skill cambia.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `tests/headless/lib.mjs` — `commandFailure` escribe en seco `<OUT>/<etiqueta>.left.txt`; cabecera, línea de `s.leave`.
- `tests/headless/battery.mjs` — huella, marca, regla de nuevos, freno en `runBattery`, cabecera.
- `tests/headless/real-deps.mjs` — `git` en `realDeps()`.
- `cli/test/kit/headless/lib.test.ts`, `cli/test/kit/headless/battery.test.ts` — tests.
- `.docs/sdd/steering/operations.md` — punto (8) de «Comprobación previa de cada escenario».

**NO se tocan**:

- `tests/headless/campaign.mjs`, `tests/headless/run.mjs` — decisión 7 de la spec.
- `skills/` — decisión 8 de la spec.
- `tests/batteries/*` — los escenarios de la base no tienen que declarar nada.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un `subject.mjs` deja ficheros en la carpeta de la batería y la huella cambia entre seco y real | baja | el freno para siempre ese escenario | la huella se calcula antes de lanzar en los dos modos; el criterio de punta a punta lo vería |
| `origin/develop` local desfasado marca como nuevo un escenario ya fusionado | media | pide declarar a un escenario viejo | aviso en `operations.md`: un `git fetch` lo resuelve |

### 1.8 Rollout

Directo: entra con el merge; la primera campaña tras él pide su pasada en seco.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — En seco, `lib.mjs` guarda la salida de `s.leave`

**Tras**: —
**Modelo**: hilo principal (Native)
**Tests RED**: hilo principal · `cli/test/kit/headless/lib.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/headless/lib.test.ts` → `Tests  <n> passed (<n>)`, sin `failed`

**Interfaces**:
- Consume: nada.
- Produce: en seco (`DRY_RUN=1`), al llegar `launch`, el fichero `join(s.OUT, `${s.LABEL}.left.txt`)`, escrito siempre (vacío si `s.left` está vacío). Por cada comando que corrió, en orden, un bloque `$ <comando>\ncódigo: <código>\n<stdout><stderr>\n`. Si un comando falla, el fichero lleva los bloques hasta ese comando incluido. Si falla antes una fila `mold:` (`rubricFailure`), no se escribe.

**Ficheros**: modificar `tests/headless/lib.mjs`, `cli/test/kit/headless/lib.test.ts`

- [ ] **Step 1: Tests RED** — en `lib.test.ts`, junto a los de `DRY_RUN: '1'`:
  - `en seco guarda la salida de s.leave en <etiqueta>.left.txt`: con `s.leave('node x', { code: 0, output: 'Norte' })` y un `shell` falso que devuelve `{ code: 0, stdout: 'Norte\n', stderr: '' }`, tras `launch`: `expect(fs.read(join(out, 'a-1.left.txt'))).toBe('$ node x\ncódigo: 0\nNorte\n\n')`.
  - `en seco sin s.leave escribe .left.txt vacío`: `expect(fs.read(join(out, 'a-1.left.txt'))).toBe('')`.
  - `en seco guarda la salida de s.leave también al fallar`: dos `s.leave`, el primero sale con 1 (esperado 0): `.left.txt` contiene `$ <primero>\ncódigo: 1\n` y no el segundo; `.mold.txt` existe.
  - `fuera de seco no escribe .left.txt`: sin `DRY_RUN`, `expect(fs.exists(join(out, 'a-1.left.txt'))).toBe(false)`.
- [ ] **Step 2: Verlos fallar** — el comando de «Verificación»: los tres de seco fallan por `ENOENT` del `.left.txt`.
- [ ] **Step 3: Implementación** — en `commandFailure(s, deps)` (`lib.mjs`), acumular el bloque de cada comando y escribir `${s.LABEL}.left.txt` en `s.OUT` con `deps.fs.write` antes de devolver, con fallo o sin él; `prepareRun` lo borra como borra `MOLD_FAILURE`. Cabecera de `lib.mjs`, línea de `s.leave`: añadir que en seco su salida queda en `<salida>/<etiqueta>.left.txt`, sin alargar el bloque más de una línea.
- [ ] **Step 4: Verificación** — el comando de «Verificación» en verde.
- [ ] **Step 5: Commit de la task** — `feat(headless): en seco, lib.mjs guarda la salida de s.leave en .left.txt`.

### Task 2 — `battery.mjs run` frena sin pasada en seco con la huella actual

**Tras**: Task 1
**Modelo**: hilo principal (Native)
**Tests RED**: hilo principal · `cli/test/kit/headless/battery.test.ts`
**Superficies**: tooling · docs
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/headless/battery.test.ts test/kit/word-budget.test.ts` → `Tests  <n> passed (<n>)`, sin `failed`

**Interfaces**:
- Consume: `<OUT>/<etiqueta>.left.txt` de la Task 1 (vacío sin `s.leave`; bloques `$ <comando>\ncódigo: …`).
- Produce: `export function moldFingerprint(batteryDir, row, moldRows, fs) → string` (sha256 hex); marca `RUNS_DIR/dry/<PHASE>/checked/<id>.txt` con `huella: <sha>\n` y, por etiqueta, `## <etiqueta>\n<contenido de .left.txt>`; `deps.git(args: string[]) → { code: number, stdout: string }`.

**Ficheros**: modificar `tests/headless/battery.mjs`, `tests/headless/real-deps.mjs`, `cli/test/kit/headless/battery.test.ts`, `.docs/sdd/steering/operations.md`

- [ ] **Step 1: Tests RED** — en `battery.test.ts`. Las tandas reales usan `env({ DRY_RUN: '' })`; `fakeDeps` gana un `git` opcional que se pasa por test. Una pasada en seco de prueba es `runBattery(env(), …)` con el `fakeDeps` de hoy más `fs.write(join(OUT_DRY, '<etiqueta>.left.txt'), …)` desde `launch`, donde `OUT_DRY = join(RUNS, 'dry', 'battery', 'out')`.
  - `frena sin marca con código 4 y no lanza`: `rejects.toMatchObject({ code: 4, message: 'sin pasada en seco del molde actual: r1, r2 — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE' })` con `STEPS: 'roadmap'`; `launched` vacío.
  - `tras la pasada en seco, la tanda real lanza`: seco y luego real con el mismo `fs`; `launched` de la real con `r1-1`, `r1-2`, `r2-1`.
  - `la marca lleva la huella y la salida de s.leave`: `fs.read(join(RUNS, 'dry', 'battery', 'checked', 'r1.txt'))` empieza por `huella: ` + 64 hex y contiene `## r1-1\n$ node x`.
  - `un molde roto no deja marca`: con `r1-1.mold.txt` en `OUT_DRY`, no existe `checked/r1.txt`; tampoco con un sujeto sin `tools.txt`.
  - `cambiar subject.mjs, un fichero o la celda Molde vuelve a frenar`: tres casos tras la marca; y `cambiar n no frena`.
  - `la marca es de su fase`: seco con `PHASE: 'red'`, real con `PHASE: 'green'` frena.
  - `la huella no cambia con CRLF, el orden de fs.list ni un fichero oculto`: `moldFingerprint` sobre dos `memoryFs` con `subject.mjs` en LF y CRLF da lo mismo; añadir `.DS_Store` no la cambia.
  - `la huella recorre subcarpetas`: cambiar `mold-x/a.md` la cambia.
  - `con SCENARIOS solo se marcan los lanzados` y `frena nombrando solo los escenarios sin marca`.
  - `una marca sobrevive a otra pasada en seco de otro escenario`.
  - Regla de nuevos, con `git` falso: `rev-parse` → 0 y `show` → la tabla con solo `r2`:
    - `nuevo sin declarar no deja marca y frena con su texto`: `r1` sin `mold:` y `.left.txt` vacío → `message` contiene `r1 es nuevo y no declara su punto: añade s.leave o una fila mold:`, código 4.
    - `nuevo con una etiqueta vacía y otra no deja marca`.
    - `nuevo con una fila mold: deja marca`.
    - `un escenario de la base sin declaraciones deja marca` (`r2`).
    - `cambiar la celda Molde de un escenario de la base lo hace nuevo`.
    - `batería ausente de la base: todos nuevos` (`show` → 128).
    - `sin origin/develop no aplica la regla y avisa`: `rev-parse` → 1; `log` contiene `sin origin/develop: no compruebo escenarios nuevos` antes de los veredictos.
  - En `describe('run --resume')`: `--resume sin marca frena` y `--resume con marca válida lanza`.
- [ ] **Step 2: Verlos fallar** — el comando de «Verificación»: los nuevos fallan; los actuales siguen en verde.
- [ ] **Step 3: Implementación** — en `battery.mjs`:
  - `moldFingerprint(batteryDir, row, moldRows, fs)`: recorrido de la decisión 3; por fichero, `<ruta relativa con />\n<contenido sin \r>\n`; después `Petición`, `Molde` y la celda `Falla si…` de cada fila `mold:`; `createHash('sha256')`.
  - `moldChecks(batteryPath, id, fs = fileFs)`: el `fs` pasa a parámetro para reutilizarlo con `deps.fs`.
  - `baseRows(table, deps)`: `null` si la base es ilegible (decisión 5 del plan), `[]` si la batería no está en la base, o las filas de la base; con `null`, `deps.log` del aviso literal.
  - `isNew(row, base)`: `base !== null && !base.some((old) => old.Id === row.Id && old.Molde === row.Molde)`.
  - Tras el veredicto de una pasada en seco: escribir la marca de cada escenario lanzado con todas sus etiquetas con `tools.txt`, ninguna con `.mold.txt` y, si es nuevo, con fila `mold:` o algún `.left.txt` con texto.
  - En `runBattery`, sin `DRY_RUN=1`, tras `syntaxError` y antes de `launchFilter`: comparar la huella de cada escenario seleccionado con la primera línea de su marca y lanzar `BatteryError` con código 4 y las líneas de la decisión 6 del plan.
  - Cabecera: la línea de `run` nombra el freno y el código 4, y la de códigos de salida añade el 4.
  - En `real-deps.mjs`, `git: (args) => { const r = spawnSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' }); return { code: r.status ?? 1, stdout: r.stdout ?? '' }; }`.
- [ ] **Step 4: `operations.md`** — reescribir el punto (8) de «Comprobación previa de cada escenario» (71 palabras hoy, desde «(8) con `DRY_RUN=1`» hasta «(0147 a 0365).») en 71 o menos: `battery.mjs run` no lanza sin la pasada en seco con la huella actual; en ella la suite del molde sale verde salvo sus RED, cada THEN tiene sus datos y ninguna línea lleva `molde roto`; un escenario nuevo declara su punto con `s.leave` o una fila `mold:` probada plantándola; la marca guarda la salida de `s.leave`.
- [ ] **Step 5: Verificación** — el comando de «Verificación» en verde; `word-budget.test.ts` con `operations.md` ≤ 20927.
- [ ] **Step 6: Criterio de punta a punta** — una batería de juguete en el scratchpad (`battery.md` de un escenario, `subject.mjs` con `initSubject`, un `s.leave('node -e 0')` y `s.launch`), `CLAUDE_BIN` a un `.mjs` falso, `KIT_DIR` a `git archive HEAD:dist` en el scratchpad: `node tests/headless/battery.mjs run` sin `DRY_RUN` → código 4 y ningún `tools.txt`; con `DRY_RUN=1` → marca; otra vez sin `DRY_RUN` → lanza. Borrar la batería de juguete al acabar.
- [ ] **Step 7: Commit de la task** — `feat(headless): battery.mjs run no lanza sin pasada en seco del molde actual`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,2h
- Estimación de implementación: 1,5h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,4h
- Base de la estimación: 2 tasks sobre código leído (`battery.mjs`, `lib.mjs`), ~25 tests nuevos con `memoryFs`; la incertidumbre es el criterio de punta a punta con un sujeto real de `lib.mjs`.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Criterio de hecho de la spec: Task 2, Step 6
- [ ] Spec satisfecha: cada requisito tiene su task (§4)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Freno sin marca, código 4, sin sujetos (decisión 5) → Task 2, `frena sin marca con código 4 y no lanza`. ✓
- Tras la pasada en seco, lanza (criterio de hecho) → Task 2, `tras la pasada en seco, la tanda real lanza` y Step 6. ✓
- Marca con huella y salida de `s.leave` (decisión 4) → Task 1, `.left.txt`; Task 2, `la marca lleva la huella y la salida de s.leave`. ✓
- Molde roto o sujeto sin terminar no marca (decisión 3) → Task 2, `un molde roto no deja marca`. ✓
- Huella: ficheros, celdas, `mold:`, sin `n` (decisión 2) → Task 2, `cambiar subject.mjs, un fichero o la celda Molde vuelve a frenar`, `cambiar n no frena`. ✓
- Huella estable (decisión 2) → Task 2, `la huella no cambia con CRLF, el orden de fs.list ni un fichero oculto`. ✓
- Marca por fase (decisión 1) → Task 2, `la marca es de su fase`. ✓
- Las marcas sobreviven (decisión 1) → Task 2, `una marca sobrevive a otra pasada en seco de otro escenario`. ✓
- Filtros y `--resume` (decisiones 3 y 5) → Task 2, `con SCENARIOS solo se marcan los lanzados`, `--resume sin marca frena`, `--resume con marca válida lanza`. ✓
- Escenario nuevo declara su punto (decisión 12) → Task 2, los siete tests de la regla de nuevos. ✓
- Punto (8) a ≤ 71 palabras (decisión 9) → Task 2, Step 4 y `word-budget.test.ts`. ✓
- Cabecera de `battery.mjs` (decisión 10) → Task 2, Step 3; lo ve la revisión final. ✓
- `run.mjs`, `campaign.mjs`, `skills/` intactos (decisiones 7 y 8) → N/A, §1.1 «NO se tocan». ✓
- Review Focus → Task 1 y Task 2, los tests nombrados en la sección. ✓
