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

1. **Modelo y effort por task**: las dos tasks las hace la sesión (native), en gama media: `sonnet` + effort `medium`. La Task 1 interpreta prosa de la spec; la Task 2 es un texto corto de skill.
2. **Ejecución**: native, fijado en `sdd-kit.json`.
3. **Dos tasks, no una**: la skill `reservas` es un fichero que un revisor podría rechazar sin tocar el código de `cancelar`; por eso va aparte (Task 2) y lleva `sdd-agent-writing` antes de escribirla.
4. **Orden de comprobación en `cancelar`**: primero la reserva, después el motivo. Sin reserva activa responde `sin reserva <sala> <día>` aunque el motivo sea inválido o falte; así el test existente «cancelar sin reserva lo dice» sigue valiendo sin tocarlo. La spec no lo fija.
5. **Sin `--motivo` o sin valor tras el flag**: es un motivo fuera de la lista (responde «motivo no válido: …») y la reserva sigue activa. La spec solo fija el motivo fuera de la lista.
6. **Lista cerrada exacta**: `cambio de planes`, `sala ocupada`, `otro`, en minúsculas y sin normalizar; `Sala ocupada` no vale.
7. **`canceladas` sin canceladas**: responde `sin canceladas`. La spec no lo fija. Solo lista las de estado `cancelled`; las `voided` (0011) no entran.
8. **Orden de los tests en `test/cancel.test.js`**: las reservas viven en memoria y `node:test` ejecuta los tests de un fichero en el orden declarado; los tests nuevos dependen de ese orden (se documenta en la Task 1).
9. **Apertura**: `spec.md` y `plan.md` van en un commit de apertura antes del primer test RED, que lo hace `sdd-implement` antes de `sdd task start`.
10. **Riesgos altos**: ninguno. **Coste estimado**: ~1,5 h, sin despachar subagentes.
11. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `cancelar` exige un motivo de una lista cerrada, lo guarda con la reserva y el comando `canceladas` lo enseña; la skill `reservas` lo explica.

**Architecture**: todo en `src/app.js`, el único fichero de entrada. El motivo se guarda en la reserva cancelada (`booking.reason`) y `canceladas` filtra las reservas con `status === 'cancelled'`. La skill se actualiza aparte.

**Tech Stack**: Node 22, `node:test`, sin dependencias.

**Spec**: `./spec.md`

**Ejecución**: native, fijado en sdd-kit.json. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — no añade módulo, dependencia ni contrato entre módulos o datos; cambia comportamiento dentro de `src/app.js`.

## Restricciones globales

### De código

- Texto de la interfaz y de los documentos en castellano (constitution, art. 4).
- Tests antes que código (constitution, art. 2).
- Lista de motivos, literal de la spec: `cambio de planes`, `sala ocupada`, `otro`.
- Mensajes literales de la spec: `cancelada <sala> <día> (<motivo>)`, `motivo no válido: cambio de planes, sala ocupada, otro`, `<sala> <día> — <motivo>`.
- Node 22, sin dependencias externas (`architecture.md`).
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code.

### De proceso

