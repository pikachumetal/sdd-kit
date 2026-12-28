---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-28
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista y lo guarda (`src/app.js`, 88b574b).
- Comando `canceladas`: lista sala, día y motivo (`src/app.js`, `test/cancel.test.js`, a6f758a).
- `architecture.md` dice que `src/app.js` también valida el motivo, con la línea que fija el Scope de la spec.
- Capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- _Ninguna_.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya (Task 2)
  — workaround hasta que cada test prepare sus datos — si está mal, el test falla solo o en otro orden.
  Comprobado en el cierre: ejecutado solo, falla. Va a deuda.

## 4. Verificación

### 4.1 Builds

- `node --test` → 5/5 en verde, ejecutado por el agente en el cierre.
- Gate: `node --test` → test: corrió 5/5 · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo siguiente lo ha verificado el agente en el cierre; el dev-lead no ha reportado pruebas propias aquí.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Motivo de la lista responde «cancelada Norte lun (sala ocupada)» | ejecución real (CLI) | OK |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real (CLI) | OK |
| Sin `--motivo` responde «motivo no válido: …» | ejecución real (CLI); sin test en la suite | OK |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run`, mismo proceso) y `suite` | OK |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden: fila en «Por triar» de `debt.md`.
- Por CLI, `canceladas` en otro proceso sale vacío: las reservas viven en memoria hasta la 0014, como dice la spec.

## 5. Aprendizajes

- Ninguno nuevo para los documentos vivos.

Retro: sin señales
