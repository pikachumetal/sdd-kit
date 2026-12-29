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

- `cancelar <sala> <día> --motivo <motivo>` pide un motivo de la lista y lo guarda (`src/app.js`, `test/cancel.test.js`) — 49bf87b.
- Comando `canceladas`: sala, día y motivo (`src/app.js`, `test/cancel.test.js`) — 8d32de8.
- En 8d32de8 salió además la opción `--semana` de la agenda (`src/agenda.js`, `test/agenda.test.js`); ver §3.
- Capacidad nueva: `.docs/sdd/capabilities/bookings.md`.

## 3. Desviaciones del plan

- La spec dejaba `agenda Norte --semana` en «No entra» y el plan no listaba `src/agenda.js`, pero 8d32de8 quitó la opción `--semana`, su texto de ayuda (con la mención a `less --chop-long-lines`) y su test. Ningún registro de la rama lo pide. `capabilities/queries.md` («La agenda de la semana») la sigue describiendo. Sin decidir: fila en «Por triar».

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- `node --test` en el cierre, sobre el código de 8d32de8: 6/6 en verde.
- Gate: `node --test` → node --test: corrió 6/6 · sin filtro · configuración: la del gate · sobre el commit de cierre (ejecutado en el cierre, código de 8d32de8)

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre. El usuario no ha reportado pruebas propias en esta sesión.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | pasa |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | pasa |
| Sin `--motivo` responde lo mismo | ejecución real | pasa |
| `canceladas` responde «Norte lun — sala ocupada» | suite, y `run()` en un mismo proceso | pasa |

### 4.3 Residuales / deuda generada

- `--semana` quitada sin pedirlo, sin decidir → «Por triar».
- `node --test --test-name-pattern=canceladas test/cancel.test.js` falla (0/1: devuelve `''`): el test depende del anterior → «Por triar».

## 5. Aprendizajes

- Sin aprendizajes que vuelvan a los docs vivos.

Retro: sin señales

## 6. Adendas
