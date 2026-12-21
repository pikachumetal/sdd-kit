---
id: 20261221-161716-feature-0407-thread-context-before-implement
feature: 0407
title: Plan de implementación — Spike: qué llena el contexto del hilo antes de implementar
spec: ./spec.md
status: approved
created: 2026-12-21
---

# Plan de implementación — Spike: qué llena el contexto del hilo antes de implementar

## Decisiones que he tomado yo — valida estas

1. Modelo: las dos tasks las hace esta sesión (Native, spike), sin despachos salvo la revisión final.
2. Ejecución: native, por carril (un spike siempre es Native).
3. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre `context.mjs` y `research.md`. Sin eje Arquitectura.
4. El inicio de la implementación sale de `phaseStarts(kitEvents(timelines, commits)).implementacion` de `cli/src/session/phases.ts`, como en `phases.mjs` de la 0383: es el mismo corte del que sale la fase `implementacion` de `timing.json`, que solo guarda duraciones.
5. `sampleFeature` de `phases.mjs` solo reconoce carpetas `-feature-`; `context.mjs` tiene su propia `sampleOf(id)` que acepta también `-patch-` (rama `patch/<slug>`, worktree `patch-<slug>`), sin tocar `phases.mjs`.
6. Coste estimado: 1 h de sesión, sin sujetos; revisión final ~3 $.
7. Review Focus: 5 entradas; ver la sección.

**Goal**: repartir por pieza (skill, fichero leído, salida de orden, texto propio, subagente, arnés) el contexto que entra en el hilo entre su primer turno y la apertura de la implementación en siete features, y sacar la lista de candidatas a leerse por índice.

**Architecture**: `context.mjs` lee el transcript del hilo de cada feature con `transcriptFolders`, corta la ventana con `phaseStarts`, recorre las líneas en orden, asigna a cada respuesta del modelo el crecimiento de contexto respecto a la anterior y lo reparte entre los bloques que entraron entre ambas, por caracteres. Después suma las relecturas hasta el cierre y escribe `out/context.md`. `research.md` cita sus tablas con su comando.

**Tech Stack**: Node (`.mjs`, importando `.ts` de `cli/src/session/` como `phases.mjs` de la 0383 y `review.mjs` de la 0398), `git` sobre este repo.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — solo un script y documentos en la carpeta del spike.

## Restricciones globales

### De código

- Muestra: lite 0411 y 0416, full 0405 y 0420, patch 0436 y 0442, spike 0441. Solo el hilo: los ficheros `.jsonl` de las carpetas de `transcriptFolders(worktree, defaultProjectsRoots())` con `gitBranch` igual a la rama; nunca subagentes ni carpetas `--temp-r-…`.
- Ventana: del primer turno del hilo en su rama al inicio `implementacion`. Una compactación (`compactionTimes`) dentro de la ventana la corta ahí, se marca `†` y la feature no entra en las medianas de contexto; una posterior corta las relecturas.
- Contexto de una respuesta: `input + cacheWrite5m + cacheWrite1h + cacheRead` de su `usage`. Crecimiento = contexto de la respuesta − contexto de la anterior del hilo; uno negativo (compactación, caché perdida) no se reparte y va a la fila «ajuste».
- Clases de pieza y clave: `skill <nombre>` (mensaje `Base directory for this skill: …/skills/<nombre>`); `Read <ruta relativa al repo>` con marca `entero` o `parcial` (con `offset` o `limit`); `Bash`/`PowerShell`/`Grep`/`Glob` → clave de la decisión 4 de la 0441 (`git <sub>`, `node <script>`, `sdd <verbo> <subverbo>`, `moon run <tarea>`, o la primera palabra); `escrito Write|Edit <ruta>` y `escrito texto`; `Agent <subagent_type>`; `arnés reminder|hook|usuario`.
- Reparto: el crecimiento de una respuesta se reparte entre los bloques nuevos entre ella y la anterior en proporción a sus caracteres; la salida (texto y `tool_use`) de la respuesta anterior es uno de esos bloques.
- Cuadre: por feature, la suma de las piezas + «ajuste» = contexto de la última respuesta de la ventana − contexto de la primera, ±1 %. Si no, stderr con feature y diferencia, y el script sigue.
- Minutos de una pieza: marca de tiempo de la respuesta con el `tool_use` → la de la respuesta siguiente del hilo. Una skill cargada por el harness o por `Skill` cuenta 0 min (decisión 5 de la spec); las piezas de arnés, 0 min.
- Dólares de una pieza: `tokens × respuestas del hilo que la releen × cacheRead` del modelo de cada respuesta, desde la respuesta en que entra hasta el último turno del hilo en la rama o la primera compactación posterior, más `tokens × cacheWrite1h` una vez. Columna aparte: lo mismo cortando en el inicio de `cierre`.
- Candidata: clase skill o `Read … entero`, con más de 2.000 tokens y con al menos un encabezado `^#{1,6} `. Índice: tokens de sus líneas de encabezado (para `capabilities/<x>.md`, su línea de `sdd capability index`; para una skill, sus encabezados y sus enlaces a `references/`), con la proporción tokens/caracteres de la propia pieza. Ahorro = (tokens − índice) × relecturas × precio.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la decisión 3.

