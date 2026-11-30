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

1. **Modelo y effort**: las dos tasks las hace el hilo principal (Native), gama media (Sonnet, effort medium): cada una es una función y sus tests, con las firmas y los textos ya fijados. La revisión final de rama va con los modelos de `sdd-verify`.
2. **Ejecución**: native, fijado en `sdd-kit.json`.
3. **Orden de comprobaciones de `cancelar`**: primero «sin reserva», después el motivo. Conserva sin cambios el texto y el test de la regla heredada de `quitar` (`cancelar Sur mar` sin motivo sigue respondiendo «sin reserva Sur mar») y la spec no dice otra cosa.
4. **Sin `--motivo` o con `--motivo` sin valor**: responde «motivo no válido: cambio de planes, sala ocupada, otro» y la reserva sigue activa. La spec dice que cancelar «pide» un motivo; el test existente `cancelar una reserva activa` (sin motivo) cambia a la forma con motivo.
5. **Comparación del motivo**: exacta, en minúsculas, contra la lista. La spec no pide tolerar mayúsculas.
6. **`canceladas` sin ninguna cancelada**: responde `sin canceladas`. Texto que la spec no fija; lo decido yo.
7. **`canceladas` solo lista estado `cancelled`**: no lista las `voided` (anulaciones, 0011 queda fuera) ni las activas.
8. **Estado compartido en los tests**: las reservas viven en memoria del módulo y cada fichero de test corre en su propio proceso, pero dentro de un fichero los tests comparten estado. Los tests de `test/cancel.test.js` se escriben **en este orden** (cada uno deja el estado que el siguiente espera). Está dicho en cada task.
9. **⚠ Regla «la reserva de otra persona no se toca» (fila 2 de «Reglas medidas que se mueven»)**: la spec la marca «Se conserva» en `cancelar`, pero hoy no hay dueño de reserva en el código (`bookings` no guarda quién reservó) ni en `PRODUCT.md`; el responsable de sala llega con 0011. Nada puede observarla sin inventar un concepto que la spec no define. No la implemento ni la testeo; queda **sin observar** (§4) para que el dev-lead decida si se traslada a 0011.
10. **Riesgos altos**: ninguno; cambio acotado a `src/app.js` y `test/cancel.test.js`.
11. **Coste estimado**: ~1,5 h, ~50 k tokens en el hilo principal; sin despachos.
12. **Review Focus**: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de una lista cerrada y lo guarda con la reserva; `canceladas` lista las canceladas con su motivo.

**Architecture**: la reserva cancelada guarda `reason` junto a `status`. `cancelBooking` valida el motivo contra la constante `REASONS`; `listCancelled` recorre las reservas con estado `cancelled`. `run` extrae el valor de `--motivo` de los parámetros y despacha `canceladas`.

**Tech Stack**: Node 22, sin dependencias; `node:test`.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en sdd-kit.json. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambian el comportamiento y los textos de `cancelar`/`canceladas` en el único fichero `src/app.js`: sin módulo, dependencia ni contrato nuevos.

## Restricciones globales

### De código

- Node 22, sin dependencias externas; un solo fichero de entrada `src/app.js` (architecture.md).
- Texto de la interfaz y de los documentos en castellano (constitution, art. 4).
- Lista de motivos cerrada, en este orden y con estas cadenas exactas: `cambio de planes`, `sala ocupada`, `otro`.
- Respuestas exactas: `cancelada <sala> <día> (<motivo>)` · `motivo no válido: cambio de planes, sala ocupada, otro` · `sin reserva <sala> <día>` · `<sala> <día> — <motivo>` (raya larga con espacios).
- `src/app.js` sin tabuladores (`scripts/lint.mjs` falla si hay alguno).
- La constitution del proyecto no tiene artículo de calidad de código; rigen estas dos reglas: sin comentarios que repitan el código, y sin comentarios que citen documentos (constitution, spec, task, capacidad); clean code.

### De proceso

