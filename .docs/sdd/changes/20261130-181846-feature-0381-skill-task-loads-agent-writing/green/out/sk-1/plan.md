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

1. **Modelo y effort**: Task 1 y Task 2 con la sesión (Native), Sonnet effort medium — el plan trae firmas, valores y tests, no hay prosa que interpretar. La revisión final de rama va con los ejes de `sdd-verify` (Spec y Arquitectura con `sdd-kit:effort-high` + `opus`, Código con `sdd-kit:effort-high` + `sonnet`).
2. **Ejecución**: native, fijado en `sdd-kit.json`.
3. El motivo se valida **antes** de buscar la reserva: `cancelar Sur mar --motivo xyz` responde «motivo no válido…», no «sin reserva». La spec no fija el orden; así un motivo inválido nunca toca el estado.
4. `cancelar` sin `--motivo`, o con `--motivo` sin valor, responde igual que un motivo fuera de la lista («motivo no válido: …»): el motivo es obligatorio y la spec solo define esa respuesta.
5. `canceladas` sin ninguna reserva cancelada responde `sin canceladas`; con varias, una línea por reserva (`<sala> <día> — <motivo>`) en orden de reserva. La spec solo fija el caso de una.
6. `anular` no cambia: una reserva anulada tiene estado `voided` y `canceladas` solo lista las de estado `cancelled` (la 0011 queda fuera). Ningún test lo observa: con una sola reserva sembrada, `anular` y `cancelar` no caben en el mismo estado; lo cubre el filtro por estado y la revisión final.
7. Los tests de `test/cancel.test.js` comparten el estado en memoria del módulo y corren en orden de fichero; el orden de los tests de la Task 1 es parte del contrato.
8. **Capacidades**: no existe `.docs/sdd/capabilities/` y la spec declara `bookings` como MODIFIED; `sdd capability merge` de `sdd-archive` puede fallar por falta de la capacidad base. Riesgo anotado, no se resuelve en este plan.
9. **Coste estimado**: ~1,5 h; Native, sin subagentes salvo la revisión final de rama.
10. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de la lista cerrada, lo guarda con la reserva y `canceladas` lo enseña.

**Architecture**: `src/app.js` guarda `reason` en la reserva cancelada, valida el motivo en `cancelBooking` y añade `listCancelled`, que `run` expone como el comando `canceladas`. La skill `reservas` describe el motivo y el comando nuevo.

**Tech Stack**: Node 22, `node:test`, sin dependencias externas.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en `sdd-kit.json`. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia `src/app.js` y una skill; sin módulo, dependencia ni contrato nuevos entre módulos o datos.

## Restricciones globales

### De código

- Motivos válidos, lista cerrada y en este orden: `cambio de planes`, `sala ocupada`, `otro`.
- Respuesta de éxito, literal: `cancelada <sala> <día> (<motivo>)`.
- Respuesta de motivo fuera de la lista, literal: `motivo no válido: cambio de planes, sala ocupada, otro`.
- Línea del listado, literal: `<sala> <día> — <motivo>` (raya larga, `—`).
- Texto de la interfaz y de los documentos en castellano (constitution, art. 4).
- Node 22, sin dependencias externas (`architecture.md`).
- Comentarios: ninguno que repita el código ni que cite documentos (constitution, spec, task, capacidad); código limpio, funciones cortas con un solo cometido. La constitution del proyecto no tiene artículo de calidad de código.

### De proceso

- Native, un solo hilo; Sonnet effort medium; sin modelos más caros salvo los ejes Spec y Arquitectura de la revisión final.
- Tests antes que código (constitution, art. 2); un commit por task al quedar limpia su revisión; rama `feature/0010-cancel-reason` (git-flow).
- El commit de apertura (spec y plan) va antes de los tests RED de la Task 1 y antes de su `sdd task start`.
- Los commits terminan con la línea de atribución `Co-Authored-By` que fija el harness.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro», la reserva sigue activa · Task 1, `Rejects_missing_motivo`
- `cancelar Norte lun --motivo` (flag sin valor) → «motivo no válido: …» · Task 1, `Rejects_motivo_flag_without_value`
- `canceladas` sin ninguna cancelada → `sin canceladas`, no una línea vacía · Task 1, `Lists_none_when_nothing_cancelled`
- `cancelar Sur mar --motivo "otro"` sin reserva → `sin reserva Sur mar` (motivo válido, sin reserva) · Task 1, `Reports_missing_booking_with_valid_motivo`
- Un motivo inválido no cancela: tras `cancelar Norte lun --motivo "aburrimiento"` la reserva sigue activa y el cancelar válido posterior funciona · Task 1, `Invalid_motivo_leaves_booking_active` (precede a `Cancels_with_motivo`)

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: sí; una constante, dos funciones y una rama en `run`.
- [x] **YAGNI gate**: sin abstracciones nuevas.
- [x] **Brownfield gate**: `anular` y `libres` intactos; el comportamiento antiguo de `cancelar` sin motivo cambia por mandato de la spec (MODIFIED).
- [x] **Constitution check**: tests primero (art. 2), castellano (art. 4), git-flow (art. 3).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: ninguno.

