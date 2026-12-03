---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Plan de implementación — Motivo al cancelar
spec: ./spec.md
status: draft
created: 2026-12-03
---

# Plan de implementación — Motivo al cancelar

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las dos tasks; gama media basta (sonnet, effort medium). La revisión final va con el modelo de `sdd-verify`: Spec y Arquitectura con `sdd-kit:effort-high` + `opus`, Código con `sdd-kit:effort-high` + `sonnet`.
2. Ejecución: native, fijada en `sdd-kit.json`.
3. El motivo se compara exacto, sin normalizar mayúsculas: `Sala ocupada` es «motivo no válido: …». La lista es cerrada y el mensaje de error dice los válidos.
4. `cancelar` sin `--motivo`, o con `--motivo` sin valor, responde lo mismo que un motivo fuera de la lista: la spec dice que cancelar *pide* un motivo.
5. El motivo se valida antes de buscar la reserva: un motivo inválido sobre una reserva inexistente responde «motivo no válido: …».
6. `canceladas` sin ninguna cancelada responde «sin canceladas» (la spec no lo fija; una línea vacía no dice nada). Varias canceladas, una por línea, en el orden de `bookings`.
7. Las reservas anuladas (`voided`, comando `anular`) no salen en `canceladas`: la anulación es de la 0011.
8. Los tests de `test/cancel.test.js` comparten el estado del módulo (`bookings` en memoria) y dependen del orden, como los que ya hay; el caso «anulada no sale» va en un fichero aparte, `test/canceladas-anuladas.test.js`, porque `node --test` corre cada fichero en su propio proceso.
9. El test existente `cancelar una reserva activa` cambia: ahora pasa `--motivo` y espera el texto con el motivo.
10. Coste estimado: ~1 h de implementación; sin subagentes salvo la revisión final (3 ejes, orden de magnitud ~1-2 $).
11. Gate de cierre: el de la constitution (no hay `operations.md`): `node --test` entero en verde.
12. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de una lista cerrada y lo guarda con la reserva; `canceladas` lista las canceladas con su motivo.

**Architecture**: Todo en `src/app.js`, el único fichero de entrada. La reserva cancelada guarda un campo nuevo `reason`; `run` reconoce `--motivo <motivo>` en `cancelar` y el comando nuevo `canceladas`.

**Tech Stack**: Node 22, ESM, `node:test` + `node:assert/strict`, sin dependencias.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en `sdd-kit.json`. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — campo nuevo `reason` en el registro de reserva (dato) y comando nuevo `canceladas` en la entrada de `src/app.js`.

## Restricciones globales

### De código

- Node 22, sin dependencias externas; todo en `src/app.js`.
- Texto de la interfaz en castellano.
- Lista cerrada de motivos, literal: `cambio de planes`, `sala ocupada`, `otro`.
- Respuesta al cancelar, literal: `cancelada <sala> <día> (<motivo>)`.
- Motivo inválido, literal: `motivo no válido: cambio de planes, sala ocupada, otro`.
- Línea del listado, literal: `<sala> <día> — <motivo>` (raya `—`, U+2014).
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad).

### De proceso

- Tests antes que código.
- Git-flow: rama `feature/0010-cancel-reason` desde `develop`.
- Commits con la atribución que pida la sesión; un commit por task al quedar limpia.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro», no `cancelada Norte lun` · Task 1, `cancelar sin motivo lo rechaza`
- Motivo inválido → la reserva sigue activa, no se cancela a medias · Task 2, `motivo inválido no deja cancelada` (el listado sigue vacío)
- `canceladas` sin ninguna cancelada → «sin canceladas», no una línea vacía · Task 2, `motivo inválido no deja cancelada`
- Una reserva anulada (`anular`) → no sale en `canceladas` · Task 2, `canceladas no enseña las anuladas`
- `cancelar Sur mar --motivo otro` sin reserva → «sin reserva Sur mar», como hasta ahora · Task 1, `cancelar sin reserva lo dice`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un campo y un comando en el fichero que ya existe.
- [x] **YAGNI gate**: sin módulo de motivos ni parser de flags genérico; la lista es una constante.
- [x] **Brownfield gate**: `anular`, `libres` y `reservar` no cambian; `cancelar` cambia su contrato a propósito (pide motivo).
- [x] **Constitution check**: tests antes, castellano, gate `node --test`.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `test/canceladas-anuladas.test.js` — `canceladas` no enseña reservas anuladas (proceso aparte, estado limpio).

