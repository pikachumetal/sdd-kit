---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | a36eb46 | los E2E de la 0010 entran aquí; el de `canceladas` pasa con la Task 2 |
| 2 | Listado de canceladas | done | bf988a7 | |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre d9285d3
Pasada de fix: 1e7d160, 3 hallazgos (tests de cobertura, rojo al quitar la guarda)
Re-revisión: d9285d3..1e7d160, sdd-kit:effort-high + opus, todo resuelto

## Rulings

- Final: Ruling: Eje Arquitectura no — el campo del motivo vive en memoria, sin esquema ni persistencia (llega en la 0014) — si me equivoco, el modelo del dato no lo ha mirado nadie antes de persistirlo
- Final: Ruling: la cancelación «antes de 24 h» de PRODUCT.md no se aplica — es anterior a la rama y no está en el Scope — si me equivoco, se puede cancelar fuera de plazo
- Final: Ruling: motivo sin comillas, con otras mayúsculas, con --motivo=x o delante de sala y día se rechaza — la spec fija sintaxis y lista literal y el error la enseña — si me equivoco, alguien tiene que reescribir el comando
- Final: Ruling: motivo inválido y sin reserva responde el motivo — la spec no fija prioridad y ambos errores son ciertos — coste nulo, solo cambia qué aviso sale primero
- Final: Ruling: canceladas no persiste entre procesos ni enseña la franja — lo fija la spec (0014 y formato literal) — desde la terminal sale vacío hasta la 0014
- Final: Ruling: sin evidencia propia de la Task 1 (ledger ni orden test/código) — sus tests salen en verde en la gate — si me equivoco, algún test se ajustó al código
