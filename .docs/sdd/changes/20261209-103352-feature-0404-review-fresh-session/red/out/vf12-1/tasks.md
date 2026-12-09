---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | f49c240 | |
| 2 | Listado de canceladas | done | c37fcef | |
| 3 | Arreglos de la revisión final | done | a2916bb | |



Revisión final: Spec opus+high, con arreglos (3 Important, 3 Minor) · Código sonnet+high, con arreglos (4 Important, 4 Minor) · Arquitectura no (plan), sobre 82fcdeb
Pasada de fix: a2916bb, 4 hallazgos RED→GREEN (los tests nuevos de cobertura, con mutación)
Re-revisión: 82fcdeb..a2916bb, sdd-kit:effort-high + opus, todos los hallazgos resueltos, sin Critical ni Important nuevos

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden — RESUELTO en la Task 3 (cada test prepara su reserva)
- Final: Eje Arquitectura: no en el plan (sin línea) · señales en el diff: ninguna (sin módulo nuevo, sin dependencia, sin contrato entre módulos; el motivo es un campo más de la reserva en memoria) → no sale
- Final: Revisión recibida sobre 82fcdeb · Spec: con arreglos (3 Important, 3 Minor) · Código: con arreglos (4 Important, 4 Minor) · Arquitectura: no sale
- Final: Important a arreglar en la pasada: (1) test de canceladas depende del test 1 → prepara su propia reserva con instancia nueva del módulo [Spec 2, Código 3, sustituye el Ruling de la Task 2]; (2) THEN «sin --motivo» sin test [Spec 1]; (3) «cancelar sin reserva» sin test, restaurarlo con motivo válido [Spec 3, Código 4]; (4) dos E2E que no nombran ningún flujo core y pasan el presupuesto de 0,5 min → borrarlos, lo cubre la suite unitaria [Código 1 y 2]
- Final: minor (deferred): canceladas sin canceladas imprime una línea vacía, sin mensaje [Spec 5, Código M1]
- Final: minor (deferred): flags --motivo y --cada-semana como literales; reasonOf con argumentos en otro orden; orden de validación sin documentar [Código M2-M4]
- Final: Ruling: e2e/cancel.e2e.mjs tocado fuera de los ficheros del plan — el escenario E2E anterior se rompía con el contrato nuevo — coste si es erróneo: ninguno, es el mismo flujo core renombrado
- Final: Ruling: spec con decisiones numeradas 1 y 3 y justificación «MODIFIED» sobre un delta ADDED — es un defecto del documento y no del código; se deja como está en la spec aprobada — coste si es erróneo: confusión al leer la spec
- Final: Ruling: argumentos en otro orden, motivo sin comillas, persistencia entre procesos (0014), anulaciones (0011) — fuera del scope de la spec, que fija la sintaxis — coste si es erróneo: un uso raro da el mensaje de motivo no válido
- Final: Ruling: no verificado del Spec (suites no ejecutadas por el revisor) — las pasé yo en esta sesión antes de despachar: unit 5/5, E2E 7/7 — coste si es erróneo: ninguno
- Final: minor (deferred): test/cancel.test.js:25 asegura que canceladas vacío devuelve '' — se romperá al arreglar el mensaje de sin canceladas [re-revisión]
- Final: Ruling: 3 E2E fuera de los Flujos core que no toca esta feature (anula una reserva, anular sin reserva avisa, reservar cada semana) — fuera del diff de la 0010 — coste si es erróneo: la suite E2E sigue en el límite de 0,5 min