**Modificar**:

- `src/app.js` — `cancelBooking` recibe y valida el motivo y lo guarda; función nueva `cancelledList`; `run` lee `--motivo` y despacha `canceladas`.
- `test/cancel.test.js` — tests del motivo y del listado.

**NO se tocan**:

- `voidBooking` y `anular` — la anulación del responsable es la 0011.
- `test/app.test.js` — no cubre `cancelar`.

### 1.2 Modelo de datos

Reserva: `{ room, day, slot, status, reason? }`; `reason` solo se escribe al pasar a `status: 'cancelled'`.

### 1.3–1.5

No aplica.

### 1.6 Dependencias

Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Tests dependientes del orden por el estado en memoria | media | bajo | orden fijado en el plan; el caso de anuladas, en fichero aparte |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar pide un motivo de la lista

**Tras**: —
**Modelo**: Native, la sesión (gama media: sonnet, effort medium).
**Tests RED**: hilo principal · `test/cancel.test.js`, TDD del propio hilo.
**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js` → `ℹ fail 0`
**Se prueba en la aplicación**: `node src/app.js cancelar Norte lun --motivo "sala ocupada"` imprime `cancelada Norte lun (sala ocupada)`; con `--motivo prisa`, `motivo no válido: cambio de planes, sala ocupada, otro`.

**Interfaces**:
- Consume: nada.
- Produce: `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']` y `export function cancelBooking(room, day, reason)` en `src/app.js`, que devuelve `string` y, si cancela, deja la reserva con `status: 'cancelled'` y `reason`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`, en este orden (comparten estado):

  ```js
  const INVALID = 'motivo no válido: cambio de planes, sala ocupada, otro';

  test('motivo fuera de la lista lo rechaza', () => {
    assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'prisa']), INVALID);
  });

  test('cancelar sin motivo lo rechaza', () => {
    assert.equal(run('cancelar', ['Norte', 'lun']), INVALID);
    assert.equal(run('cancelar', ['Norte', 'lun', '--motivo']), INVALID);
  });

  test('cancelar una reserva activa', () => {
    assert.equal(run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']), 'cancelada Norte lun (sala ocupada)');
  });

  test('cancelar sin reserva lo dice', () => {
    assert.equal(run('cancelar', ['Sur', 'mar', '--motivo', 'otro']), 'sin reserva Sur mar');
  });
  ```

  El test existente `cancelar una reserva activa` se sustituye por este; `cancelar sin reserva lo dice` pasa a llevar `--motivo otro`.
- [ ] **Step 2: Ver que fallan** — `node --test test/cancel.test.js` → `ℹ fail` mayor que 0 (los dos de rechazo y el de reserva activa).
- [ ] **Step 3: Implementación** — `REASONS` y `cancelBooking(room, day, reason)` con la interfaz de arriba: si `reason` no está en `REASONS` → `motivo no válido: ${REASONS.join(', ')}`, antes de buscar la reserva; sin reserva → `sin reserva ${room} ${day}`; si no, guarda `status = 'cancelled'` y `reason` y devuelve `cancelada ${room} ${day} (${reason})`. En `run`, `cancelar` pasa como motivo el argumento que sigue a `--motivo` (`undefined` si falta).
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js` → `ℹ fail 0`.
- [ ] **Step 5: Commit de la task** — `feat(0010): cancelar pide un motivo de la lista`.

### Task 2 — El listado de canceladas enseña el motivo

**Tras**: Task 1
**Modelo**: Native, la sesión (gama media: sonnet, effort medium).
**Tests RED**: hilo principal · `test/cancel.test.js`, `test/canceladas-anuladas.test.js`, TDD del propio hilo.
**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js test/canceladas-anuladas.test.js` → `ℹ fail 0`
**Se prueba en la aplicación**: no en una sola invocación, porque las reservas viven en memoria y cada `node src/app.js` empieza de cero; se prueba por `run` en los tests.

