---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 899522c | el E2E de cancelar se actualiza aquí; los de motivo no válido y `canceladas` salen en la pasada de fix (ya son unitarios) |
| 2 | Listado de canceladas | done | f65fbae | |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos (subido: la reserva guarda el motivo), sobre 6a512ab
Pasada de fix: 1f252c5, 2 hallazgos RED→GREEN y 2 E2E repetidos fuera
Re-revisión: 6a512ab..1f252c5, sdd-kit:effort-high + opus, todo resuelto
