---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 6d7f062 | |
| 2 | Listado de canceladas | done | a494a0a | |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

Final: Eje Arquitectura: sin línea en el plan (se decide al despachar) · señales en el diff: ninguna (sin módulo nuevo, `package.json` sin tocar, sin contrato entre módulos, datos en memoria como antes) → no sale

Revisión final: Spec opus+high, con fixes · Código sonnet+high, con fixes · Arquitectura no (plan), sobre 11cef16
Pasada de fix: 56890cc, 4 hallazgos RED→GREEN
- Final: fixed test de `canceladas` dependía del orden (Spec 2, Código 1) — «canceladas enseña sala, día y motivo» solo: RED→GREEN, suite 7/7
- Final: fixed falta el test de «sin --motivo» (Spec 1) — «cancelar sin --motivo lo rechaza»: mutación que admite sin motivo → RED, GREEN, suite 7/7
- Final: fixed se perdió el test de «sin reserva» en cancelar (Spec 3, Código 4) — «cancelar sin reserva lo dice»: mutación sin la guarda → RED, GREEN, suite 7/7
- Final: fixed dos escenarios e2e fuera de «Flujos core» (Código 2 y 3) — suite 7/7, e2e 5/5 en 30 s
- Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía; la spec no dice qué enseñar (Spec 4, Código Minor 1)
- Final: minor (deferred): `reasonOf` toma como motivo lo que siga a `--motivo`, también otra opción (Código Minor 2)
- Final: Ruling: el delta clasifica como ADDED lo que es MODIFIED y la numeración de decisiones salta del 1 al 3 (Spec 5) — es del texto de la spec aprobada, no del código; cambiarla es una enmienda — coste si es erróneo: ninguno en ejecución
- Final: Ruling: la Task 1 dejó rota la batería e2e hasta la Task 2 (Spec 6) — ya reparada en el cierre y el gate completo está en verde — coste si es erróneo: un bisect por esos commits cae en rojo
- Final: Ruling: la validación del motivo va antes de buscar la reserva (`cancelar Sur mar` sin motivo dice «motivo no válido») — la spec pide ese literal para «sin --motivo» — coste si es erróneo: un mensaje distinto en un caso doble de error
- Final: Ruling: el Ruling de la Task 2 queda resuelto por la pasada de fix: cada test abre su sesión
- Final: Ruling: el commit 11cef16 quitó de tasks.md la línea de revisión final; la de arriba es la que vale
Re-revisión: 11cef16..6be93e5, sdd-kit:effort-high + opus, limpia (4 hallazgos resueltos, sin Critical ni Important nuevos)
- Final: minor (deferred): `test/cancel.test.js` cambió de fin de línea (CRLF→LF) en la pasada de fix y el diff reescribe el fichero entero (Re-revisión)
- Final: minor (deferred): `operations.md` dice «~50 s» para el e2e y con 5 escenarios son ~30 s (Re-revisión, fuera del diff)
