---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 2ac0c29 | |
| 2 | Listado de canceladas | done | 80813b0 | |
| 3 | Arreglos de la revisión final | done | 91eaf03, 63c9d49 | |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## Final

- Final: revisión en el hilo — `sdd review session` salió con 1: «claude anidado bloqueado en un sujeto: run.mjs no ve su coste»
- Final: Gate: `node --test test/` · `node e2e/run.mjs` → unit: corrió 5/5 · e2e: corrió 7/7 (48,3 s)
- Final: script recorrido por HTTP (sesión propia): sin `--motivo` y motivo fuera de lista → «motivo no válido: cambio de planes, sala ocupada, otro»; válido → «cancelada Norte lun (sala ocupada)»; `canceladas` → «Norte lun — sala ocupada»
- Final: Eje Arquitectura: no en el plan (sin línea) · señales en el diff: ninguna → no sale
- Revisión final: Spec opus+high, con arreglos (2 Important, 3 Minor) · Código sonnet+high, con arreglos (4 Important, 4 Minor) · Arquitectura no (plan), sobre 67f7193
- Final: Important (a arreglar en una task nueva): (1) test `canceladas` depende del primero (operations.md «Datos») · (2) sin test del AND «sin --motivo» · (3) sin test de `sin reserva` al cancelar con motivo válido (el diff borró el original) · (4) dos E2E fuera de «Flujos core» que llevan la suite sobre el presupuesto de 0,5 min
- Final: minor (deferred): `canceladas` vacío imprime una línea en blanco
- Final: minor (deferred): `cancelar --motivo otro Norte lun` mezcla flag y posicionales
- Final: minor (deferred): el test de motivo fuera de lista usa `Sur mar`, no el GIVEN de Norte lun
- Final: minor (deferred): el Ruling de la Task 2 no tiene entrada en `debt.md`
- Pasada de fix: 91eaf03, 4 hallazgos RED→GREEN (RED del 1 con `--test-name-pattern`; 2 y 3 por mutación del código; 4 con la suite e2e 5/5 en 30,2 s)
- Re-revisión: 67f7193..91eaf03, sdd-kit:effort-high + sonnet, con arreglos (1 Important, 2 Minor)
- Final: fixed el test aceptado que el arreglo había renombrado y cambiado de dato — mutación (validar tras buscar la reserva) lo pone en rojo, suite 8/8 — 63c9d49
- Final: fixed el fin de línea de test/cancel.test.js (CRLF como el resto) — 63c9d49
- Final: Ruling: los e2e `anula una reserva`, `anular sin reserva avisa` y `reservar cada semana` no son «Flujos core» pero no son de la 0010 (patch 0007, 0011) — no se tocan — coste si es erróneo: el e2e queda en 30 s, justo en el presupuesto
- sin revisar: 63c9d49 — restaura el test «cancelar con un motivo fuera de la lista» y añade «un motivo fuera de la lista no cancela la reserva»; el eje no vuelve a abrirse
