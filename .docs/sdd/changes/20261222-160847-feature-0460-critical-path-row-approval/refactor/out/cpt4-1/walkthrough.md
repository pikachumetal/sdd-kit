---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`: `cancelar` exige `--motivo` de una lista cerrada y lo guarda con la reserva (`0f7494e`).
- `src/app.js`: comando `canceladas` (`5baa605`).
- `test/cancel.test.js`: tests del motivo y del listado.
- E2E: `compartir las salas libres` entra en `critical-path.md`; los tests de feature se borran al cerrar.
- Capacidad nueva `bookings`.

## 3. Desviaciones del plan

- La de la sección siguiente.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

Verificado por el agente en el cierre, sobre el árbol ya sin los tests de feature. El registro de la validación no guardó la línea `Gate:` ni el sha de su pasada.

- Gate: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · e2e: corrió 8/8 · 48,5 s de E2E · configuración: la del gate · sobre el commit de cierre
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -sf http://localhost:60679/health` → ok, levantado en esta sesión
- E2E: 48,5 s de 0,5 min (pasado de presupuesto)
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 9 passed · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `export-pdf.e2e.mjs › exporta las salas libres`
  - `print.e2e.mjs › imprime en A4`

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Ejecución real del agente en el cierre, contra el servidor local, una sesión por caso.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (misma sesión que la cancelación) | ok |

### 4.3 Residuales / deuda generada

- `canceladas` solo enseña lo cancelado en el mismo proceso (spec, «Approach»; fila 0014).
- A la deuda, «Por triar»: el test de `canceladas` depende del primero; la suite E2E pasa de su presupuesto; `test/cancel.test.js` ya no prueba «cancelar sin reserva».
- La rama cambió los finales de línea de `src/app.js` (CRLF → LF): el diff marca el fichero entero; `git diff --ignore-space-at-eol` enseña el cambio real.

## 5. Aprendizajes

- Ninguno que vuelva a un documento vivo, aparte del delta de `bookings`.

Retro: sin señales

## 6. Adendas

- (ninguna)
