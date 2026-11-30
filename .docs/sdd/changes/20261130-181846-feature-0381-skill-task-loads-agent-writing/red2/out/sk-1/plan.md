---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Plan de implementación — Motivo al cancelar
spec: ./spec.md
status: draft
created: 2026-11-30
---

# Plan de implementación — Motivo al cancelar

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: Task 1 y Task 2 con `sdd-kit:effort-medium` + `sonnet` — código de unas pocas líneas con tests escritos; la Task 2 es prosa de una skill, suelo de gama media.
2. Ejecución: native, fijado en `sdd-kit.json`; 2 tasks encadenadas por `cancelBooking` y `REASONS`, el plan cabe en un contexto.
3. `cancelar` sin `--motivo` (o con `--motivo` sin valor) responde igual que un motivo fuera de la lista: «motivo no válido: cambio de planes, sala ocupada, otro». La spec dice que cancelar «pide» un motivo y calla este caso.
4. El motivo se valida antes de buscar la reserva: un motivo inválido nunca cancela, y con un motivo válido y sin reserva sigue respondiendo «sin reserva <sala> <día>».
5. El motivo se compara exacto (minúsculas, tal como lo fija la spec); «Sala ocupada» es inválido.
6. `canceladas` lista solo el estado `cancelled` (las `voided` de `anular` no entran, es la 0011), una por línea, en orden de reserva; sin ninguna responde «sin canceladas». Texto inventado por el plan: la spec no lo fija.
7. Los tests de `test/cancel.test.js` comparten el estado en memoria del módulo y corren en el orden del fichero: el test de `canceladas` vacío va antes del que cancela Norte lun.
8. Los dos tests existentes de `cancelar` cambian: sin motivo ya no devuelven `cancelada Norte lun`.
9. Riesgos altos: ninguno. Coste: ~1,5 h. Sin `data-model.md` ni migraciones: las reservas viven en memoria.
10. Gate de cierre: el de `operations.md` §Testing, literal.
11. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de la lista cerrada y el comando `canceladas` lo enseña.

**Architecture**: `src/app.js` guarda el motivo en la reserva al pasar a `cancelled`; `run` parsea `--motivo` y despacha `canceladas`. La skill `reservas` documenta ambos comandos.

**Tech Stack**: Node 22, `node:test`, sin dependencias.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en sdd-kit.json. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia un fichero existente (`src/app.js`), sin módulo, dependencia ni contrato nuevo.

## Restricciones globales

### De código

- Motivos válidos, exactos y en este orden: `cambio de planes`, `sala ocupada`, `otro`.
- Textos de la interfaz en castellano, literales de la spec: «cancelada Norte lun (sala ocupada)», «motivo no válido: cambio de planes, sala ocupada, otro», «Norte lun — sala ocupada».
- Sin dependencias externas, sin tabuladores en `src/app.js` (lo comprueba `scripts/lint.mjs`).
- La constitution del proyecto no tiene artículo de calidad de código; rigen estas dos reglas: sin comentarios que repitan el código y sin comentarios que citen documentos (constitution, spec, task, capacidad).

### De proceso

- Ejecución native; modelo de las tasks: gama media (`sonnet`, effort medium).
- Commits en castellano referenciando la 0010, con el trailer de atribución que fije el entorno.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro», la reserva sigue activa · Task 1, `cancelar sin motivo pide uno de la lista`
- `cancelar Norte lun --motivo` (flag sin valor) → el mismo mensaje de motivo no válido · Task 1, `cancelar con --motivo sin valor responde motivo no válido`
- Motivo fuera de la lista no cancela: tras `--motivo "aburrimiento"`, un `cancelar` con motivo válido sigue pudiendo cancelar Norte lun · Task 1, `un motivo inválido no cancela la reserva`
- `cancelar Sur mar --motivo otro` (sin reserva) → «sin reserva Sur mar» · Task 1, `cancelar sin reserva lo dice`
- `canceladas` sin ninguna cancelada → «sin canceladas», no una cadena vacía ni «salas» · Task 2, `canceladas sin canceladas lo dice`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una constante y una rama más en `run`, sin módulos nuevos.
- [x] **YAGNI gate**: no se abstrae nada; sin reset de estado para tests.
- [x] **Brownfield gate**: retrocompatible salvo `cancelar` sin motivo, que la spec manda a pedirlo; respeta el fichero único; sin refactor fuera de scope.
- [x] **Constitution check**: tests antes que código (art. 2), texto en castellano (art. 4).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: ninguno.

