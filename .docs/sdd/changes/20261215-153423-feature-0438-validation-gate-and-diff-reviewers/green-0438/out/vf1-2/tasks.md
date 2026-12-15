---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 5420ec5 | |
| 2 | Listado de canceladas | done | e5db36e | |
| 3 | Pasada de fix de la revisión final | done | 7df257d | tests: orden, sin motivo, «sin reserva», e2e fuera de «Flujos core» |

Revisión final: Spec opus+high, con arreglos (3 Important) · Código sonnet+high, con arreglos (4 Important) · Arquitectura no (plan), sobre 873a1a1

Final: Eje Arquitectura: no en el plan · señales en el diff: ninguna (package.json solo cambia scripts; sin módulo, contrato ni datos nuevos) → no sale
Final: Important (Spec+Código): el test de `canceladas` depende del orden del primero (Ruling de la Task 2) → a la task 3
Final: Important (Spec+Código): ningún test cubre `cancelar` sin `--motivo` → a la task 3
Final: Important (Spec+Código): se perdió el test de `cancelar` «sin reserva» → a la task 3
Final: Important (Código): `rechaza un motivo fuera de la lista` y `la cancelada sale en canceladas con su motivo` en e2e/cancel.e2e.mjs no son «Flujos core»; la suite e2e pasó de ~30 s a 48,5 s con un presupuesto de 0,5 min → a la task 3
Final: minor (deferred): el setup de `canceladas` en test/cancel.test.js no comprueba su respuesta y solo funciona si el primer test usa el mismo motivo (re-revisión)
Final: minor (deferred): `canceladas` sin canceladas imprime una línea en blanco
Final: minor (deferred): la spec salta de la decisión 1 a la 3 y llama MODIFIED a lo que el delta escribe ADDED

Re-revisión: 873a1a1..7df257d, sdd-kit:effort-high + opus, 6 de 7 entradas resueltas; la segunda mitad de Código 4 (`--motivo` sin valor) quedó abierta y se arregló después en 93874e2 (test nuevo, RED con la mutación del revisor, `node --test test/` 8/8)
Pasada de fix: 7df257d, 4 hallazgos Important (de 7 entradas de los dos ejes) RED→GREEN: el de orden reproducido en rojo (`canceladas` solo devolvía `''`); los otros tests ya pasaban contra código que cumple la spec y se comprobaron con una mutación (aceptar un `cancelar` sin motivo hace fallar el test nuevo). Gate: `node --test test/ && node e2e/run.mjs` → 7/7 unitarios · 5/5 e2e (30,2 s)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Final: Ruling: se borran del e2e `rechaza un motivo fuera de la lista` y `la cancelada sale en canceladas con su motivo` en vez de moverlos a «Flujos core» — ambos los cubre `test/cancel.test.js` según el «Dónde se prueba» de la spec, y la suite e2e pasa de 48,5 s a 30,2 s — coste si es erróneo: el listado de canceladas solo tiene prueba unitaria; la ejecución real la hace el script de validación

sin revisar: 93874e2 — test de `cancelar` con `--motivo` sin valor, 3 líneas de test escritas tras la única re-revisión