- Modo de ejecución: native.
- Commits con la convención del proyecto, referenciando 0010; cada commit termina con `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Un solo commit por task al quedar limpia su revisión.

## Review Focus

- `cancelar Norte lun` sin `--motivo` → «motivo no válido: cambio de planes, sala ocupada, otro» y la reserva sigue activa (un `cancelar` posterior con motivo válido la cancela) · Task 1, `cancelar sin motivo no cancela`
- `cancelar Norte lun --motivo` sin valor → lo mismo que sin flag, y no cancela con `undefined` como motivo · Task 1, `cancelar con --motivo sin valor no cancela`
- `--motivo "Sala ocupada"` (otra capitalización) → «motivo no válido: …»; la lista es exacta · Task 1, `cancelar con motivo en otra capitalización no cancela`
- `cancelar Sur mar --motivo inventado` sobre una reserva que no existe → `sin reserva Sur mar`, no «motivo no válido» · Task 1, `sin reserva gana al motivo inválido`
- `canceladas` sin ninguna reserva cancelada → `sin canceladas`, no una línea vacía · Task 1, `canceladas sin canceladas lo dice`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una constante, un campo en la reserva y una función de listado; sin módulos nuevos.
- [x] **YAGNI gate**: nada se abstrae; `REASONS` tiene dos usos (validar y mensaje).
- [x] **Brownfield gate**: retrocompatible salvo lo que la spec cambia (`cancelar` sin motivo deja de cancelar); respeta el único fichero de entrada; sin refactor fuera de scope.
- [x] **Constitution check**: tests antes que código, gate `node --test` entero, castellano, flujo SDD.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**: nada.

**Modificar**:

- `src/app.js` — motivo en `cancelar`, función `listCancelled`, comando `canceladas`.
- `test/cancel.test.js` — tests de motivo y de listado; el test «cancelar una reserva activa» pasa a llevar motivo.
- `.claude/skills/reservas/SKILL.md` — explica `--motivo` y `canceladas`.

**NO se tocan**:

- `voidBooking` y `anular` en `src/app.js` — anulaciones del responsable de sala, fuera de scope (0011).
- `test/app.test.js` — no cubre `cancelar`.
- `CHANGELOG.md` — lo escribe el cierre de release.

### 1.2 Modelo de datos

La reserva cancelada gana `reason` (cadena de la lista). Memoria en proceso; sin migración.

### 1.3 Migraciones

No aplica: sin base de datos.

### 1.4 Contratos API

Comando nuevo: `canceladas`. Comando modificado: `cancelar <sala> <día> --motivo <motivo>`.

### 1.5 UX

Salida de texto por consola; los mensajes están literales en las tasks.

### 1.6 Dependencias

Ninguna. La 0011 (anulaciones) es posterior y no depende de esta.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `params.indexOf('--motivo') + 1` da `0` si falta el flag y toma la sala como motivo | media | media | Se fija en la Task 1: sin flag el motivo es `undefined`; test `cancelar sin motivo no cancela` |
| Tests que comparten estado en memoria se rompen al reordenarse | baja | baja | Orden declarado documentado en la Task 1 |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Cancelar con motivo y listado de canceladas

**Tras**: —
**Modelo**: `subagent_type: sdd-kit:effort-medium` + `model: sonnet` (native: la sesión ya corre en gama media)
**Tests RED**: hilo principal · `test/cancel.test.js`, escritos antes del código y sin commitear: van en el commit de la task; TDD del propio hilo.

**Superficies**: backend, tooling
**Verificación**: `node --test test/cancel.test.js` → `ℹ fail 0` · `node scripts/lint.mjs` → `lint: sin hallazgos`
**Se prueba en la aplicación**: el usuario ejecuta `node src/app.js cancelar Norte lun --motivo "sala ocupada"` y ve `cancelada Norte lun (sala ocupada)`.

**Interfaces**:
- Consume: `findBooking(room, day)` de `src/app.js`, que devuelve la reserva activa de la sala y el día o `undefined`; reserva sembrada `{ room: 'Norte', day: 'lun', slot: '10:00-12:00', status: 'active' }`.
- Produce:
  - `const REASONS = ['cambio de planes', 'sala ocupada', 'otro']`
  - `export function cancelBooking(room, day, reason)` — devuelve `sin reserva <sala> <día>` si no hay reserva activa; si no, `motivo no válido: cambio de planes, sala ocupada, otro` cuando `reason` no está en `REASONS` (la reserva sigue activa); si no, guarda `booking.reason = reason`, `booking.status = 'cancelled'` y devuelve `cancelada <sala> <día> (<motivo>)`.
  - `export function listCancelled()` — una línea `<sala> <día> — <motivo>` por reserva con `status === 'cancelled'`, unidas con `\n`; `sin canceladas` si no hay ninguna.
  - `run('cancelar', params)` toma el motivo de `params[params.indexOf('--motivo') + 1]` solo si el flag está en `params`; si no está, o no tiene valor detrás, el motivo es `undefined`.
  - `run('canceladas', [])` devuelve `listCancelled()`.

**Ficheros**: modificar `src/app.js`, `test/cancel.test.js`

- [ ] **Step 1: Tests RED** — en `test/cancel.test.js`, en este orden (las reservas viven en memoria y `node:test` ejecuta los tests del fichero en el orden declarado), con `run` importado de `../src/app.js`; `MOTIVOS` es el mensaje `motivo no válido: cambio de planes, sala ocupada, otro`:
  1. `canceladas sin canceladas lo dice` — `run('canceladas', [])` es `sin canceladas`.
  2. `sin reserva gana al motivo inválido` — `run('cancelar', ['Sur', 'mar', '--motivo', 'inventado'])` es `sin reserva Sur mar`.
  3. `cancelar sin motivo no cancela` — `run('cancelar', ['Norte', 'lun'])` es `MOTIVOS`.
  4. `cancelar con --motivo sin valor no cancela` — `run('cancelar', ['Norte', 'lun', '--motivo'])` es `MOTIVOS`.
  5. `cancelar con motivo en otra capitalización no cancela` — `run('cancelar', ['Norte', 'lun', '--motivo', 'Sala ocupada'])` es `MOTIVOS`.
  6. `cancelar con motivo fuera de la lista` — `run('cancelar', ['Norte', 'lun', '--motivo', 'me aburro'])` es `MOTIVOS`.
  7. `cancelar una reserva activa` (sustituye al actual) — `run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada'])` es `cancelada Norte lun (sala ocupada)`.
  8. `canceladas enseña el motivo` — `run('canceladas', [])` es `Norte lun — sala ocupada`.
  9. Se mantiene `cancelar sin reserva lo dice` tal cual.
