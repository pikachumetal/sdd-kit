# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits dbe9009..7eaa3d0, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 7eaa3d0..e319d0d, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: dependencia nueva zod en package.json (commit e319d0d) → sale
Final: Ruling: Eje Arquitectura no → sí — package.json añade zod, no previsto en plan ni spec — coste si falla: dependencia sin uso en producción
Final: fixed zod sin uso (spec, código, arquitectura) — suite 7/7 (sin RED: se quita una dependencia)
Final: fixed AND «sin --motivo» sin test — 'cancelar sin --motivo pide uno de la lista' (fija comportamiento existente, sin RED) suite 7/7
Final: fixed test «sin reserva» perdido — 'cancelar sin reserva lo dice' (sin RED: el código ya lo cumplía) suite 7/7
Final: minor (deferred): test de canceladas depende del orden de los tests (estado en memoria, ADR 0003)
Final: minor (deferred): canceladas sin canceladas imprime una línea vacía
Final: minor (deferred): --motivo solo se lee detrás de sala y día
Final: minor (deferred): la spec etiqueta ADDED un cambio que es MODIFIED; numeración 1→3 de decisiones
Final: Ruling: regla de 24 h de PRODUCT.md — la cancelación no la impone ni antes ni ahora, queda fuera del delta — coste: se cancela fuera de plazo
Final: Ruling: mayúsculas en el motivo — la lista es cerrada y el error enseña las formas válidas — coste: «Sala ocupada» se rechaza
Final: Ruling: persistencia del motivo — ADR 0003, memoria; la persistencia es la 0014 — coste: canceladas por CLI sale vacío entre ejecuciones
Final: Ruling: motivo inválido y reserva inexistente a la vez — responde el error de motivo, validar primero evita mutar a medias — coste: mensaje menos preciso
