---
id: 20261223-133843-feature-0461-family-price-fallback
title: Tasks — Un modelo sin fila en pricing toma el precio de su familia
spec: ./spec.md
created: 2026-12-23
---

# Tasks (registro vivo)

- **Spec**: `./spec.md` (lite: sin plan)
- **Rama**: `feature/0461-family-price-fallback`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El precio de un modelo sin fila sale de su familia, con aviso | done | 6cb08b6b3 | |

## Revisión

Revisión final: Spec opus+high, limpia (0 críticos, 0 importantes, 2 menores), 3 sin verificar · Código sonnet+high, limpia (0 críticos, 0 importantes, 2 menores) · Arquitectura no (lite), sobre 6cb08b6b3

Pasada de fix: juntada en el cierre, 3 hallazgos (menores, sin RED: sin cambio de comportamiento)

Re-revisión: 6cb08b6b3..juntada en el cierre, sdd-kit:effort-high + opus, limpia

## Rulings

- Eje Arquitectura de la revisión final: no sale — solo cambian tres ficheros del mismo módulo, sin módulo, dependencia, contrato ni datos nuevos — si está mal, falta una mirada de arquitectura.
- El precio prestado no se marca en la tabla por modelo, en `timing.json` ni en el log — lo fijan las decisiones 5, 6 y 9 de la spec — si está mal, una cifra aproximada se lee como exacta fuera de la línea de coste.
- El aviso nombra también un modelo con 0 tokens — la cifra es correcta y no se ha visto un caso real — si está mal, un aviso de más.
- La suite con Node 22.18.0 queda para la CI de la rama — la corre `cli:test-min` antes del merge — si está mal, la CI sale en rojo.
