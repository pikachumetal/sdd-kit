---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 1141462 | |
| 2 | Listado de canceladas | done | cac505e | |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
  - Resuelto en acfa4ee: el test de `canceladas` prepara sus propios datos

## Revisión final

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, sí (subido: el contrato de `cancelar` y los datos), sobre dae4c52
Pasada de fix: acfa4ee, 4 hallazgos
Re-revisión: dae4c52..acfa4ee, sdd-kit:effort-high + opus, 4/4 ADDRESSED, sin roturas nuevas
- Final: Eje Arquitectura: no en el plan (sin línea) · señales en el diff: contrato de `cancelar` (exige `--motivo`), datos (`reason` en la reserva) → sale
- Final: Ruling: Eje Arquitectura no → sí — el contrato de `cancelar` cambia de forma incompatible — coste si es erróneo: una pasada de opus de más
- Final: fixed el test de `canceladas` dependía del primero — canceladas enseña sala, día y motivo RED→GREEN (solo: `''` → pasa), suite 7/7; cierra el Ruling de la Task 2
- Final: fixed sin test del THEN «sin --motivo» — cancelar sin --motivo pide un motivo de la lista, falla bajo mutación, suite 7/7
- Final: fixed perdido el test de `sin reserva` — cancelar sin reserva lo dice, falla bajo mutación, suite 7/7
- Final: fixed dos E2E sin flujo core — retirados de `e2e/cancel.e2e.mjs`, E2E 5/5
- Final: minor (deferred): `canceladas` vacío imprime una línea en blanco, sin «sin canceladas»
- Final: minor (deferred): `--motivo` ausente da «motivo no válido», sin decir que falta
- Final: minor (deferred): el test de motivo no válido usa Sur mar y no la reserva del GIVEN (Norte lun)
- Final: minor (deferred): literales `'--motivo'`, `'cancelled'` repetidos
- Final: minor (deferred): `cancelar` sin `--motivo` rompe a quien lo usaba sin él y sale con código 0 y HTTP 200; falta la entrada `Changed` incompatible en CHANGELOG
- Final: minor (deferred): la razón guardada es la etiqueta en castellano; decidir etiqueta o código en la 0014
- Final: minor (deferred): el delta marca ADDED lo que es MODIFIED de `cancelar`
