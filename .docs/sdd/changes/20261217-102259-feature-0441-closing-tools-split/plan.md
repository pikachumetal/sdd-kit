---
id: 20261217-102259-feature-0441-closing-tools-split
feature: 0441
title: Plan de implementación — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager
spec: ./spec.md
status: approved
created: 2026-12-17
---

# Plan de implementación — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager

## Decisiones que he tomado yo — valida estas

1. Modelo: las dos tasks las hace esta sesión (Native, spike), sin despachos salvo la revisión final.
2. Ejecución: native, por carril (un spike siempre es Native).
3. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre `orders.mjs`, el cambio en `steps.mjs` y `research.md`. Sin eje Arquitectura.
4. El mínimo cambio en `steps.mjs` de la 0440 (decisión 10 de la spec): `measureFeature` devuelve además `ctx` y `lines`, sin tocar lo que ya devuelve. Con eso, `orders.mjs` etiqueta cada orden con `labelAt` igual que la 0440, y las cifras de `out/` de la 0440 no cambian.
5. La muestra no sale de `sampleFeatures` (fechas de carpeta y `MERGED_BEFORE` de la 0440). `orders.mjs` la saca de los transcripts: features con `sdd-validate` cargado de la caché `3.2.0` o `3.2.1` (`Base directory … sdd-kit/<versión>/skills/sdd-validate`), con merge en `dev` antes de `2026-12-17T10:22:59Z` (arranque del spike) según `mergeOf`. Va a la 3.2.1 si cargó `sdd-validate` y `sdd-archive` solo de la 3.2.1; si no, solo a la 3.2.x.
6. Coste estimado: 1,1 h de sesión, sin sujetos; revisión final ~3 $.
7. Review Focus: 5 entradas; ver la sección.

**Goal**: partir por orden y por fichero los minutos de herramientas del guion, los documentos y la gate de las features de document-manager de la 3.2.x, y sacar la lista de candidatos a quitar o juntar.

**Architecture**: `orders.mjs` llama a `measureFeature` de la 0440 por cada feature de la muestra, recorre las respuestas del hilo de `lines`, empareja cada `tool_use` con su `tool_result` o su `task-notification`, le pone el paso con `labelAt` y la clave de la decisión 4, y escribe `out/orders.md`. `research.md` cita sus tablas con su comando.

**Tech Stack**: Node (`.mjs`, importando `.ts` de `cli/src/session/` como `steps.mjs` de la 0440), `git -C D:/code/gco/document-manager`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo scripts y documentos en carpetas de `changes/`.

## Restricciones globales

### De código

- Pasos medidos: `guion`, `documentos` y `gate N`, con el etiquetado de `labelAt` de la 0440 sin cambios. Una orden de gate (la que casa `gateOf`) cuenta en la tabla de la gate aunque `labelAt` la ponga en otro paso, y la tabla dice en qué paso cayó.
- Duración: en primer plano, de `tool_use` a su `tool_result`. En segundo plano (`run_in_background: true`), del `tool_use` a la `task-notification` de su tarea, y su espera del hilo = intersección con los `runSpans` de la línea. El ahorro de una orden en segundo plano cuenta solo la espera.
- Clave: `Bash`/`PowerShell` → `moon run <pN>:<tarea>`, `git <sub>`, `sdd <verbo> <subverbo>`, `node <nombre del script>`, `dotnet <sub>`, `pnpm <sub>`, o la primera palabra. `Read`/`Edit`/`Write`/`Grep`/`Glob` → `<herramienta> <tipo>` con tipo en `spec.md`, `plan.md`, `walkthrough.md`, `timing.json`, `review.md`, `ROADMAP.md`, `debt.md`, `operations.md`, `capabilities/`, `field-reports/`, `kit-feedback/`, `código .<ext>`, `otro`. `Agent` → `Agent <agentRole>`. `Skill` → `Skill <nombre>`.
- Repetida: el mismo texto de comando, o la misma herramienta sobre la misma ruta, dos o más veces en el mismo paso de la misma feature; sus minutos, de la segunda vez en adelante.
- Sin dominio: ninguna ruta en las salidas, solo su tipo; proyectos de moon como `p1`, `p2`… por orden de aparición. Antes de escribir `out/orders.md`, si el texto contiene un nombre de carpeta de `D:/code/gco/document-manager/.docs/sdd/changes/` (sin el sello de hora) o de proyecto de moon de document-manager, stderr con el nombre y código 1.
- Cuadre: por feature y paso, suma de primer plano + espera de segundo plano = minutos de herramientas (`exec`) del paso en `measureFeature`, ±1 min. Si no, stderr con feature, paso y diferencia, y el script sigue (el cuadre se informa, no para). Tablas hasta cubrir el 90 % del paso en la mediana; resto en «otras».
- La 1133 (hueco `<synthetic>` de 551 min) cuenta en las tablas por orden y va marcada `†` en los totales por paso.
- Solo lectura sobre document-manager: ninguna escritura fuera de las carpetas de la 0440 y la 0441.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la decisión 3.

