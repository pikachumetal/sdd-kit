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

> Borrador del cierre: sin la sección 2 (tiempo y coste) ni la 4 (verificación), que escribe el hilo principal al cerrar.

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …». `src/app.js` — 4f8e030.
- Comando `canceladas`: lista las reservas con estado cancelada, «<sala> <día> — <motivo>». `src/app.js` — 6e4d3b5.
- Pruebas: `test/cancel.test.js` (una instancia de la app por test) y el E2E del flujo core «cancela una reserva con su motivo» (`e2e/cancel.e2e.mjs`). Pasada de fix de la revisión final — 4bda8fe.
- Capacidad `bookings` creada con el delta de la spec (`.docs/sdd/capabilities/bookings.md`).

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Eje Arquitectura sin línea en el plan, decidido al despachar la revisión final: no sale — sin módulo, dependencia ni contrato nuevos; `reason` vive en la memoria del proceso — coste si está mal: un cambio de datos sin revisar en ese eje; la 0014 lo revisará al persistir.
- Task 2, test de `canceladas` acoplado al primero: workaround aplazado en la ejecución, resuelto en la pasada de fix (4bda8fe).
- Revisión final, `canceladas` sin canceladas devuelve una línea en blanco: no se decide un texto nuevo sin la spec — coste si está mal: quien lo lanza ve una línea en blanco.
- Revisión final, etiquetas de la spec («Nuevas»/ADDED frente a MODIFIED por el cambio de `cancelar` sin motivo; numeración 1→3 de las decisiones): arreglarlo es una enmienda de spec; queda para el dev-lead — coste si está mal: `bookings` fusionada como ADDED sin marcar el cambio de comportamiento.
- Presupuesto E2E 0,5 min: 30,2 s tras la pasada, por una unidad; lo causan tests de la 0005 y la 0007 — a deuda «Por triar» en el cierre.

## 5. Aprendizajes

- Los tests unitarios abren una instancia de la app por test con `import('../src/app.js?test=N')`, igual que `server.mjs` por sesión → `operations.md` §Testing «Datos» (ya lo dice; sin cambio).

Minors aplazados: el test del motivo inválido no usa el GIVEN de Norte lun; argumentos en otro orden (`cancelar --motivo otro Norte lun`); `canceladas` vacío; `reasonOf` sin test directo; `test/cancel.test.js` pasó de CRLF a LF.

## 6. Adendas

- _Ninguna_