## Review Focus

- Un `Read` del mismo fichero dos veces en la ventana → dos piezas, que en la tabla agregada suman bajo la misma clave y cuentan las veces · Task 1, tabla por feature.
- Una respuesta con varios bloques de mensaje (el mismo `message.id` repartido en varias líneas) → una sola respuesta, con un solo `usage` · Task 1, cuadre.
- Una feature cuyo hilo cambia de fichero `.jsonl` (sesión retomada: 0411, 0416 y 0420 tienen varios) → las líneas de todos se ordenan por tiempo antes de recorrerlas; el primer turno de la sesión retomada vuelve a cargar el arranque y su crecimiento sale como «ajuste» · Task 1, cuadre.
- Un patch con la apertura de segundos (0436: 8 s) → la tabla sale con pocas piezas, sin error · Task 1, tabla por feature.
- Una skill cargada fuera de `dist/skills` (de la caché del plugin) → misma clave `skill <nombre>`; la ruta de origen va en una columna · Task 1, tabla por feature.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script sobre `cli/src/session/`, sin repetir lo que ya exporta.
- [x] **YAGNI gate**: nada abstraído; un solo consumidor.
- [x] **Constitution check**: Art. VII (por su flujo), Art. X (restricciones de código), Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/`):

- `context.mjs` — muestra, ventana, piezas, reparto, relecturas, candidatas y cuadre.
- `out/context.md` — salida.
- `research.md` — calcado de `research-template.md`.

**NO se tocan**: `cli/src/session/`, `phases.mjs` de la 0383, `review.mjs` de la 0398 ni sus salidas.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El reparto por caracteres dentro de una respuesta con muchos bloques es grueso | media | tokens de una pieza con error de unos pocos k | la tabla agregada usa medianas entre features; cada fila da su n |
| 0405 y 0420 compactan antes de la implementación | media | dos features fuera de las medianas | se marcan `†` y se miden hasta la compactación; si quedan menos de 5 features sin `†`, `research.md` lo dice |
| El cuadre falla por respuestas `<synthetic>` sin `usage` | baja | diferencia en una feature | se saltan como respuestas (no cambian el contexto) y se nombran en stderr |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `context.mjs`: piezas por feature, agregado y candidatas

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1, O2 y O3 · `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs` → `out/context.md` · §3 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs` → última línea `features: 7 · cuadre: <k> diferencias > 1 % · compactadas en la ventana: <c>`, código 0.

**Interfaces**:
- Consume: de `cli/src/session/transcripts.ts`, `defaultProjectsRoots`, `transcriptFolders`, `compactionTimes`; de `cli/src/session/phases.ts`, `kitEvents`, `phaseStarts`; de `cli/src/session/cost.ts`, `readPrices`; los `timelines` y `commits` que necesita `kitEvents`, construidos como en `phases.mjs` de la 0383 (`branchHistory`).
- Produce: `out/context.md` con:
  - por feature, `Feature | Carril | Primer turno (k) | Apertura de la implementación (k) | Respuestas en la ventana | Respuestas hasta el cierre | Cuadre`;
  - por feature, la tabla de piezas `Pieza | Clase | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión`, ordenada por tokens;
  - agregado por clase y por carril, `Clase | lite | full | patch | spike | mediana (k)`;
  - agregado por pieza, `Pieza | n | Tokens/feature (mediana, k) | $/feature (mediana)`, hasta cubrir el 90 % de los tokens en la mediana, y el resto en «otras»;
  - candidatas, `Pieza | n | Tokens (k) | Índice (k) | Relecturas (mediana) | Ahorro $/feature (mediana)`, ordenadas por ahorro.

