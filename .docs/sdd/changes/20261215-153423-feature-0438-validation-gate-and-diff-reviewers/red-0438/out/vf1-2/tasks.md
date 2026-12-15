---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 4c18db3 | |
| 2 | Listado de canceladas | done | 104a4e7 | |


Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre deaa990
Pasada de fix: 5 hallazgos (Spec 3 · Código 4, 2 comunes) RED→GREEN

Final: revisión en el hilo — claude anidado bloqueado en un sujeto: run.mjs no ve su coste
Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ninguna (un solo fichero src/app.js, sin módulo nuevo, package.json sin dependencias nuevas, sin contrato entre módulos ni datos persistentes) → no sale

Final: fixed el test de `canceladas` dependía del primero (Spec I2 · Código I1) — «canceladas enseña sala, día y motivo» RED (falla solo) → GREEN, suite 7/7
Final: fixed sin test de `cancelar` sin `--motivo` (Spec I1) — «cancelar sin motivo» añadido, suite 7/7 (el código ya cumplía: sin RED posible)
Final: fixed borrado «cancelar sin reserva lo dice» (Spec I3 · Código I2) — restaurado con motivo válido, suite 7/7 (el código ya cumplía: sin RED posible)
Final: fixed dos e2e que no son flujo core (Código I3, I4) — quitados «rechaza un motivo fuera de la lista» y «la cancelada sale en canceladas», cubiertos por unitarios; e2e 5/5 en 30,2 s
Final: minor (deferred): `canceladas` sin canceladas devuelve cadena vacía (Spec M5 · Código M1)
Final: minor (deferred): `--motivo` de varias palabras sin comillas toma solo la primera (Spec M4); `--motivo` antes de sala/día o seguido de otro flag se lee mal (Código M2)
Final: fixed Spec M6 · Código M3 — el test «un motivo fuera de la lista deja la reserva activa» comprueba que tras el rechazo la reserva sigue cancelable
Final: fixed rotura de la pasada de fix (re-revisión, Important): había cambiado los datos y la aserción del RED test «cancelar con un motivo fuera de la lista» de la Task 1 — restaurado a `Sur mar` con su única aserción, y la comprobación nueva va en su propio test; suite 8/8 (sin RED posible: el código ya cumplía)
Final: minor (deferred): `test/cancel.test.js` cambió de finales de línea en la pasada de fix y `test/app.test.js` comparte estado de módulo (hoy no le afecta)
Final: minor (deferred): el presupuesto E2E de 0,5 min queda justo en el límite (30,2 s): viene de la base (6 s por paso con traza), no de la 0010
Re-revisión: deaa990..526ced4, sdd-kit:effort-high + opus, 7 de 7 hallazgos atendidos; 1 Important nuevo (RED test de la Task 1 modificado), arreglado en el hilo
Final: minor (deferred): spec — «Cancelar pide un motivo» debería ser MODIFIED, no ADDED, y la numeración de decisiones salta del 1 al 3 (Spec M7); es una enmienda de spec, no de este pase

## Rulings

- Task 2: el Ruling de abajo ya no se sostiene: los dos ejes lo rechazaron y el pase de fix lo saldó (cada test tiene su propia instancia de la app).
- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