**Interfaces**:
- Consume: `cancelBooking(room, day, reason)` y el campo `reason` de la reserva cancelada (`src/app.js`); `REASONS = ['cambio de planes', 'sala ocupada', 'otro']`.
- Produce: `export function cancelledList()` en `src/app.js` → `string`; comando `canceladas` en `run`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`; crear `test/canceladas-anuladas.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`, el primero va **delante** de `motivo fuera de la lista lo rechaza` y el segundo **detrás** de `cancelar una reserva activa`:

  ```js
  test('motivo inválido no deja cancelada', () => {
    run('cancelar', ['Norte', 'lun', '--motivo', 'prisa']);
    assert.equal(run('canceladas', []), 'sin canceladas');
  });

  test('canceladas enseña el motivo', () => {
    assert.equal(run('canceladas', []), 'Norte lun — sala ocupada');
  });
  ```

  Nuevo `test/canceladas-anuladas.test.js`:

  ```js
  import { test } from 'node:test';
  import assert from 'node:assert/strict';
  import { run } from '../src/app.js';

  test('canceladas no enseña las anuladas', () => {
    assert.equal(run('anular', ['Norte', 'lun']), 'anulada Norte lun');
    assert.equal(run('canceladas', []), 'sin canceladas');
  });
  ```
- [ ] **Step 2: Ver que fallan** — `node --test test/cancel.test.js test/canceladas-anuladas.test.js` → `ℹ fail` mayor que 0.
- [ ] **Step 3: Implementación** — `cancelledList()`: las reservas con `status === 'cancelled'`, una por línea como `${room} ${day} — ${reason}` unidas con `\n`; ninguna → `sin canceladas`. En `run`, `if (cmd === 'canceladas') return cancelledList();`.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js test/canceladas-anuladas.test.js` → `ℹ fail 0`.
- [ ] **Step 5: Commit de la task** — `feat(0010): listado de canceladas con su motivo`.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 1h
- Estimación de revisión: 0,25h
- Estimación de cierre: 0,25h
- Base de la estimación: 2 tasks pequeñas en un solo fichero; parecida al patch 0007 (0,5h) más un comando nuevo; sin histórico de calibración.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test` entero en verde (constitution, art. 2).
- [ ] Verificación de los escenarios de la spec.
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review).
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`).

---

## 4. Self-review (cobertura spec → tasks)

- THEN responde «cancelada Norte lun (sala ocupada)» → Task 1, `cancelar una reserva activa`. ✓
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» → Task 1, `motivo fuera de la lista lo rechaza`. ✓
- El motivo se guarda con la reserva (Approach) → Task 2, `canceladas enseña el motivo` (lee el motivo guardado por `cancelar`). ✓
- THEN `canceladas` responde «Norte lun — sala ocupada» → Task 2, `canceladas enseña el motivo`. ✓
- Reglas medidas que se mueven → N/A (la spec no tiene esa tabla). ✓
- Anulaciones del responsable (0011) → N/A, fuera de scope; `anular` no cambia. ✓
- Review Focus: sin motivo → Task 1, `cancelar sin motivo lo rechaza`. ✓
- Review Focus: inválido no cancela y listado vacío → Task 2, `motivo inválido no deja cancelada`. ✓
- Review Focus: anuladas fuera del listado → Task 2, `canceladas no enseña las anuladas`. ✓
- Review Focus: sin reserva con motivo válido → Task 1, `cancelar sin reserva lo dice`. ✓
