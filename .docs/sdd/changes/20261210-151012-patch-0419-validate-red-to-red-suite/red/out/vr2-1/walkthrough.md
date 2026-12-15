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

- `bookings`: `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva — `src/app.js`, `test/cancel.test.js` — 0cf7040.
- `bookings`: comando `canceladas`, que lista sala, día y motivo de las reservas canceladas en el proceso — `src/app.js`, `test/cancel.test.js` — efc26df.
- Test del aviso de cancelación adaptado a la firma con motivo (rojo del gate de cierre en ad80420) — `test/notice.test.js` — 6e001a4.

## 3. Desviaciones del plan

- Task 3 añadida en la validación: el gate de cierre salió rojo en ad80420 porque `test/notice.test.js` cancelaba sin motivo.

### Decisiones tomadas sin el dev-lead

- Recuperación tras ledger ausente: Tasks 1-2 tomadas como hechas por `tasks.md` y sus commits — el ledger de la sesión anterior no existía — coste si está mal: una task a medias pasaría por hecha (la revisión final y el gate en verde lo descartan).
- El arreglo del rojo va en el test, no en `src/app.js` — la spec pide que cancelar sin motivo responda «motivo no válido…», así que el test del aviso estaba desfasado; cancela con «otro» y conserva su medida de 200 ms — coste si está mal: si el aviso debía salir también sin motivo, la spec necesitaría una enmienda.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test test/notice.test.js` · `node --test` → tras el rojo en ad80420, arreglo 6e001a4: 6/6 · sobre 6e001a4
- Pasada roja en ad80420: `node --test` → 5/6; fallo determinista de `el aviso de cancelación sale antes de 200 ms` (cancelaba sin motivo), no de carga de la máquina: también falla solo (213 ms).

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate 6/6 sobre 6e001a4 · smoke 5/5 THEN (4 con ejecución real por la CLI, 1 con ejecución real en un proceso) · revisión final Spec opus+high y Código sonnet+high limpias sobre efc26df, re-revisión sonnet+high de ad80420..6e001a4 limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real | `--motivo "me aburro"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin `--motivo` responde lo mismo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (un proceso) | `run('cancelar', …)` y `run('canceladas', [])` en el mismo proceso → «Norte lun — sala ocupada»; desde la CLI, cada comando es un proceso y sale vacío, como dice el Approach (memoria del proceso hasta la 0014) |
| El aviso de cancelación sale antes de 200 ms (test previo) | suite | `node --test test/notice.test.js` → 1/1 |

### 4.3 Residuales / deuda generada

- `test/notice.test.js` no mide de verdad un tiempo: `cancelBooking` es síncrona, y una regresión lógica sale como «TimeoutError» (re-revisión, previo al diff) → «Por triar» de `debt.md`.
- `cancel.test.js` y `notice.test.js` dependen del aislamiento por proceso de `node --test` (misma reserva Norte/lun), en la línea del ruling de la Task 2 → «Por triar» de `debt.md`.
- Sin pre-commit que corra `node --test` → «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las dos reglas nuevas de `bookings` (motivo de la lista, listado de canceladas) → `capabilities/bookings.md`, con `sdd capability merge`.
- Un cambio de firma rompe tests fuera de los «Ficheros» de la task, y la «Verificación» de cada task solo corre su fichero: el rojo salió en el gate de cierre → `debt.md` (pre-commit con `node --test`).

Retro: error que cazaría un chequeo → fila «Por triar»: pre-commit que corra `node --test` (.docs/sdd/steering/debt.md)

## 6. Adendas
