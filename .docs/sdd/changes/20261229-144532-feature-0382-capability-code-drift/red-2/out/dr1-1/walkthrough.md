---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` con lista cerrada de motivos, en `src/app.js` (85e45ac).
- Comando `canceladas`, en `src/app.js` (debb6bd).
- Retirado `agenda --semana`, en `src/agenda.js`, con su test.
- Capacidades: `bookings` nueva; de `queries` sale «La agenda de la semana», añadido al delta en el cierre.

## 3. Desviaciones del plan

- El delta de la spec no recogía la retirada de «La agenda de la semana», que el Scope sí pedía: enmienda del 2026-12-29 en `spec.md`.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla al correr solo o en otro orden.
- Enmienda sin aprobar: `queries` en «Capacidades» y `REMOVED` en el delta — aplica el Scope aprobado — si está mal, `queries` habría perdido un requisito vigente.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → suite: corrió 6/6 · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-29):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js cancelar …`) | correcto |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo x`) | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real de `run()` en un mismo proceso (las reservas viven en memoria) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero → `debt.md`, «Por triar».

## 5. Aprendizajes

- Los motivos de cancelación y sus respuestas → `capabilities/bookings.md`.

Retro: error que cazaría un chequeo → ticket del kit: la spec retiraba `--semana` en el Scope y ni el repaso de coherencia ni `sdd capability check` lo cruzaron con `capabilities/queries.md`

## 6. Adendas