## Review Focus

- Una orden sin `tool_result` (sesión cortada, compactación) → no suma minutos y se cuenta aparte como «sin cierre» · Task 1, línea de resumen de `orders.mjs`.
- Una orden en segundo plano cuyo aviso cae en otra sesión o no llega → duración hasta el final de la línea, marcada «sin aviso» · Task 1, tabla de la gate.
- Una feature sin el paso (guion o gate) → no entra en el n de ese paso; la mediana es de las que lo tienen · Task 1, columna n.
- Un comando con varias órdenes encadenadas (`a && b`) → clave por la primera orden reconocida, y si hay una gate en la cadena, clave de gate · Task 1, tabla de la gate.
- Un `Read` sobre un fichero de la carpeta del cambio de document-manager → tipo por nombre de fichero, nunca la ruta · Task 1, comprobación sin dominio.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script sobre `measureFeature`, sin repetir su etiquetado.
- [x] **YAGNI gate**: nada abstraído; un solo consumidor.
- [x] **Constitution check**: Art. VII (por su flujo), Art. X (restricciones de código), Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/`):

- `orders.mjs` — muestra, órdenes por paso, repeticiones, gate de la 3.2.1, cuadre y comprobación sin dominio.
- `out/orders.md` — salida.
- `research.md` — calcado de `research-template.md`.

**Modificar**:

- `.docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs` — `measureFeature` devuelve también `ctx` y `lines` (decisión 4).

**NO se tocan**: `cli/src/session/`, las salidas `out/` de la 0440 y document-manager.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El cuadre no sale porque `exec` incluye el hueco hasta una `task-notification` sin orden de la que colgarlo | media | órdenes que no suman el paso | la diferencia va en una fila «espera a segundo plano sin orden» y se nombra en `research.md` |
| n de la 3.2.1 = 5, y de la gate menos | alta | medianas frágiles | cada tabla da su n; candidatos con n < 5 en la 3.2.1 salen como indicio, con su cifra de la 3.2.x |
| Un nombre de dominio se cuela en un nombre de tarea de moon | baja | fuga a un repo público | la comprobación sin dominio para el script |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `orders.mjs`: órdenes por paso, repeticiones y gate

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1, O2 y O3 · `node .docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/orders.mjs` → `out/orders.md` · §3 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `node .docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/orders.mjs` → última línea `features: <n> en 3.2.x · <m> en 3.2.1 · cuadre: <k> diferencias > 1 min · sin dominio: sí`, código 0; y `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs` sigue dando su última línea de antes (`pasos = reloj: sí`).

**Interfaces**:
- Consume: de `steps.mjs` de la 0440, `measureFeature(feature, { roots })` → `{ feature, steps, ctx, lines, … }`, `labelAt(time, ctx, tools)`, `mergeOf(branch)`, `quantile(values, q)`, `DM`, `DM_CHANGES`; de `cli/src/session/transcripts.ts`, `defaultProjectsRoots`.
- Produce: `out/orders.md` con, por paso (`guion`, `documentos`, `gate`) y por porción (3.2.x, 3.2.1), la tabla `Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso`; la tabla de repetidas `Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana)`; la tabla de la gate de la 3.2.1 `Feature | Pasada | Plano | Duración | Espera del hilo | Paso donde cae`; y el cuadre por feature y paso.

**Ficheros**: modificar `steps.mjs` de la 0440; crear `orders.mjs` y `out/orders.md`.

- [ ] **Step 1: Export** — en `measureFeature`, añadir `ctx, lines` al objeto devuelto. Correr `steps.mjs` de la 0440 y comprobar que su última línea no cambia.
- [ ] **Step 2: Muestra** — `sampleOf(roots): { feature, slice }[]`, con la regla de la decisión 5; `feature` con la forma de `sampleFeatures` (`id`, `folder`, `version`, `branch`, `worktree`, `merge`).
- [ ] **Step 3: Órdenes** — `ordersOf(measured): Order[]`, con `Order = { key, raw, step, gate, background, from, to, waitMillis, closed }`, por las Restricciones «Duración», «Clave» y «Repetida».
- [ ] **Step 4: Tablas y cuadre** — `out/orders.md` con las tablas de «Produce», el 90 % y «otras», la marca `†` de la 1133 y el cuadre.
- [ ] **Step 5: Sin dominio** — la comprobación de la Restricción «Sin dominio» antes de escribir.
- [ ] **Step 6: Verificación** — los dos comandos de «Verificación».
- [ ] **Step 7: Commit de la task**.

### Task 2 — `research.md`: tablas por paso y candidatos

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1–O4 · `out/orders.md` · `research.md` §2 (objetivos con estado), §3 (medidas), §4 (candidatos y recomendación) y §5 (filas `R`).
**Superficies**: docs.
**Verificación**: cada cifra de `research.md` está en `out/orders.md` o lleva su cuenta escrita; cada candidato lleva minutos ahorrados por feature con la cuenta, su n y su riesgo (qué comprobación se pierde y si algún escape de la 0440 §3.3 pasó por ella); cada fila `R` lleva carril y coste esperado con las medianas por carril de `estimation-log.md`; ni una ruta ni un nombre del dominio de document-manager.

**Interfaces**:
- Consume: `out/orders.md`; `research.md` de la 0440 §3.2 y §3.3.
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
- Base de la estimación: dos tasks; la 0440 (spike, dos scripts y su research) y la mediana de spikes de la fila (0383, 0,82 h; 0398, 1,41 h). Aquí hay un script sobre `measureFeature` ya hecho.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec (O1–O4)
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 — tabla de órdenes por paso con n, veces, mediana y p90, 3.2.x y 3.2.1 aparte, 90 % y cuadre → Task 1, `out/orders.md` y última línea. ✓
- O2 — repetidas con n y minutos → Task 1, tabla de repetidas. ✓
- O3 — gate de la 3.2.1 con duración, espera y paso → Task 1, tabla de la gate. ✓
- O4 — candidatos con ahorro, n y riesgo, filas `R` → Task 2. ✓
- Decisión 6 (sin dominio, para si aparece) → Task 1, Step 5, y Task 2, verificación. ✓
- Decisión 9 (filas `R` las escribe el cierre) → `sdd-archive`. ✓
- Decisión 10 (mínimo cambio en `steps.mjs`, dicho en el walkthrough) → Task 1, Step 1; el walkthrough, en el cierre. ✓
- La 1133 marcada (decisión con el dev-lead) → Task 1, Step 4. ✓
- Review Focus → Task 1, sus cinco líneas. ✓
