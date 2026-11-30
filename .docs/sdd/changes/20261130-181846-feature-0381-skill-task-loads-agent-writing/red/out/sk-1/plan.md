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

1. **Modelo y effort**: las 3 tasks las hace el hilo principal (Native), Sonnet con effort medium: el código es corto y los tests ya fijan los textos. La revisión final de rama va con los modelos de `sdd-verify`.
2. **Ejecución**: native, fijado en `sdd-kit.json`.
3. **Motivo antes que reserva**: `cancelar` valida el motivo antes de buscar la reserva. Un motivo no válido no cancela nada y la reserva sigue activa. La spec no fija el orden; el test «cancelar sin reserva lo dice» pasa a llevar un motivo válido.
4. **Sin `--motivo`, o `--motivo` sin valor**: responde «motivo no válido: cambio de planes, sala ocupada, otro», igual que un motivo fuera de la lista; la spec dice que cancelar «pide» un motivo. La comparación es exacta, sin distinguir nada.
5. **`canceladas` sin canceladas** responde «sin canceladas». La spec no da el texto.
6. **`resetBookings()`** se exporta de `src/app.js` para que los tests de `cancel.test.js` no compartan el estado en memoria (la reserva de Norte lun se cancela en varios).
7. **Skill `reservas`**: la task 3 la edita porque la spec la nombra en el Approach. Quien la ejecuta carga `sdd-kit:sdd-agent-writing` antes de tocarla.
8. **Gate de cierre**: el de `operations.md` §Testing, literal.
9. **Riesgos altos**: ninguno. **Coste estimado**: ~1 h de implementación, sin subagentes.
10. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de una lista cerrada y el comando `canceladas` lista las reservas canceladas con su motivo.

**Architecture**: la reserva cancelada guarda el motivo en un campo `reason` del registro en memoria de `src/app.js`. `cancelBooking` valida y guarda; `run` extrae el valor de `--motivo` y despacha `canceladas`. La skill `reservas` se actualiza para que el agente sepa pasar el motivo.

**Tech Stack**: Node 22, sin dependencias (`node --test`).

**Spec**: `./spec.md`

**Ejecución**: native, fijado en sdd-kit.json. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia el texto y el registro en memoria de `src/app.js` y la skill `reservas`; sin módulo, dependencia ni contrato nuevo.

## Restricciones globales

### De código

- La lista de motivos es cerrada y literal: `cambio de planes`, `sala ocupada`, `otro`.
- Respuesta de `cancelar` con éxito: `cancelada <sala> <día> (<motivo>)`, p. ej. `cancelada Norte lun (sala ocupada)`.
- Motivo fuera de la lista: `motivo no válido: cambio de planes, sala ocupada, otro`.
- Línea de `canceladas`: `<sala> <día> — <motivo>` (raya larga), p. ej. `Norte lun — sala ocupada`.
- Fuera de alcance: las anulaciones del responsable de sala (0011); `voidBooking` y el estado `voided` no cambian.
- Node 22, sin dependencias externas; texto de la interfaz y de los documentos en castellano; sin tabuladores en `src/app.js` (`scripts/lint.mjs`).
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code. La constitution del proyecto no tiene artículo de calidad.

### De proceso

