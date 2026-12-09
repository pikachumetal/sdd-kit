---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 883efb3 | |
| 2 | Listado de canceladas | done | 32f49fa | |

Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ninguna (solo src/app.js, test/cancel.test.js, e2e/cancel.e2e.mjs; sin módulo, dependencia, contrato ni datos nuevos) → no sale
Revisión final: Spec opus+high, con fixes (2 Important, 2 Minor) · Código sonnet+high, con fixes (3 Important, 3 Minor) · Arquitectura no (sin señales en el diff), sobre dd9c817
Pasada de fix: 30363f1, 5 hallazgos RED→GREEN (test sin --motivo, test sin reserva recuperado, cada test con su app, 2 e2e fuera; RED del test de canceladas con --test-name-pattern)
Re-revisión: dd9c817..30363f1, sdd-kit:effort-high + opus, limpia (1 Minor, abajo)

Final: minor (deferred): canceladas sin canceladas devuelve una línea vacía; la spec calla (src/app.js:36)
Final: minor (deferred): el test de motivo no válido usa Sur mar y no el GIVEN de Norte lun, y no comprueba que la reserva sigue activa (test/cancel.test.js)
Final: minor (deferred): cancelar --motivo otro Norte lun toma --motivo como sala y responde «sin reserva --motivo otro» (reasonOf sobre posicionales)
Final: minor (deferred): 30363f1 dejó en LF e2e/cancel.e2e.mjs y test/cancel.test.js; el resto de ficheros fuente del repo está en CRLF

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden — resuelto en 30363f1: cada test arranca su propia app
- Final: Ruling: la spec marca ADDED el requisito «Cancelar pide un motivo» y declara bookings como capacidad nueva, aunque cancelar ya existía y ahora rechaza la llamada sin motivo (cambio incompatible) — el código sigue la spec y el delta se funde tal cual (no hay capacidad previa que modificar); cambiarlo es cambiar la spec — coste si es erróneo: la capacidad nace con un ADDED que en realidad modifica, y el CHANGELOG puede no avisar del cambio incompatible
- Final: Ruling: las decisiones de la spec saltan del 1 al 3 (falta la 2) — es de proceso, ninguna regla del diff depende de ella; el dev-lead puede confirmar si se perdió una — coste si es erróneo: una decisión del dev-lead sin regla en el código
- Final: Ruling: Eje Arquitectura no, aunque el plan no lo declara — el diff no tiene módulo, dependencia, contrato ni datos nuevos — coste si es erróneo: un límite entre módulos sin revisar
- Final: Ruling: sin ledger (.temp/sdd/plan/progress.md no existe) y sin vigilancia de silencio en los despachos — los ejes salieron en primer plano de la sesión de revisión — coste si es erróneo: un eje colgado no se habría detectado