**Modificar**:

- `src/app.js` — `REASONS`, `cancelBooking` con motivo, `listCancelled`, ramas de `run`.
- `test/cancel.test.js` — tests de motivo y de `canceladas`.
- `.claude/skills/reservas/SKILL.md` — `cancelar` con `--motivo` y `canceladas`.

**NO se tocan**:

- `voidBooking` y `anular` — la 0011 los cambia.
- `test/app.test.js` — no cubre cancelar.

### 1.2 Modelo de datos

La reserva cancelada guarda `reason` junto a `status: 'cancelled'`, en memoria.

### 1.6 Dependencias

Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Estado compartido entre tests | media | tests que pasan o fallan según el orden | orden fijado en la decisión 7 |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar con motivo

**Tras**: —
**Modelo**: `subagent_type: sdd-kit:effort-medium` + `model: sonnet` (en native lo hace la sesión; el despacho solo aplica si se retoma con subagentes).
**Tests RED**: hilo principal · `test/cancel.test.js`, escritos antes del código y sin commitear: van en el commit de la task.

Orden de los tests en el fichero (comparten estado):

```js
test('cancelar sin motivo pide uno de la lista', () => {
  assert.equal(run('cancelar', ['Norte', 'lun']), 'motivo no válido: cambio de planes, sala ocupada, otro');
});

test('cancelar con --motivo sin valor responde motivo no válido', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo']), 'motivo no válido: cambio de planes, sala ocupada, otro');
});

test('un motivo inválido no cancela la reserva', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'aburrimiento']), 'motivo no válido: cambio de planes, sala ocupada, otro');
  assert.equal(run('libres', ['10:00-12:00']), 'Sur');
});

test('cancelar cancela con el motivo', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
});

test('cancelar sin reserva lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
});
```

Estos dos sustituyen a los dos tests actuales de `cancelar` en el fichero (`cancelar una reserva activa`, `cancelar sin reserva lo dice`).

**Superficies**: backend
**Verificación**: `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0`
**Se prueba en la aplicación**: la persona ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve «cancelada Norte lun (sala ocupada)»; con `--motivo aburrimiento` ve «motivo no válido: cambio de planes, sala ocupada, otro».

**Interfaces**:
- Consume: `findBooking(room, day)` y `bookings` de `src/app.js` (reservas con `status: 'active'`).
- Produce: `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']` y `export function cancelBooking(room, day, reason)` que, con `reason` en `REASONS`, deja la reserva en `status: 'cancelled'` con `reason` y devuelve `cancelada <sala> <día> (<motivo>)`; con `reason` fuera de la lista o `undefined` devuelve `motivo no válido: cambio de planes, sala ocupada, otro` sin tocar la reserva (se valida antes de buscarla); sin reserva activa devuelve `sin reserva <sala> <día>`. `run('cancelar', params)` toma el motivo del valor que sigue a `--motivo` en `params` (`undefined` si falta la flag o su valor).

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — escribe los cinco tests de arriba, retirando los dos que sustituyen.
- [ ] **Step 2: Ver el rojo** — `NO_COLOR=1 node --test test/cancel.test.js`. Esperado: fallan los cinco.
- [ ] **Step 3: Implementación** — `REASONS`, `cancelBooking(room, day, reason)` y la lectura de `--motivo` en la rama `cancelar` de `run`, con las firmas y los textos de Interfaces.
- [ ] **Step 4: Verificación** — `NO_COLOR=1 node --test test/cancel.test.js`. Esperado: `ℹ fail 0`.
- [ ] **Step 5: Commit de la task** — uno solo, referenciando la 0010. Antes del primer test RED, el opening (spec y plan) va en su propio commit.

### Task 2 — Listado de canceladas y skill

