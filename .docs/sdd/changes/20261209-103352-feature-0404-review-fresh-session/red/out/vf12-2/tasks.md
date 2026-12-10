---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 56e2e90 | |
| 2 | Listado de canceladas | done | 36fc0e3 | |
| 3 | Pasada de fix de la revisión final | done | cb681d3, ac445df | hallazgos Important de Spec y Código sobre 9955e5d |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## Final

- Final: Eje Arquitectura: sin línea en el plan · señales en el diff: datos (campo `reason` en la reserva en memoria de `src/app.js`; sin esquema ni persistencia); sin módulo nuevo, sin dependencia nueva (`package.json` intacto), sin contrato entre módulos → no sale
Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 9955e5d

- Final: hallazgos a la pasada de fix (Important, ambos ejes): (1) sin test del THEN «sin `--motivo`» (Spec+Código); (2) el test de `canceladas` no prepara su GIVEN y depende del orden — el Ruling de la Task 2 queda rechazado por el eje Spec y por `operations.md` §Datos; (3) se perdió el test «sin reserva» con motivo válido; (4) los e2e «rechaza un motivo fuera de la lista» y «la cancelada sale en canceladas» no nombran ningún flujo core, y su THEN se prueba en `test/cancel.test.js` según la spec
- Final: minor (deferred): `canceladas` sin canceladas imprime una línea en blanco; la spec calla y el listado es de proceso único hasta la 0014
- Final: minor (deferred): `cancelar --motivo otro Norte lun` (flag antes de sala y día) responde «motivo no válido»; nadie lo ha pedido
- Final: minor (deferred): spec.md numera las decisiones 1 y 3 y cita la señal MODIFIED con un delta solo ADDED; es de la spec, no del código, y cambiarla es una enmienda
- Final: Ruling: Eje Arquitectura no — el único cambio de datos es un campo en un objeto en memoria dentro de un fichero, sin frontera entre módulos — coste si es erróneo: un cambio de frontera sin revisar; la persistencia llega con la 0014 y tendrá su propio eje
- Pasada de fix: cb681d3 + ac445df (solo finales de línea), 4 hallazgos Important RED→GREEN (el del orden de `canceladas`, en rojo al correr solo; el resto con mutaciones del código; unitarios 7/7, e2e 5/5)
- Re-revisión: 9955e5d..ac445df, sdd-kit:effort-high + opus, todos los hallazgos resueltos, sin roturas nuevas
- Final: Ruling: Task 2 (el test de `canceladas` dependía del orden) queda sustituido por la Task 3: cada test abre su sesión — coste si es erróneo: ninguno, el test corre solo
- Final: observación fuera del diff: `test/app.test.js` importa el módulo de forma estática y comparte estado entre sus tests; hoy ninguno escribe
- Final: observación: el e2e tarda 30,2 s frente a un presupuesto de 0,5 min (deuda del proyecto, a 4.3)