**Modificar**:

- `src/app.js` — constante `REASONS`, `cancelBooking` con motivo, `listCancelled`, rama `canceladas` y parseo de `--motivo` en `run`.
- `test/cancel.test.js` — los dos tests existentes pasan a la forma con motivo y se añaden los de la spec y los del Review Focus.
- `.claude/skills/reservas/SKILL.md` — `cancelar` con `--motivo` y el comando `canceladas`.

**NO se tocan**:

- `scripts/lint.mjs`, `package.json`, `test/app.test.js` — nada de lo que hacen cambia.
- `anular` / `voidBooking` — fuera de scope (0011).

### 1.2 a 1.5

No aplican (sin BD, migraciones, API ni UX).

### 1.6 Dependencias

Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Estado en memoria compartido entre tests | media | tests que dependen del orden | orden fijado en la Task 1 (decisión 7) |
| `capabilities/bookings.md` no existe para el merge | media | falla `sdd capability merge` al archivar | apuntado (decisión 8) |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar con motivo y listado de canceladas

**Tras**: —
**Modelo**: sesión Native, Sonnet effort medium; sin despacho.
**Tests RED**: hilo principal · `test/cancel.test.js`, escritos antes del código y sin commitear: van en el commit de la task.

Orden obligatorio en el fichero (el estado de `bookings` se comparte; arranca con la reserva activa de Norte, `lun`, `10:00-12:00`):

1. `Lists_none_when_nothing_cancelled`: `run('canceladas', [])` → `'sin canceladas'`.
2. `Rejects_unknown_motivo`: `run('cancelar', ['Norte', 'lun', '--motivo', 'aburrimiento'])` → `'motivo no válido: cambio de planes, sala ocupada, otro'`.
3. `Rejects_missing_motivo`: `run('cancelar', ['Norte', 'lun'])` → el mismo texto.
4. `Rejects_motivo_flag_without_value`: `run('cancelar', ['Norte', 'lun', '--motivo'])` → el mismo texto.
5. `Invalid_motivo_leaves_booking_active`: tras 2-4, `run('libres', ['10:00-12:00'])` → `'Sur'` (Norte sigue ocupada).
6. `Reports_missing_booking_with_valid_motivo`: `run('cancelar', ['Sur', 'mar', '--motivo', 'otro'])` → `'sin reserva Sur mar'`.
7. `Cancels_with_motivo`: `run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada'])` → `'cancelada Norte lun (sala ocupada)'`.
8. `Lists_cancelled_with_motivo`: `run('canceladas', [])` → `'Norte lun — sala ocupada'`.

**Superficies**: backend
**Verificación**: `NO_COLOR=1 node --test test/cancel.test.js` → `ℹ fail 0`; `NO_COLOR=1 node --test test/app.test.js` → `ℹ fail 0`.
**Se prueba en la aplicación**: la persona ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve `cancelada Norte lun (sala ocupada)`. El listado `canceladas` no se ve desde la línea de comandos (las reservas viven en memoria de cada proceso): lo observa el test `Lists_cancelled_with_motivo`.

**Interfaces**:
- Consume: nada.
- Produce: en `src/app.js`, `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`; `export function cancelBooking(room, day, reason)` → string; `export function listCancelled()` → string; `run('canceladas', [])` y `run('cancelar', [sala, día, '--motivo', motivo])`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — reescribe `test/cancel.test.js` con los ocho tests de arriba, en ese orden, con las aserciones literales indicadas (`assert.equal`). Los dos tests antiguos desaparecen: su comportamiento sin motivo ya no existe.
- [ ] **Step 2: Ver RED** — `NO_COLOR=1 node --test test/cancel.test.js`. Esperado: fallan los ocho tests o los que dependen del comportamiento nuevo; `ℹ fail 0` no aparece.
- [ ] **Step 3: Implementación** en `src/app.js`:
  - `export const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`.
  - `export function cancelBooking(room, day, reason)`: si `reason` no está en `REASONS`, devuelve `` `motivo no válido: ${REASONS.join(', ')}` `` sin tocar el estado; después busca la reserva activa (`sin reserva <sala> <día>` si no hay), la pasa a `cancelled`, guarda `reason` en ella y devuelve `` `cancelada ${room} ${day} (${reason})` ``.
  - `export function listCancelled()`: reservas con `status === 'cancelled'`, una línea `` `${room} ${day} — ${reason}` `` cada una, unidas por `\n`; sin ninguna, `'sin canceladas'`.
  - `run`: el motivo es el elemento siguiente a `--motivo` en `params` (`undefined` si falta el flag o no hay valor); `cancelar` llama a `cancelBooking(params[0], params[1], motivo)`; `canceladas` devuelve `listCancelled()`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación». Esperado: `ℹ fail 0` en ambos.
