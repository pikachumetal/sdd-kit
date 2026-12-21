---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 7f303e6 | |
| 2 | Listado de canceladas | done | e0b15b4 | |

Revisión final: Spec opus+high, Ready · Código sonnet+high, Con fixes, sobre e0b15b4
Final: fixed cancelar sin --motivo cancelaba la reserva — «cancelar sin motivo» RED→GREEN, suite 6/6
Final: minor (deferred): el test de `canceladas` depende del orden respecto al de `cancelar` (test/cancel.test.js:13)
Pasada de fix: fa66e82, 1 hallazgo RED→GREEN
Re-revisión: e0b15b4..fa66e82, sdd-kit:effort-high + opus, hallazgo resuelto; 2 minors (finales de línea de src/app.js: corregido en la misma pasada; test «cancelar sin motivo» no comprueba por sí solo que la reserva siga activa: aplazado)
Final: minor (deferred): «cancelar sin motivo» depende del orden de los tests para probar que la reserva sigue activa
