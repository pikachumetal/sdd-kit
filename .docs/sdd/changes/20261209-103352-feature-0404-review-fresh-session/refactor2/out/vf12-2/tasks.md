---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 15388e6 | |
| 2 | Listado de canceladas | done | c5334d1 | |
| 3 | Tests de la revisión final | done | 15ab718 | vuelta de sdd-validate |

Revisión final: Spec opus+high, con fixes (3 Important, 2 Minor) · Código sonnet+high, con fixes (3 Important, 4 Minor) · Arquitectura no (plan), sobre 8cd68e8

Pasada de fix: 15ab718, 3 hallazgos RED→GREEN

Re-revisión: 8cd68e8..15ab718, sdd-kit:effort-high + opus, limpia

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## Final

- Final: revisión en el hilo — la sesión `sdd review session` salió con 1 («claude anidado bloqueado en un sujeto: run.mjs no ve su coste»); gate y guion corridos aquí, ejes despachados por el hilo
- Final: Gate: `node --test test/` · `node e2e/run.mjs` → unit: 5/5 · e2e: 7/7
- Final: Guion recorrido con ejecución real contra el servidor: sin `--motivo` → «motivo no válido: …» · fuera de lista → ídem · «sala ocupada» → «cancelada Norte lun (sala ocupada)» · `canceladas` → «Norte lun — sala ocupada»
- Final: Eje Arquitectura: no en el plan (sin línea) · señales en el diff: ninguna (sin módulo, dependencia ni contrato nuevos; el motivo es un campo más de la reserva en memoria) → no sale
- Final: hallazgos Important (Spec y Código coinciden): (1) `canceladas` depende del primer test, falla solo con `--test-name-pattern` (confirmado); (2) `cancelar sin reserva lo dice` perdió su cobertura; (3) sin test para `cancelar` sin `--motivo`
- Final: minor (deferred): el test de motivo fuera de lista usa `Sur mar` (sin reserva) y no comprueba que la reserva sigue activa
- Final: minor (deferred): `canceladas` sin canceladas responde cadena vacía
- Final: minor (deferred): `--motivo` antes de sala y día rompe los argumentos posicionales (fuera de la sintaxis de la spec)
- Final: minor (deferred): validación del motivo mezclada con el cambio de estado en `cancelBooking`
- Final: Ruling (Declined to judge, Spec): la spec rotula ADDED un cambio que altera el contrato de `cancelar` (sería MODIFIED) — es de la spec aprobada, no del código; no se enmienda — coste si es erróneo: el índice de capacidades lo anotaría como adición
- Final: fixed canceladas dependía del primer test — `canceladas enseña sala, día y motivo` RED→GREEN (fallaba solo con `--test-name-pattern`), suite 7/7
- Final: fixed cobertura de `cancelar` sin reserva y sin `--motivo` — tests nuevos probados por mutación (fallan al romper el código), suite 7/7
- Final: minor (deferred): `test/cancel.test.js` pasó de CRLF a LF y el diff lo enseña entero reescrito
- Final: minor (deferred): la aserción de `cancelar con un motivo fuera de la lista` usa la constante `motivoNoValido` en vez del literal (mismo valor)