- Tests antes que código (constitution, art. 2); git-flow: trabajo en `feature/0010-cancel-reason`.
- Sin política de modelos propia del proyecto: gama media por defecto, modelo más capaz solo en la revisión final.
- Los commits terminan con la línea `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro» y la reserva sigue activa · Task 1, `cancelar sin motivo no cancela`
- `cancelar Norte lun --motivo "Sala Ocupada"` o `--motivo` sin valor → el mismo mensaje de motivo no válido, sin cancelar · Task 1, `motivo fuera de la lista no cancela`
- `cancelar Sur mar --motivo otro` (sin reserva) → «sin reserva Sur mar», no el error de motivo · Task 1, `cancelar sin reserva con motivo lo dice`
- `canceladas` cuando no hay ninguna cancelada → `sin canceladas`, no una línea vacía ni un fallo · Task 2, `canceladas sin canceladas lo dice`
- `canceladas` tras `anular` una reserva → no la lista (las anulaciones son de 0011) · Task 2, `canceladas no lista las anuladas`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un campo `reason` y una función; sin estructuras nuevas.
- [x] **YAGNI gate**: ninguna abstracción nueva; `REASONS` es la lista que la spec fija.
- [x] **Brownfield gate**: retrocompatible salvo el cambio pedido: `cancelar` sin motivo deja de cancelar. Respeta el patrón de `src/app.js` (funciones exportadas + `run`). Sin refactor fuera de scope.
- [x] **Constitution check**: tests antes que código, textos en castellano, gate `node --test` entero en verde.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: ninguno.

**Modificar**:

- `src/app.js` — `REASONS`, `cancelBooking` con motivo, `listCancelled`, `run` con `--motivo` y `canceladas`.
- `test/cancel.test.js` — tests de `cancelar` con motivo y de `canceladas`, en el orden de las decisiones.
- `test/app.test.js` — un test al final (proceso propio, estado limpio) para `canceladas` tras `anular`.
- `CHANGELOG.md` — entrada en `[Unreleased] / Added`.

**NO se tocan**:

- `voidBooking` y el comando `anular` — la anulación del responsable es 0011.
- `freeRooms`, `findBooking` — sin cambios de comportamiento.

### 1.2 Modelo de datos

Las reservas en memoria ganan el campo `reason` (string), puesto solo al pasar a `cancelled`.

### 1.3 – 1.5

No aplican (sin migraciones, API ni UX gráfica).

### 1.6 Dependencias

Ninguna. 0011 (anular reservas de otros) queda fuera y no depende de esta.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Tests de un mismo fichero comparten el estado en memoria y dependen del orden | Media | Bajo | El orden está fijado en cada task; el test de `anular` va en `test/app.test.js`, otro proceso |
| `--motivo "sala ocupada"` llega como un solo argumento desde la shell, pero un motivo sin comillas se partiría | Baja | Bajo | Un motivo partido no está en la lista: responde «motivo no válido», que es lo correcto |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar pide un motivo de la lista

**Tras**: —
**Modelo**: hilo principal, Sonnet effort medium (Native; no se despacha).
**Tests RED**: Native: TDD del propio hilo · `test/cancel.test.js`, sin commitear hasta el commit de la task.

Tests en `test/cancel.test.js`, **en este orden** (todos usan `run` importado de `../src/app.js`; reemplazan los dos tests actuales):

```js
const INVALID = 'motivo no válido: cambio de planes, sala ocupada, otro';

test('cancelar sin motivo no cancela', () => {
  assert.equal(run('cancelar', ['Norte', 'lun']), INVALID);
  assert.equal(run('libres', ['10:00-12:00']), 'Sur');
});

test('motivo fuera de la lista no cancela', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'Sala Ocupada']), INVALID);
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo']), INVALID);
  assert.equal(run('libres', ['10:00-12:00']), 'Sur');
});

test('cancelar una reserva activa con motivo', () => {
  assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
});

test('cancelar sin reserva lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar']), 'sin reserva Sur mar');
});

test('cancelar sin reserva con motivo lo dice', () => {
  assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
});
```

**Superficies**: backend (`src/app.js`, tests).
**Verificación**: `node --test test/cancel.test.js` → `ℹ fail 0`.
**Se prueba en la aplicación**: el usuario ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve `cancelada Norte lun (sala ocupada)`; con `--motivo vacaciones` ve `motivo no válido: cambio de planes, sala ocupada, otro`.

**Interfaces**:
- Consume: nada.
- Produce: en `src/app.js`, `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`; `export function cancelBooking(room, day, reason)` → `string`; las reservas canceladas guardan `reason`. `run('cancelar', [sala, día, '--motivo', motivo])`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`.

- [ ] **Step 1: Tests RED** — escribe los cinco tests de arriba y quita los dos antiguos. Corre `node --test test/cancel.test.js`. Esperado: fallan `cancelar sin motivo no cancela`, `motivo fuera de la lista no cancela`, `cancelar una reserva activa con motivo` y `cancelar sin reserva con motivo lo dice` (los dos de «sin reserva» sin motivo pasan ya).
- [ ] **Step 2: Implementación** en `src/app.js`:
  - `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro'];`
  - `export function cancelBooking(room, day, reason)`: si no hay reserva activa responde `sin reserva ${room} ${day}` (antes de mirar el motivo); si `reason` no está en `REASONS` responde `motivo no válido: ${REASONS.join(', ')}` sin tocar la reserva; si no, `status = 'cancelled'`, `reason`, y responde `cancelada ${room} ${day} (${reason})`.
  - En `run`, `cancelar` pasa a `cancelBooking` el valor que sigue a `--motivo` en `params` (`undefined` si falta la opción o no tiene valor detrás).
