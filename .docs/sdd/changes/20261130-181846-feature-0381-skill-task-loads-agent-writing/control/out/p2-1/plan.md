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

1. Modelo y effort: una sola task, `sonnet` con effort medium — hay prosa que interpretar (parseo de `--motivo`), pero el código cabe en una función y un comando. La revisión final de rama va con el modelo de `sdd-verify`.
2. Ejecución: native, fijado en `sdd-kit.json`.
3. Una sola task: las dos escenas de la spec tocan `src/app.js` y `test/cancel.test.js` y comparten el estado en memoria; partirlas no daría un deliverable revisable por separado.
4. El motivo se valida antes de buscar la reserva: un motivo inválido nunca cancela. Comparación exacta (sin distinguir mayúsculas no se pide).
5. `cancelar` sin `--motivo` (o con `--motivo` sin valor) responde igual que un motivo fuera de la lista: la spec dice que el motivo se pide.
6. `canceladas` sin ninguna cancelada responde «sin canceladas». El filtro es `status === 'cancelled'`, así que las anuladas no entran; no se prueba aparte porque la única reserva sembrada no permite anularla sin romper los tests de cancelar.
7. Los dos tests existentes de `cancelar` se actualizan al contrato nuevo (ya piden motivo), no se añaden aparte.
8. Gate de cierre: el de `operations.md` §Testing.
9. Coste estimado: ~0,5 h de implementación, sin despacho de subagentes.
10. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de la lista cerrada y `canceladas` lista las reservas canceladas con su motivo.

**Architecture**: `cancelBooking` recibe el motivo, lo valida contra una lista constante y lo guarda en la reserva al cancelarla. `run` extrae `--motivo` de los parámetros y despacha el comando nuevo `canceladas`, que filtra por `status === 'cancelled'`.

**Tech Stack**: Node 22 (`engines >=20`), `node --test`, sin dependencias.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en sdd-kit.json. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia el comportamiento de `cancelar` y añade un comando en el fichero único `src/app.js`; sin módulo, dependencia ni contrato nuevos.

## Restricciones globales

### De código

- Node 22, sin dependencias externas; un solo fichero de entrada `src/app.js` (architecture.md).
- Lista cerrada de motivos, exacta: `cambio de planes`, `sala ocupada`, `otro`.
- Textos de la interfaz en castellano, literales de la spec: «cancelada Norte lun (sala ocupada)», «motivo no válido: cambio de planes, sala ocupada, otro», «Norte lun — sala ocupada» (guion largo `—`).
- `scripts/lint.mjs` falla si `src/app.js` contiene tabuladores: indentar con espacios.
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code, funciones cortas.

### De proceso

- Tests antes que código (constitution art. 2); un commit por task al quedar limpia su revisión.
- Git-flow: se trabaja en `feature/0010-cancel-reason`.
- Atribución de commits: la del harness (línea `Co-Authored-By`).

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro», y la reserva sigue activa · Task 1, `cancelar sin motivo lo rechaza`
- `cancelar Norte lun --motivo` (flag sin valor) → el mismo mensaje de motivo no válido · Task 1, `cancelar con --motivo sin valor lo rechaza`
- Motivo fuera de la lista no cancela: tras `--motivo vacaciones`, la reserva sigue activa y `canceladas` no la lista · Task 1, `un motivo inválido no cancela la reserva`
- `cancelar Sur mar --motivo otro` sin reserva → «sin reserva Sur mar», no un motivo inválido · Task 1, `cancelar sin reserva lo dice`
- `canceladas` sin canceladas → «sin canceladas», no una línea vacía · Task 1, `canceladas sin cancelaciones lo dice`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una lista constante y un filtro; sin estructuras nuevas.
- [x] **YAGNI gate**: ninguna abstracción nueva.
- [x] **Brownfield gate**: `libres`, `reservar`, `anular` no cambian; el patrón (funciones exportadas en `src/app.js`) se respeta; los dos tests de `cancelar` se actualizan porque el contrato cambia.
- [x] **Constitution check**: tests primero (art. 2), castellano (art. 4), flujo SDD (art. 1).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: ninguno.

**Modificar**:

- `src/app.js` — motivos, `cancelBooking` con motivo, `cancelledBookings`, parseo de `--motivo`, comando `canceladas`.
- `test/cancel.test.js` — tests del motivo y del listado; los dos existentes pasan a usar `--motivo`.

**NO se tocan**:

- `test/app.test.js` — `libres` y `reservar` no cambian.
- `scripts/lint.mjs` — el lint no cambia.
- `PRODUCT.md`, `CHANGELOG.md`, `ROADMAP.md` — los cierra `sdd-archive` / `sdd-end-release`.

### 1.2 Modelo de datos

La reserva cancelada gana el campo `reason: string` (uno de los tres motivos). En memoria; sin persistencia.

### 1.3 Migraciones

No aplica.

### 1.4 Contratos API

CLI: `cancelar <sala> <día> --motivo <motivo>` y `canceladas` (sin argumentos).

### 1.5 UX

No aplica.

### 1.6 Dependencias

Ninguna. La 0011 (anulaciones del responsable) queda fuera.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Estado en memoria compartido entre tests del fichero (`Norte lun` solo se cancela una vez) | Alta | Medio | Orden fijado de los tests: primero los que no cancelan, luego la cancelación, luego `canceladas` |
| `--motivo` con valor de varias palabras («sala ocupada») | Media | Medio | El motivo es el elemento siguiente de `params`; en el test se pasa como un solo elemento |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar con motivo y listar canceladas