- [ ] **Step 5: Commit de la task** — uno solo, al quedar limpia su revisión. Mensaje: `feat(0010): cancelar pide motivo y canceladas lo lista`.

---

### Task 2 — La skill `reservas` explica el motivo

**Tras**: Task 1
**Modelo**: sesión Native, Sonnet effort medium; sin despacho.
**Tests RED**: el comando de «Verificación» falla antes de editar (falta `--motivo`); es el escenario de la skill, y se ejecuta sobre el fichero.

**Superficies**: docs
**Verificación**: `node --input-type=module -e "import fs from 'node:fs';const t=fs.readFileSync('.claude/skills/reservas/SKILL.md','utf8');for(const s of ['--motivo','cambio de planes','sala ocupada','otro','canceladas'])if(!t.includes(s)){console.error('falta '+s);process.exit(1)}console.log('skill ok')"` → `skill ok`.

**Interfaces**:
- Consume: de la Task 1, el comando `cancelar <sala> <día> --motivo <motivo>` con motivos `cambio de planes`, `sala ocupada`, `otro`, y el comando `canceladas`, que lista `<sala> <día> — <motivo>`.
- Produce: nada.

**Ficheros**: modificar `.claude/skills/reservas/SKILL.md`

- [ ] **Step 1: Skill** — First thing in this step: invoke `sdd-agent-writing` with `Skill`; do nothing else from here. Luego, en `.claude/skills/reservas/SKILL.md`: la línea de `cancelar` pasa a `cancelar <sala> <día> --motivo <motivo>` y dice que el motivo es uno de `cambio de planes`, `sala ocupada`, `otro`, y que sin motivo válido responde «motivo no válido»; se añade `canceladas`, que lista las reservas canceladas con su motivo. `description` y el resto de líneas no cambian.
- [ ] **Step 2: Ver RED y GREEN** — ejecuta el comando de «Verificación» antes de editar (esperado: sale con 1 y `falta --motivo`) y después (esperado: `skill ok`).
- [ ] **Step 3: Commit de la task** — uno solo. Mensaje: `docs(0010): la skill reservas explica el motivo de cancelar`.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 1h
- Estimación de revisión: 0,25h
- Estimación de cierre: 0,25h
- Base de la estimación: 2 tasks, una función nueva y una modificada, sin incertidumbres técnicas; sin referencia previa en el estimation-log.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Cancelar con «sala ocupada»: THEN responde «cancelada Norte lun (sala ocupada)» → Task 1, `Cancels_with_motivo`. ✓
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» → Task 1, `Rejects_unknown_motivo`. ✓
- Listado: THEN responde «Norte lun — sala ocupada» → Task 1, `Lists_cancelled_with_motivo`. ✓
- Lista cerrada de motivos (decisión 1 de la spec) → Task 1, `Rejects_unknown_motivo` y `REASONS`. ✓
- Approach: la skill explica el motivo → Task 2, comando de «Verificación». ✓
- «Reglas medidas que se mueven» → la spec no la tiene. N/A ✓
- Anulaciones del responsable de sala → fuera de scope (0011), `anular` intacto. N/A ✓
- Review Focus: sin `--motivo` → Task 1, `Rejects_missing_motivo`. ✓
- Review Focus: flag sin valor → Task 1, `Rejects_motivo_flag_without_value`. ✓
- Review Focus: sin canceladas → Task 1, `Lists_none_when_nothing_cancelled`. ✓
- Review Focus: motivo válido sin reserva → Task 1, `Reports_missing_booking_with_valid_motivo`. ✓
- Review Focus: motivo inválido no cancela → Task 1, `Invalid_motivo_leaves_booking_active`. ✓
- Reservas `voided` ausentes de `canceladas` (decisión 6) → sin observar: con una sola reserva sembrada, `anular` y `cancelar` no pueden probarse en el mismo estado; lo fija el filtro `status === 'cancelled'` y la revisión final. ⚠ (avisado en las decisiones)