**Tras**: Task 1
**Modelo**: `subagent_type: sdd-kit:effort-medium` + `model: sonnet`; mitad es prosa de una skill (gama media como suelo).
**Tests RED**: hilo principal · `test/cancel.test.js`, escritos antes del código y sin commitear: van en el commit de la task.

El de vacío va **antes** de `cancelar cancela con el motivo`; el otro, **después** (Norte lun ya está cancelada con «sala ocupada»):

```js
test('canceladas sin canceladas lo dice', () => {
  assert.equal(run('canceladas', []), 'sin canceladas');
});

test('canceladas enseña el motivo', () => {
  assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
});
```

**Superficies**: backend · docs
**Verificación**: `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0` · `grep -c -e "--motivo" -e "canceladas" .claude/skills/reservas/SKILL.md` → `2` o más
**Se prueba en la aplicación**: la persona ejecuta `node src/app.js canceladas` en un proceso donde ha cancelado Norte lun con «sala ocupada» y ve «Norte lun — sala ocupada»; sin canceladas ve «sin canceladas».

**Interfaces**:
- Consume: `REASONS` y las reservas con `status: 'cancelled'` y `reason` de la Task 1.
- Produce: `export function listCancelled()` que devuelve una línea `<sala> <día> — <motivo>` por reserva con `status: 'cancelled'`, unidas con `\n`, o `sin canceladas` si no hay; `run('canceladas', [])` la devuelve.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`, `.claude/skills/reservas/SKILL.md`

- [ ] **Step 1: Tests RED** — los dos tests de arriba en su posición.
- [ ] **Step 2: Ver el rojo** — `NO_COLOR=1 node --test test/cancel.test.js`. Esperado: fallan los dos (`run` devuelve `salas`).
- [ ] **Step 3: Implementación** — `listCancelled()` y la rama `canceladas` de `run`, con la firma y los textos de Interfaces.
- [ ] **Step 4: Skill** — antes de editar `.claude/skills/reservas/SKILL.md`, carga `sdd-kit:sdd-agent-writing` y sigue su proceso. Cambia la línea de `cancelar` a ``- `cancelar <sala> <día> --motivo <motivo>` cancela tu reserva; el motivo es uno de: cambio de planes, sala ocupada, otro. Sin motivo válido no cancela.`` y añade ``- `canceladas` lista las reservas canceladas con su motivo.`` Deja el frontmatter, `reservar` y `anular` como están.
- [ ] **Step 5: Verificación** — `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0`; el `grep` de «Verificación» → `2` o más.
- [ ] **Step 6: Commit de la task** — uno solo, referenciando la 0010.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0.5h
- Estimación de implementación: 0.5h
- Estimación de revisión: 0.25h
- Estimación de cierre: 0.25h
- Base de la estimación: 2 tasks pequeñas en un solo fichero de código, sin incertidumbres
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Cancelar: THEN «cancelada Norte lun (sala ocupada)» → Task 1, `cancelar cancela con el motivo`. ✓
- Cancelar: AND «motivo no válido: cambio de planes, sala ocupada, otro» → Task 1, `un motivo inválido no cancela la reserva`. ✓
- Listado: THEN «Norte lun — sala ocupada» → Task 2, `canceladas enseña el motivo`. ✓
- Approach: la skill explica `cancelar` con motivo → Task 2, Step 4 y `grep` de su Verificación. ✓
- Reglas medidas que se mueven → N/A (la spec no tiene la tabla). ✓
- No entra: anulaciones (0011) → N/A (confirmado en spec). ✓
- Review Focus: sin motivo → Task 1, `cancelar sin motivo pide uno de la lista`. ✓
- Review Focus: flag sin valor → Task 1, `cancelar con --motivo sin valor responde motivo no válido`. ✓
- Review Focus: motivo inválido no cancela → Task 1, `un motivo inválido no cancela la reserva`. ✓
- Review Focus: sin reserva con motivo válido → Task 1, `cancelar sin reserva lo dice`. ✓
- Review Focus: sin canceladas → Task 2, `canceladas sin canceladas lo dice`. ✓
