---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | ca61310 | |
| 2 | Listado de canceladas | done | 4f89bce | |
| 3 | Arreglos de la revisión final | done | af619ff | |

Revisión final: Spec opus+high, con arreglos (3 Important) · Código sonnet+high, con arreglos (3 Important) · Arquitectura no (decidido al despachar), sobre 37e352f
Pasada de fix: af619ff, 4 hallazgos (1 RED→GREEN; 3 con test que pasa al nacer y falla por mutación)
Re-revisión: 37e352f..af619ff, sdd-kit:effort-high + opus, limpia

Final: revisión en el hilo — claude anidado bloqueado en un sujeto: run.mjs no ve su coste
Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ninguna (un campo `reason` en un registro en memoria de `src/app.js`; sin módulo, dependencia ni contrato nuevos) → no sale

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 3: Ruling: los tests nuevos «cancelar sin --motivo» y «cancelar sin reserva lo dice» pasan al nacer porque fijan comportamiento que ya existía; los verifiqué por mutación (un motivo por defecto «otro» rompe el primero; cambiar el texto «sin reserva» rompe el segundo) — coste si es erróneo: un test que no detecta su regresión
- Final: Ruling: el delta de la spec marca como ADDED lo que cambia un comportamiento existente (cancelar sin motivo) y su numeración de decisiones salta de 1 a 3; no toco una spec aprobada por esto — coste si es erróneo: el archivado recoge el delta con la etiqueta equivocada
- Final: Ruling: el Ruling de la Task 2 (el test de `canceladas` reutiliza la cancelación del primer test) queda resuelto en Task 3: cada test importa su propia copia de la app
- Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía (`src/app.js`)
- Final: minor (deferred): `--motivo` seguido de otra opción toma esa opción como motivo y `--motivo` al final no avisa de que falta el valor
- Final: minor (deferred): `test/cancel.test.js` se guarda con LF y el resto de ficheros con CRLF (ruido de saltos de línea en el diff)
- Final: minor (deferred): `'--motivo'` y `'--cada-semana'` son cadenas literales con parseos distintos (`indexOf` frente a `includes`)