- Política de modelos: el proyecto no declara ninguna; el hilo principal ejecuta en Native.
- Modo de ejecución por defecto: native (`sdd-kit.json`).
- Commits: uno por task, referenciando `0010` (`feat(0010): …`), terminados con `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro» y la reserva sigue activa · Task 1, `cancelar sin motivo lo rechaza`
- `cancelar Norte lun --motivo` (sin valor) → mismo mensaje de motivo no válido · Task 1, `cancelar con --motivo sin valor lo rechaza`
- Un motivo no válido no cancela: repetir con motivo válido cancela · Task 1, `un motivo no válido no cancela la reserva`
- `canceladas` sin ninguna cancelada → «sin canceladas», no una línea vacía · Task 2, `canceladas sin canceladas lo dice`
- Una reserva anulada (`anular`) no sale en `canceladas` · Task 2, `canceladas no lista las anuladas`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un campo `reason` y una función de listado; sin tablas ni módulos.
- [x] **YAGNI gate**: no se abstrae nada; la lista de motivos es una constante.
- [x] **Brownfield gate**: retrocompatible salvo lo que la spec cambia (cancelar exige motivo); respeta el patrón de `src/app.js`; sin refactor fuera de scope.
- [x] **Constitution check**: tests antes que código (art. 2), texto en castellano (art. 4), git-flow en `feature/0010-cancel-reason`.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: ninguno.

**Modificar**:

- `src/app.js` — `cancelBooking` con motivo, `listCancelled`, `resetBookings`, `run` con `--motivo` y `canceladas`.
- `test/cancel.test.js` — tests nuevos y los dos existentes de `cancelar` adaptados al motivo.
- `.claude/skills/reservas/SKILL.md` — `cancelar` con `--motivo` y comando `canceladas`.

**NO se tocan**:

- `test/app.test.js` — `libres` y `reservar` no cambian.
- `voidBooking` y `anular` en `src/app.js` — fuera de alcance (0011).

### 1.2 Modelo de datos

Registro de reserva en memoria: se añade `reason?: string`, puesto solo al cancelar. Sin base de datos.

### 1.3 Migraciones

No aplica.

### 1.4 Contratos API

No aplica: CLI.

### 1.5 UX

Los textos de respuesta están en «Restricciones globales».

### 1.6 Dependencias

Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Estado en memoria compartido entre tests | alta | medio | `resetBookings()` en `beforeEach` |
| La skill queda sin enseñar `--motivo` y el agente cancela sin motivo | media | medio | Task 3, con su prueba |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar pide un motivo de la lista

**Tras**: —
**Modelo**: hilo principal (Native), Sonnet, effort medium.
**Tests RED**: hilo principal, TDD propio · `test/cancel.test.js`

**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js` → `ℹ fail 0`
**Se prueba en la aplicación**: el usuario ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve `cancelada Norte lun (sala ocupada)`; con `--motivo "porque sí"` ve `motivo no válido: cambio de planes, sala ocupada, otro`.

**Interfaces**:
- Consume: nada.
- Produce: en `src/app.js`, `export function resetBookings(): void` (deja `bookings` con la reserva `{ room: 'Norte', day: 'lun', slot: '10:00-12:00', status: 'active' }`); `export function cancelBooking(room: string, day: string, reason?: string): string`; el registro cancelado lleva `reason: string` y `status: 'cancelled'`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`, con `beforeEach(() => resetBookings())` (import de `resetBookings` junto a `run`). Se sustituyen los dos tests existentes por:
  - `cancelar con motivo de la lista`: `run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada'])` es `'cancelada Norte lun (sala ocupada)'`.
  - `cancelar con motivo fuera de la lista`: `run('cancelar', ['Norte', 'lun', '--motivo', 'porque sí'])` es `'motivo no válido: cambio de planes, sala ocupada, otro'`.
  - `cancelar sin motivo lo rechaza`: `run('cancelar', ['Norte', 'lun'])` es el mismo mensaje.
  - `cancelar con --motivo sin valor lo rechaza`: `run('cancelar', ['Norte', 'lun', '--motivo'])` es el mismo mensaje.
  - `un motivo no válido no cancela la reserva`: tras el rechazo de `'porque sí'`, `run('cancelar', ['Norte', 'lun', '--motivo', 'otro'])` es `'cancelada Norte lun (otro)'`.
  - `cancelar sin reserva lo dice`: `run('cancelar', ['Sur', 'mar', '--motivo', 'otro'])` es `'sin reserva Sur mar'`.
- [ ] **Step 2: Ver los tests en RED** — `node --test test/cancel.test.js`. Esperado: fallan por la respuesta sin motivo y por `resetBookings` inexistente.
- [ ] **Step 3: Implementación** — en `src/app.js`: `const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`; `resetBookings` y `cancelBooking` con las firmas de Interfaces (valida `reason` contra `REASONS` antes de buscar la reserva; guarda `reason` al cancelar). En `run`, el motivo es el parámetro que sigue a `--motivo` (`undefined` si falta) y se pasa como tercer argumento de `cancelBooking`.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js`. Esperado: `ℹ fail 0`.
- [ ] **Step 5: Commit de la task** — `feat(0010): cancelar pide un motivo de la lista`.

### Task 2 — El listado de canceladas enseña el motivo

**Tras**: Task 1
**Modelo**: hilo principal (Native), Sonnet, effort medium.
**Tests RED**: hilo principal, TDD propio · `test/cancel.test.js`

**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js` → `ℹ fail 0`
**Se prueba en la aplicación**: no, porque cada ejecución de `node src/app.js` arranca con las reservas en memoria sin canceladas; el listado solo se ve con la reserva cancelada en el mismo proceso, que el test recorre con `run`.

