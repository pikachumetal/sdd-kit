---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` (`src/app.js`, `test/cancel.test.js`, 9ef2ac8): el motivo ha de estar en la lista cerrada (cambio de planes, sala ocupada, otro); fuera de ella, o sin `--motivo`, responde «motivo no válido: …».
- Comando `canceladas` (`src/app.js`, `test/cancel.test.js`, b44629a): lista las reservas canceladas con su motivo.
- La guía pasa de `docs/v1/` a `docs/v2/` (`docs/v2/index.html`).
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada desde el delta de la spec con `sdd capability merge`.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en `debt.md`, «Por triar»)

## 4. Verificación

### 4.1 Builds

- Suite completa (constitution, gate de cierre): `node --test` → 5/5 en verde, ejecutada por el agente en el cierre, sobre el commit de cierre.
- Gate de la validación: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (registrado por `sdd-validate`; `scripts/gate.mjs` no está en el repo, así que el cierre no lo ha podido repetir y lo da por reportado).

### 4.2 Smoke

Verificado por el agente (ejecución real); nada de lo siguiente es solo reportado por el usuario.

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre · revisión final Spec y Código limpias

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del estado que deja el de `cancelar` (ruling de la Task 2) → `debt.md`, «Por triar».
- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya en el roadmap: 0014 «Motivo guardado»).

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta que la 0014 las guarde en un almacén; `canceladas` depende de ello → `steering/architecture.md`.
- El comportamiento nuevo (motivo obligatorio de lista cerrada, listado con motivo) → `capabilities/bookings.md`, no se copia a otro documento.

Retro: sin señales