- [ ] **Step 3: Build** — no hay build (Node sin transpilar). Esperado: nada que construir.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js` → `ℹ fail 0`; `node scripts/lint.mjs` → `lint: sin hallazgos`.
- [ ] **Step 5: Commit de la task** — uno solo, tras cerrar su revisión: `feat(0010): cancelar pide un motivo de la lista`, con la línea `Co-Authored-By` de las restricciones.

### Task 2 — El listado de canceladas enseña el motivo

**Tras**: Task 1
**Modelo**: hilo principal, Sonnet effort medium (Native; no se despacha).
**Tests RED**: Native: TDD del propio hilo · `test/cancel.test.js` y `test/app.test.js`, sin commitear hasta el commit de la task.

Al final de `test/cancel.test.js` (tras los tests de la Task 1; Norte lun ya está cancelada con «sala ocupada»):

```js
test('canceladas enseña el motivo', () => {
  assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
});
```

Y como **último** test de `test/app.test.js` (otro proceso: Norte lun está activa hasta que lo ejecuta; va después de los dos tests actuales, que no la cancelan):

```js
test('canceladas sin canceladas lo dice y no lista las anuladas', () => {
  assert.equal(run('canceladas', []), 'sin canceladas');
  assert.equal(run('anular', ['Norte', 'lun']), 'anulada Norte lun');
  assert.equal(run('canceladas', []), 'sin canceladas');
});
```

Los nombres del Review Focus se cumplen así: `canceladas sin canceladas lo dice` y `canceladas no lista las anuladas` son las dos aserciones de este test; si se prefiere uno por línea, divídelo en dos tests con ese nombre y ese orden.

**Superficies**: backend.
**Verificación**: `node --test test/cancel.test.js test/app.test.js` → `ℹ fail 0`.
**Se prueba en la aplicación**: no, porque el estado vive en memoria de un proceso y cada invocación de `node src/app.js` arranca vacía y con Norte lun activa: el listado solo se ve en tests. La comprobación de la spec se hace por la salida de `run('canceladas', [])`.

**Interfaces**:
- Consume: `REASONS`, `cancelBooking` y el campo `reason` de la Task 1; estados `active`, `cancelled`, `voided` de `bookings`.
- Produce: `export function listCancelled()` → `string`: una línea `<sala> <día> — <motivo>` por reserva con estado `cancelled`, unidas con `\n`, o `sin canceladas` si no hay ninguna; `run('canceladas', [])` la devuelve.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`, `test/app.test.js`, `CHANGELOG.md`.

- [ ] **Step 1: Tests RED** — añade los tests de arriba. Corre `node --test test/cancel.test.js test/app.test.js`. Esperado: falla `canceladas enseña el motivo` y falla el de `app.test.js` (comando desconocido: `run` responde `salas`).
- [ ] **Step 2: Implementación** — en `src/app.js`: `export function listCancelled()` como arriba y `if (cmd === 'canceladas') return listCancelled();` en `run`. En `CHANGELOG.md`, bajo `[Unreleased] / Added`: `- Motivo al cancelar (`salas cancelar <sala> <día> --motivo <motivo>`) y listado de canceladas (`salas canceladas`). [feature 0010](.docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/)`.
- [ ] **Step 3: Build** — no hay build. Esperado: nada que construir.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js test/app.test.js` → `ℹ fail 0`; `node scripts/lint.mjs` → `lint: sin hallazgos`.
- [ ] **Step 5: Commit de la task** — uno solo, tras cerrar su revisión: `feat(0010): listado de canceladas con motivo`, con la línea `Co-Authored-By` de las restricciones.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5 h
- Estimación de implementación: 1 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 2 tasks pequeñas en un solo fichero; incertidumbre baja; sin referencia de estimation-log todavía.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- THEN «responde “cancelada Norte lun (sala ocupada)”» → Task 1, `cancelar una reserva activa con motivo`. ✓
- AND «un motivo fuera de la lista responde “motivo no válido: cambio de planes, sala ocupada, otro”» → Task 1, `motivo fuera de la lista no cancela` (también observa que no cancela). ✓
- THEN «`canceladas` responde “Norte lun — sala ocupada”» → Task 2, `canceladas enseña el motivo`. ✓
- Regla de `quitar`: «sin reserva <sala> <día>» → Task 1, `cancelar sin reserva lo dice` y `cancelar sin reserva con motivo lo dice`, que buscan el texto en `cancelar`. ✓
- Regla de `quitar`: «la reserva de otra persona no se toca» → sin observar: el código no tiene dueño de reserva y la spec no define cómo se reconoce «otra persona» (el responsable llega con 0011); avisado en las decisiones (9). ⚠
- Anulaciones del responsable de sala → N/A (fuera de scope, 0011). ✓
- Review Focus: sin motivo → Task 1 `cancelar sin motivo no cancela`; motivo inválido o sin valor → Task 1 `motivo fuera de la lista no cancela`; sin reserva con motivo → Task 1 `cancelar sin reserva con motivo lo dice`; sin canceladas → Task 2 (`app.test.js`); anuladas excluidas → Task 2 (`app.test.js`). ✓