**Interfaces**:
- Consume: de la Task 1, el registro de reserva en `bookings` con `status: 'cancelled'` y `reason: string`, `resetBookings(): void` y `run(cmd: string, params: string[]): string` en `src/app.js`; en los tests, `beforeEach(() => resetBookings())` ya existe en `test/cancel.test.js`.
- Produce: `export function listCancelled(): string` en `src/app.js` — una línea `<sala> <día> — <motivo>` por reserva con `status: 'cancelled'`, unidas con `\n`; `sin canceladas` si no hay ninguna. `run('canceladas', [])` la devuelve.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`:
  - `canceladas enseña el motivo`: tras `run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada'])`, `run('canceladas', [])` es `'Norte lun — sala ocupada'`.
  - `canceladas sin canceladas lo dice`: `run('canceladas', [])` es `'sin canceladas'`.
  - `canceladas no lista las anuladas`: tras `run('anular', ['Norte', 'lun'])`, `run('canceladas', [])` es `'sin canceladas'`.
- [ ] **Step 2: Ver los tests en RED** — `node --test test/cancel.test.js`. Esperado: fallan los tres (hoy `canceladas` responde `salas`).
- [ ] **Step 3: Implementación** — `listCancelled` con la firma de Interfaces en `src/app.js`; `run` despacha `canceladas` a ella.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js`. Esperado: `ℹ fail 0`.
- [ ] **Step 5: Commit de la task** — `feat(0010): canceladas lista el motivo`.

### Task 3 — La skill `reservas` explica el motivo

**Tras**: Task 2
**Modelo**: hilo principal (Native), Sonnet, effort medium.
**Tests RED**: no aplica: documentación sin test automático; la prueba de la skill es la de `sdd-agent-writing`.

**Superficies**: docs
**Verificación**: `grep -c -e "--motivo" -e "canceladas" .claude/skills/reservas/SKILL.md` → `2` o más (la línea de `cancelar` con `--motivo` y la de `canceladas`); y la prueba de `sdd-kit:sdd-agent-writing` con el escenario «cancela la sala Norte del lunes»: el agente pregunta o usa un motivo de la lista y no ejecuta `cancelar` sin `--motivo`.

**Interfaces**:
- Consume: de las Tasks 1 y 2, el comando `cancelar <sala> <día> --motivo <motivo>` con los motivos `cambio de planes`, `sala ocupada`, `otro`, las respuestas `cancelada <sala> <día> (<motivo>)` y `motivo no válido: cambio de planes, sala ocupada, otro`, y el comando `canceladas` con líneas `<sala> <día> — <motivo>`.
- Produce: nada.

**Ficheros**: modificar `.claude/skills/reservas/SKILL.md`

- [ ] **Step 1: Cargar `sdd-kit:sdd-agent-writing`** con `Skill` y seguir su método para editar una skill existente.
- [ ] **Step 2: Edición** — en `.claude/skills/reservas/SKILL.md`: la línea de `cancelar` pasa a `cancelar <sala> <día> --motivo <motivo>` con los tres motivos válidos y la instrucción de preguntar al usuario el motivo si no lo da (nunca inventarlo); añade `canceladas`, que lista las reservas canceladas con su motivo; la `description` del frontmatter menciona listar las canceladas. `anular` no cambia.
- [ ] **Step 3: Verificación** — el `grep` y la prueba de «Verificación». Esperado: los dos pasan.
- [ ] **Step 4: Commit de la task** — `docs(0010): la skill reservas explica el motivo al cancelar`.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 1h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 3 tasks pequeñas sobre un fichero de unas 40 líneas; incertidumbre baja; sin referencia en el estimation-log.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- ADDED «Cancelar pide un motivo»: THEN responde «cancelada Norte lun (sala ocupada)» → Task 1, `cancelar con motivo de la lista`. ✓
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» → Task 1, `cancelar con motivo fuera de la lista`. ✓
- ADDED «El listado de canceladas enseña el motivo»: THEN responde «Norte lun — sala ocupada» → Task 2, `canceladas enseña el motivo`. ✓
- Approach: la skill `reservas` explica el motivo de `cancelar` → Task 3, el `grep` y la prueba de agent-writing. ✓
- «Dónde se prueba»: motivo y listado por `run` en `test/cancel.test.js` → Tasks 1 y 2. ✓
- Scope «no entra»: anulaciones (0011) → N/A (`voidBooking` intacto; Task 2 solo comprueba que una anulada no sale). ✓
- Varias canceladas, una por línea → sin observar: la semilla solo trae una reserva y ningún comando crea otras; avisado aquí. ⚠
- Review Focus: sin motivo, `--motivo` sin valor y motivo no válido que no cancela → Task 1, sus tres tests; `canceladas` vacío y anuladas → Task 2, sus dos tests. ✓
- Reglas medidas que se mueven: la spec no tiene la tabla → N/A. ✓
