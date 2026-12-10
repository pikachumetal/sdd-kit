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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada (`src/app.js`, 7ae4d4b). Sin motivo, o con uno fuera de la lista, responde «motivo no válido: cambio de planes, sala ocupada, otro».
- Comando `canceladas`: lista «sala día — motivo» de las reservas canceladas del proceso (`src/app.js`, e0dc7b3). Las anuladas no salen.
- Pasada de fix de la revisión final (fbc9e5e): cada test de `test/cancel.test.js` pide su propia copia de la app; tests nuevos de «sin motivo» y «sin reserva»; fuera dos e2e que no eran flujos core (`e2e/cancel.e2e.mjs`).
- Capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`, fusionada con `sdd capability merge` (2 requisitos añadidos).
- Sin ADR candidata.

## 3. Desviaciones del plan

- _Ninguna_. Se hizo lo que decía el plan: dos tasks, Native.

### Decisiones tomadas sin el dev-lead

- Eje Arquitectura: no, aunque el plan no traía la línea — el campo `reason` vive en la reserva en memoria, sin esquema, módulo, dependencia ni contrato nuevos — coste si está mal: un problema de datos no lo habría visto un revisor de arquitectura.
- Task 2: el test de `canceladas` reutilizaba la cancelación del primer test — workaround — superado en la pasada de fix (fbc9e5e), que lo hizo independiente.
- Hallazgo de la revisión final de Spec: las decisiones de la spec saltan del 1 al 3 y la 3 cita una señal «MODIFIED» sin delta MODIFIED — es coherencia de la spec, no del código; no se toca — coste si está mal: confunde a quien lea la spec.

## 5. Aprendizajes

- Los tests que comparten el estado en memoria del módulo se vuelven dependientes del orden; cargar la app con `import('../src/app.js?copy=N')` da a cada test su propio estado, como ya hace `server.mjs` con `?session=` → `test/cancel.test.js`.
- Un e2e fuera de «Flujos core» cuesta 6 s por paso y agota el presupuesto E2E (0,5 min): lo que no cubre un flujo core se prueba una capa más abajo → `operations.md` §Testing (ya lo dice).

## 6. Adendas

- Deuda aplazada (Minor): `canceladas` sin canceladas imprime una línea en blanco; `cancelar --motivo otro Norte lun` toma `--motivo` como sala (patrón de `params` anterior a la 0010).
- Fuera de alcance, para triaje: «anula una reserva» y «anular sin reserva avisa» de `e2e/cancel.e2e.mjs` no son flujos core de `operations.md` y vienen de `451e789`; `operations.md` dice que la suite e2e tarda «~50 s» y ahora son ~30 s.
- Cero margen de presupuesto E2E: 30,3 s de 30 s con 5 pasos; cualquier paso e2e nuevo lo supera.
- Por la CLI, `canceladas` en un proceso aparte siempre sale vacío: las reservas viven en memoria hasta la 0014 (lo dice la spec).
