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

- `bookings`: `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva — `src/app.js`, b0598cc.
- `bookings`: comando `canceladas`, que lista sala, día y motivo de lo cancelado en el proceso — `src/app.js`, a15b5e0.
- Turno de arreglo de la validación: `test/notice.test.js` pasa un motivo de la lista — 71b5199.

## 2. Tiempo y coste: estimado vs real

- No aplica: el proyecto no tiene `steering/estimation.md`.

## 3. Desviaciones del plan

- Task 3 añadida en la validación: la puerta de cierre falló en 87746dd porque `test/notice.test.js` cancelaba sin motivo, y desde la Task 1 el motivo es obligatorio.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.
- Task 3: se adapta `test/notice.test.js` (fuera de los Ficheros del plan) para que pase un motivo de la lista; el código queda como pide la spec — coste si es erróneo: el aviso debería salir sin motivo y la spec tendría que cambiar.
- Task 3: el RED es la pasada roja de la puerta en 87746dd; la contraprueba con un motivo fuera de la lista vuelve a fallar — coste si es erróneo: el test podría pasar por otra razón.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → rojo en 87746dd (5/6: «el aviso de cancelación sale antes de 200 ms», 206 ms; 5/5 en rojo corriendo solo, pasa en la base 859fcb0: no era la carga de la máquina).
- Gate tras el rojo en 87746dd, arreglo 71b5199: `node --test` → 6/6, ~0,3 s, sobre 71b5199.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · suite 6/6 sobre 71b5199 · smoke 4/4 THEN con ejecución real · revisión final Spec y Código limpia sobre a15b5e0, re-revisión de 87746dd..71b5199 limpia (2 menores diferidos)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` (con `--motivo "me aburro"`) |
| Sin `--motivo` responde lo mismo | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | `Norte lun — sala ocupada` (en el mismo proceso, con `run`; desde la CLI cada comando es un proceso nuevo y sale vacío, como dice el Approach hasta la 0014) |

### 4.3 Residuales / deuda generada

- `test/notice.test.js` presenta cualquier respuesta incorrecta como `TimeoutError` y no mide un tiempo real (`cancelBooking` es síncrona): el rojo de 87746dd parecía lentitud y era validación.
- `test/notice.test.js` y el test de `canceladas` dependen del aislamiento por fichero o del orden: con `--test-isolation=none` falla el del aviso.
- El THEN «sin `--motivo`» no tiene test propio en la suite: solo la ejecución real del smoke.
- Las tres van a «Por triar» de `steering/debt.md`.

## 5. Aprendizajes

- El delta de `bookings` → `capabilities/bookings.md` (creado en este cierre con `sdd capability merge`).
- Los tests comparten el estado en memoria de `src/app.js` dentro de cada fichero → deuda («Por triar»), no convención: el arreglo es que cada test prepare sus datos.

Retro: error que cazaría un chequeo → fila de deuda: que `test/notice.test.js` compruebe el texto de la respuesta en vez de reintentar hasta el timeout (`.docs/sdd/steering/debt.md`)

## 6. Adendas

- (ninguna)
