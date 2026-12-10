---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 7b44a14 | |
| 2 | Listado de canceladas | done | 7ae7661 | |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 3169bee
Pasada de fix: b9843a2, 6 hallazgos RED→GREEN
Re-revisión: 3169bee..b9843a2, sdd-kit:effort-high + opus, limpia

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden — **resuelto en la pasada de fix b9843a2**: cada test abre su propia instancia de la app
- Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ningún módulo nuevo, `package.json` sin cambios frente a `develop`, ningún contrato entre módulos; datos: un campo `reason` en la reserva en memoria (`src/app.js`) → no sale
- Final: Ruling: Eje Arquitectura no — el campo `reason` vive en el registro en memoria de un solo fichero, sin esquema ni almacén ni contrato; la persistencia es la 0014 — coste si es erróneo: la forma del dato se revisaría con la 0014 y no ahora
- Final: fixed Spec/Código: THEN «sin `--motivo`» sin verificación — `cancelar sin --motivo responde que el motivo no es válido`, mutación (motivo por defecto) la hace fallar, suite 8/8
- Final: fixed Spec/Código: `canceladas` acoplado al orden de los tests — `canceladas enseña sala, día y motivo` RED (fallaba con `--test-name-pattern canceladas`: `''`) → GREEN, suite 8/8
- Final: fixed Spec/Código: `cancelar sin reserva` sin test tras 7b44a14 — `cancelar sin reserva lo dice, con un motivo válido`, mutación del texto la hace fallar, suite 8/8
- Final: fixed Código: motivo rechazado sobre una reserva existente nunca probado — `un motivo fuera de la lista deja la reserva sin cancelar`, mutación (cancela antes de validar) la hace fallar, suite 8/8
- Final: fixed Código: dos E2E sin flujo core (`rechaza un motivo fuera de la lista`, `la cancelada sale en canceladas con su motivo`) — quitados, los cubre la capa unitaria; E2E 5/5, suite 8/8
- Final: Ruling: la re-revisión señala que `b9843a2` pasó `test/cancel.test.js` y `e2e/cancel.e2e.mjs` de CRLF a LF en el índice (el resto del repo es CRLF, sin `.gitattributes`) — queda: es ruido de diff sin efecto en el comportamiento, y arreglarlo sería un commit después de la re-revisión — coste si es erróneo: `git blame` ruidoso en esos dos ficheros
- Final: minor (deferred): `canceladas` sin canceladas devuelve `''` y la CLI imprime una línea en blanco (Spec y Código; la spec calla)
- Final: minor (deferred): `cancelar --motivo otro Norte lun` toma `--motivo` como sala y responde «motivo no válido» sin pista; `--motivo --otra` toma `--otra` como valor (Código)
- Final: minor (deferred): literales `'--motivo'` y `'cancelled'` sin nombrar; `cancelBooking` valida, busca, muta y formatea (Código, posibles)
- Final: minor (deferred): `e2e/cancel.e2e.mjs` no figura en «Ficheros» del plan para las Tasks 1 y 2 (Spec; el cambio era obligado)
- Final: observación fuera de alcance (re-revisión): `anula una reserva` y `anular sin reserva avisa` no nombran un flujo core (vienen de `ad06078`, deuda de la 0011); el gate del plan §3 dice `node --test` y `operations.md` define `node --test test/ && node e2e/run.mjs`