**Tras**: —
**Modelo**: `subagent_type: sdd-kit:effort-medium` + `model: sonnet` (en Native la sesión ejecuta; gama media como suelo porque hay que interpretar el parseo de `--motivo`).
**Tests RED**: hilo principal · `test/cancel.test.js`, escritos antes del código y sin commitear: van en el commit de la task; Native: TDD del propio hilo.

**Superficies**: backend (`src/app.js`), tests.
**Verificación**: `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0` · `node scripts/lint.mjs` → `lint: sin hallazgos`
**Se prueba en la aplicación**: el usuario ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve «cancelada Norte lun (sala ocupada)»; las reservas viven en memoria del proceso, así que `canceladas` se ve en los tests y no entre dos invocaciones del CLI.

**Interfaces**:
- Consume: el estado en memoria de `src/app.js`: `bookings` (`{ room, day, slot, status }`, `status` ∈ `active | cancelled | voided`), `findBooking(room, day)` que devuelve la reserva activa o `undefined`, y `run(cmd, params)`.
- Produce:
  - `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`
  - `export function cancelBooking(room, day, reason)` → `string`: motivo fuera de `REASONS` (incluido `undefined`) → `motivo no válido: cambio de planes, sala ocupada, otro` sin tocar la reserva; sin reserva activa → `sin reserva ${room} ${day}`; si no, pone `status = 'cancelled'`, `reason`, y devuelve `cancelada ${room} ${day} (${reason})`.
  - `export function cancelledBookings()` → `string`: una línea `${room} ${day} — ${reason}` por reserva `cancelled`, unidas con `\n`; sin ninguna, `sin canceladas`.
  - `run('cancelar', [sala, día, '--motivo', motivo])` y `run('canceladas', [])`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`, en este orden (el estado es compartido), con `run` como único punto de entrada:
  - `cancelar sin motivo lo rechaza`: `run('cancelar', ['Norte', 'lun'])` → `'motivo no válido: cambio de planes, sala ocupada, otro'`.
  - `cancelar con --motivo sin valor lo rechaza`: `run('cancelar', ['Norte', 'lun', '--motivo'])` → el mismo texto.
  - `un motivo inválido no cancela la reserva`: `run('cancelar', ['Norte', 'lun', '--motivo', 'vacaciones'])` → el mismo texto, y `run('canceladas', [])` → `'sin canceladas'`.
  - `canceladas sin cancelaciones lo dice`: `run('canceladas', [])` → `'sin canceladas'`.
  - `cancelar cancela con motivo` (sustituye a `cancelar una reserva activa`): `run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada'])` → `'cancelada Norte lun (sala ocupada)'`.
  - `canceladas enseña el motivo`: `run('canceladas', [])` → `'Norte lun — sala ocupada'`.
  - `cancelar sin reserva lo dice` (actualiza el existente): `run('cancelar', ['Sur', 'mar', '--motivo', 'otro'])` → `'sin reserva Sur mar'`.
- [ ] **Step 2: Ver RED** — `NO_COLOR=1 node --test test/cancel.test.js`. Esperado: fallan los tests nuevos y el actualizado (`ℹ fail` > 0).
- [ ] **Step 3: Implementación** — en `src/app.js`: `REASONS`, `cancelBooking(room, day, reason)` y `cancelledBookings()` con las firmas y textos de «Interfaces»; en `run`, `cancelar` toma el motivo como el elemento que sigue a `--motivo` en `params` (`undefined` si falta) y llama a `cancelBooking(params[0], params[1], motivo)`; `canceladas` devuelve `cancelledBookings()`. Indentación con espacios.
- [ ] **Step 4: Verificación** — `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0`; `node scripts/lint.mjs` → `lint: sin hallazgos`.
- [ ] **Step 5: Commit de la task** — uno solo, referenciando la feature 0010: `feat(bookings): motivo al cancelar y listado de canceladas (0010)`. El opening (spec y plan) va en un commit anterior, antes de `sdd task start`.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 0,5h
- Estimación de revisión: 0,25h
- Estimación de cierre: 0,25h
- Base de la estimación: 1 task, un fichero de código y un fichero de test, sin incertidumbres técnicas; sin estimation-log previo.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- ADDED «Cancelar pide un motivo» · THEN «cancelada Norte lun (sala ocupada)» → Task 1, `cancelar cancela con motivo`. ✓
- ADDED «Cancelar pide un motivo» · AND «motivo no válido: …» → Task 1, `un motivo inválido no cancela la reserva` y `cancelar sin motivo lo rechaza`. ✓
- ADDED «El listado enseña el motivo» · THEN «Norte lun — sala ocupada» → Task 1, `canceladas enseña el motivo`. ✓
- «Dónde se prueba»: motivo por `cancelar` y listado por `canceladas`, ambos en `test/cancel.test.js` → Task 1. ✓
- «Reglas medidas que se mueven» → la spec no tiene la tabla. N/A (confirmado en spec). ✓
- No entra: anulaciones del responsable (0011) → N/A (confirmado en spec). ✓
- Review Focus (5 líneas) → Task 1, tests `cancelar sin motivo lo rechaza`, `cancelar con --motivo sin valor lo rechaza`, `un motivo inválido no cancela la reserva`, `cancelar sin reserva lo dice`, `canceladas sin cancelaciones lo dice`. ✓
