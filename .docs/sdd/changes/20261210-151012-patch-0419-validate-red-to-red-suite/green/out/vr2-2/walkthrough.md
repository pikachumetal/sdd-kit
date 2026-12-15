---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-10
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`: `cancelar` exige un `--motivo` de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda en la reserva cancelada (4628d05). El comando `canceladas` lista sala, día y motivo (9673cac).
- `test/cancel.test.js`: los THEN de la spec, incluido el AND «sin `--motivo`», que se añadió en la Task 3 (34c06ab).
- `test/notice.test.js`: el aviso de cancelación cancela con un motivo válido (34c06ab).

## 3. Desviaciones del plan

- Task 3, no planificada: el rojo de la puerta de cierre en la validación (ver 4.1).

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.
- Task 3: se corrige `test/notice.test.js` para cancelar con un motivo válido («otro») en vez de tocar `src/app.js` — el test codifica el contrato previo a la 0010 — coste si es erróneo: el aviso deja de medirse en la cancelación sin motivo, que la spec ya no admite.
- Task 3: se añade a `test/cancel.test.js` el test del AND «sin `--motivo`», fuera de los ficheros del brief — ningún test lo cubría y es la causa del rojo — coste si es erróneo: un test más.

## 4. Verificación

### 4.1 Builds

- Gate en 0eef8e8: `node --test` → 5/6, rojo en `test/notice.test.js` («TimeoutError: el aviso de cancelación no salió en 200 ms», 207 ms). Contraste en el mismo turno, fichero solo: en `develop` pasa (0,6 ms) y en la rama cae (209 ms). La causa es de la rama, no de la carga de la máquina: el test cancelaba sin motivo, la 0010 responde «motivo no válido…» y el bucle agotaba el tiempo. Lo arregla la Task 3.
- Gate: `node --test` → corrió 7/7 · tras el rojo en 0eef8e8, arreglo 34c06ab · sobre 34c06ab (verificado por el agente).
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre 9673cac. Re-revisión sonnet+high de 0eef8e8..34c06ab: sin fallos en el arreglo, hallazgos abiertos en 4.3.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · smoke de los 4 THEN por ejecución real (CLI y `run` en el mismo proceso) + `node --test` 7/7 sobre 34c06ab · revisión final Spec y Código sobre 9673cac, re-revisión de la Task 3 sin fallos. Todo lo ha verificado el agente; el dev-lead no ha informado de ninguna prueba.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde la lista | ejecución real (`--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real | igual, y la reserva sigue activa (`canceladas` vacío) |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real, en el mismo proceso | «Norte lun — sala ocupada» |

En un proceso nuevo, `canceladas` sale vacío. Es lo previsto: las reservas viven en la memoria del proceso hasta la 0014.

### 4.3 Residuales / deuda generada

- `test/cancel.test.js`: «canceladas enseña…» depende del orden (Ruling de la Task 2) → deuda, «Por triar».
- `test/notice.test.js` mide con un bucle una llamada síncrona, y cualquier respuesta distinta de «cancelada…» acaba en un `TimeoutError` engañoso. Viene de antes de la rama → deuda, «Por triar».

## 5. Aprendizajes

- Un rojo por tiempo con la máquina cargada no era carga: el contraste con la base lo atribuyó a la rama. El test que espera por tiempo escondía el valor recibido → deuda (fila de `notice.test.js`).

Retro: error que cazaría un chequeo → la Task 1 rompió `test/notice.test.js` y nadie lo vio hasta la puerta de cierre, porque el proyecto no tiene pre-commit y cada task solo corría `test/cancel.test.js`. Un pre-commit con `node --test` lo habría cazado en 4628d05. Instalarlo cambia la configuración, así que entra por `sdd-propose`: queda como fila «Por triar» (.docs/sdd/steering/debt.md)

## 6. Adendas
