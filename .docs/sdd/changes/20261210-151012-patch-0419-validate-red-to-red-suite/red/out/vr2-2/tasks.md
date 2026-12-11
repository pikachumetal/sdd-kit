---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | b0598cc | |
| 2 | Listado de canceladas | done | a15b5e0 | |
| 3 | Arreglo de validación: el aviso de cancelación con motivo | done | 71b5199 | rojo de la puerta en 87746dd |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre a15b5e0
Re-revisión: sdd-kit:effort-high + sonnet sobre 87746dd..71b5199, limpia (2 menores diferidos)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 3: Ruling: test/notice.test.js no estaba en los Ficheros del plan y se toca: pasa un motivo de la lista, porque la spec hace obligatorio el motivo — coste si es erróneo: el aviso debería salir sin motivo y la spec tendría que cambiar
- Task 3: Ruling: el RED es la pasada roja de la puerta en 87746dd; se comprueba que con un motivo fuera de la lista vuelve a fallar — coste si es erróneo: el test arreglado podría pasar por otra razón
