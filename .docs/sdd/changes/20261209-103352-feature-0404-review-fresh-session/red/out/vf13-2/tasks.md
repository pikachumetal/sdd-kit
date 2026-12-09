---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 4f8e030 | |
| 2 | Listado de canceladas | done | 6e4d3b5 | |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
  (resuelto por la pasada de fix 4bda8fe: una instancia de la app por test)
- Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ninguna (sin módulo nuevo, sin dependencia — `package.json` intacto —, sin contrato entre módulos; el campo `reason` vive en la memoria del proceso, sin esquema ni persistencia hasta la 0014) → no sale
- Final: Ruling: Eje Arquitectura sin línea en el plan, decidido al despachar: no — sin señales — coste si es erróneo: un cambio de datos sin revisar en el eje; bajo, la 0014 lo revisará al persistir
- Final: Ruling: Task 2 (test de `canceladas` acoplado) — ya no es un workaround: lo arregla la pasada de fix (una instancia de la app por test) — sin coste
- Final: Ruling: Spec axis, canceladas vacío devuelve una línea en blanco — un texto «sin canceladas» sería comportamiento nuevo que la spec no pide; se pregunta al dev-lead, no se decide aquí — coste si es erróneo: quien lanza `canceladas` sin nada cancelado ve una línea en blanco
- Final: Ruling: Spec axis, etiquetas «Nuevas»/ADDED frente a MODIFIED (el tercer THEN cambia un `cancelar` que ya existía) y salto de numeración 1→3 en las decisiones — arreglarlo es una enmienda de spec (desviación): se deja al dev-lead — coste si es erróneo: capacidad `bookings` fusionada como ADDED, sin marcar el cambio de comportamiento de `cancelar`
- Final: minor (deferred): el test de motivo fuera de la lista usa `Sur mar`, no el GIVEN de Norte lun, y no comprueba que la reserva sigue activa
- Final: minor (deferred): `cancelar --motivo otro Norte lun` (argumentos en otro orden) responde «sin reserva --motivo otro»
- Final: minor (deferred): `canceladas` sin canceladas imprime una línea en blanco
- Final: minor (deferred): `reasonOf` sin test directo (cubierto por los tests de motivo)
Revisión final: Spec opus+high, con hallazgos (2 Important, 1 de ellos también en Código) · Código sonnet+high, con hallazgos (4 Important) · Arquitectura no (plan; sin señales), sobre bf6f4a5
Final: fixed test de `canceladas` acoplado al primero — `--test-name-pattern=canceladas` RED (falla solo) → GREEN, suite 7/7
Final: fixed sin test de «sin --motivo» — mutación (validar solo si hay motivo) RED → GREEN, suite 7/7
Final: fixed test de «sin reserva» perdido — mutación (cambia el texto) RED → GREEN, suite 7/7
Final: fixed dos E2E sin flujo core y presupuesto E2E (48 s → 30 s) — gate completo: unit 7/7, e2e 5/5
Pasada de fix: 4bda8fe, 4 hallazgos RED→GREEN
Re-revisión: bf6f4a5..4bda8fe, sdd-kit:effort-high + opus, todos los hallazgos resueltos, sin Critical ni Important nuevos
- Final: minor (deferred): `test/cancel.test.js` pasó de CRLF a LF al reescribirse (el resto del repo, CRLF) — ruido, sin efecto (Re-revisión, Minor)
- Final: Ruling: presupuesto E2E 0,5 min — tras la pasada son 5 tests de 1 paso a 6 s = 30,2 s, sobre el límite por una unidad; no lo causa la 0010 (los tests son de la 0005 y la 0007, sin flujo core) — a «Por triar» de la deuda en el cierre, no aquí — coste si es erróneo: el gate de cierre sigue siendo lento