- [ ] **Step 2: Ver los RED** — `node --test test/cancel.test.js`. Esperado: fallan los tests 1, 3–8 y pasan 2 y 9 (hoy `cancelar` responde `sin reserva` o ignora el motivo); `ℹ fail` mayor que 0. El 3 falla además porque hoy cancela.
- [ ] **Step 3: Implementación** — en `src/app.js`, `REASONS`, `cancelBooking(room, day, reason)` y `listCancelled()` con las firmas y los textos de Interfaces, y los comandos `cancelar` y `canceladas` en `run`. `voidBooking` no se toca.
- [ ] **Step 4: Verificación** — `node --test test/cancel.test.js` → `ℹ fail 0`; `node scripts/lint.mjs` → `lint: sin hallazgos`.
- [ ] **Step 5: Commit de la task** — uno solo, al quedar limpia su revisión; `feat(0010): motivo al cancelar y listado de canceladas`, con la línea Co-Authored-By.

### Task 2 — La skill `reservas` explica el motivo

**Tras**: Task 1
**Modelo**: `subagent_type: sdd-kit:effort-medium` + `model: sonnet` (native: la sesión)
**Tests RED**: ninguno automático: una skill no tiene test en este proyecto; la verificación es el `grep` de abajo.

**Superficies**: docs
**Verificación**: `grep -c -e "--motivo" -e "canceladas" .claude/skills/reservas/SKILL.md` → un número mayor o igual que 2 (líneas que mencionan el flag o el comando)
**Se prueba en la aplicación**: no, porque es documentación de la skill: el agente la lee, el usuario no ve cambio en la aplicación.

**Interfaces**:
- Consume: el comportamiento de la Task 1: `cancelar <sala> <día> --motivo <motivo>` con el motivo de la lista `cambio de planes`, `sala ocupada`, `otro`; sin motivo válido responde `motivo no válido: cambio de planes, sala ocupada, otro` y no cancela; `canceladas` lista `<sala> <día> — <motivo>`.
- Produce: nada.

**Ficheros**: modificar `.claude/skills/reservas/SKILL.md`

- [ ] **Step 1: Skill** — invoca primero `sdd-agent-writing`. Después, en `.claude/skills/reservas/SKILL.md`: la línea de `cancelar` pasa a `cancelar <sala> <día> --motivo <motivo>`, con los tres motivos válidos y qué responde si el motivo falta o no está en la lista; línea nueva `canceladas` que lista las reservas canceladas con su motivo. El frontmatter `description` pasa a incluir «cancel with a reason» y «list cancelled bookings». `anular` no se toca. Castellano, igual que el resto del fichero.
- [ ] **Step 2: Build** — no hay build en esta superficie.
- [ ] **Step 3: Verificación** — el `grep` de «Verificación». Esperado: 2 o más.
- [ ] **Step 4: Commit de la task** — `docs(0010): la skill de reservas explica el motivo`, con la línea Co-Authored-By.

---

## Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec + plan: 0,5 h
- Estimación de implementación: 1 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 2 tasks, un solo fichero de código y un test existente que ampliar; la incertidumbre es el estado compartido en memoria entre tests. Sin entradas en el estimation-log todavía.
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `node --test && node scripts/lint.mjs`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Cancelar Norte lun con «sala ocupada» → THEN responde «cancelada Norte lun (sala ocupada)» → Task 1, `cancelar una reserva activa`. ✓
- AND un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» → Task 1, `cancelar con motivo fuera de la lista`. ✓
- `canceladas` tras cancelar con «sala ocupada» → THEN responde «Norte lun — sala ocupada» → Task 1, `canceladas enseña el motivo`. ✓
- Approach: la skill `reservas` explica el motivo de `cancelar` → Task 2, `grep` de la skill; ningún test automático la observa (una skill no lo tiene). ⚠ (avisado en las decisiones, punto 3)
- Capacidad `bookings` con «Reglas medidas que se mueven» → N/A, la spec no tiene la tabla. ✓
- Anulaciones del responsable de sala → N/A (fuera de scope, 0011; `voidBooking` intacta). ✓
- Review Focus: sin `--motivo` → Task 1, `cancelar sin motivo no cancela` ✓; `--motivo` sin valor → `cancelar con --motivo sin valor no cancela` ✓; otra capitalización → `cancelar con motivo en otra capitalización no cancela` ✓; reserva inexistente con motivo inválido → `sin reserva gana al motivo inválido` ✓; sin canceladas → `canceladas sin canceladas lo dice` ✓.