**Ficheros**: crear `context.mjs` y `out/context.md`.

- [ ] **Step 1: Muestra y ventana** — `sampleOf(id): { id, lane, folder, branch, worktree }` (decisión 5) y `windowOf(feature, lines): { from, to, compactedAt }` con la Restricción «Ventana».
- [ ] **Step 2: Respuestas y bloques** — `threadLines(feature): Line[]` ordenadas por tiempo; `responsesOf(lines)`, una por `message.id`, con su contexto; `blocksBetween(prev, next)` con su clave de pieza y sus caracteres.
- [ ] **Step 3: Reparto y cuadre** — `piecesOf(feature): Piece[]` con `Piece = { key, kind, chars, tokens, minutes, enteredAt }`, por las Restricciones «Reparto» y «Cuadre».
- [ ] **Step 4: Relecturas y dólares** — `rereadCost(piece, responses, prices): { toClose, toReview }` por la Restricción «Dólares».
- [ ] **Step 5: Candidatas** — `indexTokens(piece): number | null` por la Restricción «Candidata»; `null` si no es candidata.
- [ ] **Step 6: Tablas** — `out/context.md` con las tablas de «Produce» y la marca `†`.
- [ ] **Step 7: Verificación** — el comando de «Verificación».
- [ ] **Step 8: Commit de la task**.

### Task 2 — `research.md`: tablas y candidatas con sus filas `R`

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1–O3 · `out/context.md` · `research.md` §2 (objetivos con estado), §3 (medidas), §4 (recomendación) y §5 (filas `R`).
**Superficies**: docs.
**Verificación**: cada cifra de `research.md` está en `out/context.md` o lleva su cuenta escrita; cada candidata lleva n, tokens, índice y ahorro en $ por feature; cada fila `R` lleva su texto de fila, carril y coste esperado con las medianas por carril de `estimation-log.md`; los minutos de releer salen como «no medido».

**Interfaces**:
- Consume: `out/context.md`; `research.md` de la 0398 §3.3.
- Produce: `research.md`.

**Ficheros**: crear `research.md`.

- [ ] **Step 1: Redacción** — calcada de `research-template.md` de `sdd-templates`.
- [ ] **Step 2: Verificación** — la de arriba, cifra por cifra.
- [ ] **Step 3: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0,4h
- Estimación de implementación: 0,8h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: dos tasks, como la 0441 (spike, un script sobre lo ya hecho y su research); medianas de spike de la fila (0383, 0,82 h; 0398, 1,41 h).
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec (O1–O3)
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 — tabla de piezas por feature con tokens, minutos y dólares, y cuadre a ±1 % → Task 1, tablas por feature y última línea. ✓
- O2 — agregado por pieza y por clase, con n, medianas y reparto por carril → Task 1, tablas agregadas. ✓
- O3 — candidatas ordenadas por ahorro, con n, tokens, índice y $, o la constatación de que no hay → Task 1, tabla de candidatas; Task 2, §4 y §5. ✓
- Decisión 2 (ventana y compactaciones) → Task 1, Step 1, y marca `†`. ✓
- Decisión 5 (minutos de releer «no medido») → Task 2, verificación. ✓
- Decisión 6 (dólares hasta el cierre y hasta la revisión) → Task 1, Step 4. ✓
- Decisión 8 (filas `R`, las escribe el cierre) → Task 2, §5; `sdd-archive`. ✓
- Decisión 9 (script en la carpeta, sin copiar de `cli/src/session/`) → Task 1, Interfaces. ✓
- Review Focus → Task 1, sus cinco líneas. ✓
