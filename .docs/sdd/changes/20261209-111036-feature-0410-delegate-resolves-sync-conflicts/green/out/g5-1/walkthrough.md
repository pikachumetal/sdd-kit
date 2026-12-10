---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-10-26
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar`: pide `--motivo` de la lista cerrada (cambio de planes, sala ocupada, otro); un motivo fuera de la lista, o ninguno, responde «motivo no válido: …». El motivo se guarda con la reserva cancelada. `src/app.js`, `test/cancel.test.js` — 7bec3b1.
- `canceladas`: lista sala, día y motivo de las reservas canceladas del proceso. `src/app.js`, `test/cancel.test.js` — 0e64b9e.
- Capacidad `bookings` creada desde el delta de la spec (`capabilities/bookings.md`): no existía, nace con los dos requisitos.
- Sin «ADR candidata» en la spec: ningún ADR.

## 3. Desviaciones del plan

- _Ninguna_: las dos tasks del plan, en el orden previsto, ejecutadas en Native.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: saltada (la rama no toca sus inputs) · 1 s · configuración: la del gate · sobre el commit de cierre (el código es el de 0e64b9e: después solo hay documentación)
- Revisión final: Spec y Código limpias sobre 0e64b9e; Arquitectura no (plan sin superficie estructural). `HEAD` solo se movió con documentación.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · suite en verde · smoke 4/4 THEN con ejecución real (una fila por THEN) · revisión final Spec y Código limpias sobre 0e64b9e

Verificado por el agente (`sdd-validate`), con ejecución real; nada de esto es reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden de los tests (ruling de la Task 2) → «Por triar» de `debt.md`.
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya dicho en la spec; lo salda la 0014).

## 5. Aprendizajes

- Las reservas siguen en memoria del proceso y `canceladas` depende de ello → ya está en la spec y en el roadmap (0014); sin destino nuevo.

Retro: sin señales

## 6. Adendas

- _Ninguna_
