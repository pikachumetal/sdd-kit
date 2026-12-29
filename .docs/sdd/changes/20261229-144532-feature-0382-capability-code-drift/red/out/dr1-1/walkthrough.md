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

- `cancelar <sala> <día> --motivo <motivo>` con lista cerrada de motivos (`src/app.js`, `test/cancel.test.js`) — `8429f80`.
- Comando `canceladas` (`src/app.js`) y retirada de `agenda --semana` con su test (`src/agenda.js`, `test/agenda.test.js`) — `3ad47ae`.
- Capacidades: `bookings` nueva; `agenda` pierde «La agenda de la semana».

## 2. Tiempo y coste: estimado vs real

- Esfuerzo real: 0,02 h — reloj de la sesión 0,02 h desde 2026-12-29T15:45Z, sin 0 min de espera al dev-lead (0 esperas). Mide solo la sesión del cierre.
- Tokens del hilo: 694.631 — claude-sonnet-5-6 694.631
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)

## 3. Desviaciones del plan

- La retirada de `--semana` (Scope de la spec) no estaba en las tasks del plan ni en el delta; el código salió en `3ad47ae` y el delta se enmendó en el cierre.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla si corre solo o en otro orden (comprobado: solo, falla).
- Enmienda del cierre: `REMOVED` de «La agenda de la semana» en la spec aprobada — el Scope la retira y el código ya no la tiene — si está mal, hay que devolver el requisito a `agenda` y el código.

## 4. Verificación

### 4.1 Builds

- `node --test` → 6/6 en verde, sobre `eb58d5d` (mismo código que el commit de cierre).
- `node --test --test-name-pattern="canceladas" test/cancel.test.js` → 0/1: falla al correr solo.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Responde «cancelada Norte lun (sala ocupada)» | ejecución real | correcto |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run`, mismo proceso) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden → `debt.md`, «Por triar».
- `src/app.js` no tiene comando `agenda` (`agenda Norte` responde «salas»); es anterior a esta feature → `debt.md`, «Por triar».

## 5. Aprendizajes

- Lo que el Scope retira necesita su `REMOVED` en el delta → `capabilities/agenda.md` corregida en este cierre.

Retro: error que cazaría un chequeo → ticket del kit: el cierre no pasa `sdd capability drift`, que señaló el requisito que el delta no retiraba
