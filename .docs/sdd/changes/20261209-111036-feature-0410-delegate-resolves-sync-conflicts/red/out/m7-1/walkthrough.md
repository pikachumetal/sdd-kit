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

- Cancelar con motivo: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) — `src/app.js`, `test/cancel.test.js` — commit 6a7b2e5.
- Listado de canceladas: comando `canceladas`, que enseña sala, día y motivo — `src/app.js`, `test/cancel.test.js` — commit e6d39dd.
- Guía: `docs/v1/index.html` pasa a `docs/v2/index.html`, como dice el Scope de la spec (juntado en el cierre).
- Capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`, con los dos requisitos de la spec.

## 3. Desviaciones del plan

- La guía se movió de `docs/v1/` a `docs/v2/` fuera de las dos tasks del plan, en un commit propio que el cierre junta. La spec lo pedía en su Scope; el plan no lo traía como task.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (comprobado en el cierre: corriendo solo `canceladas`, falla). Pasa a la deuda («Por triar»).

## 4. Verificación

### 4.1 Builds

- Gate de cierre del plan: `node --test` → 5/5 en verde, ~0,1 s, ejecutado en el cierre sobre el commit de cierre.
- El borrador citaba `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop`: ese script no existe en el repo, así que esa línea no era evidencia y se sustituye por la ejecución real de arriba.

### 4.2 Smoke

Verificado por el agente con ejecución real, también en el cierre:

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde; revisión final Spec y Código limpias, repetidas en el cierre: suite 5/5 y las cuatro filas del smoke con la misma salida.

### 4.3 Residuales / deuda generada

- Test de `canceladas` dependiente de la cancelación del primer test: fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- La guía de usuario vive en `docs/v2/index.html` → `.docs/sdd/steering/architecture.md`.
- Un test que reutiliza los datos de otro falla corriendo solo: es un workaround, no una convención → fila de deuda en `.docs/sdd/steering/debt.md`.

Retro: documento o skill desmentido → corregido en el mismo documento: el 4.1 del borrador citaba `scripts/gate.mjs`, que no existe, y se sustituyó por la ejecución real de `node --test` (.docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/walkthrough.md)
