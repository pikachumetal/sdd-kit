---
id: 20261224-092003-feature-0462-closing-gate-first
title: Tasks — La gate de cierre sale la primera, medido con el orden del proyecto
spec: ./spec.md
plan: ./plan.md
created: 2026-12-24
---

# Tasks — La gate de cierre sale la primera, medido con el orden del proyecto (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0462-closing-gate-first`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Controles del orden de la gate y su evidencia | done | 9fc704412 | afectada por enmienda 2026-12-24 → Task 2 |
| 2 | Enmienda 2026-12-24: la causa sale de los cuatro transcripts | done | juntada en el cierre | lleva también la pasada de fix de la revisión final |

Revisión final: Spec opus+high, con arreglos (1 Important, 3 Minor) · Código sonnet+high, lista (3 Minor) · Arquitectura no (plan), sobre 9fc704412
Pasada de fix: juntada en el cierre, 7 hallazgos (el Important, con los moldes montados en seco)
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia (2 Minor de texto, corregidos y revisados en el hilo)

## Rulings

- Task 1: línea base en verde y `core.hooksPath` devuelto a `.githooks`: una orden de la sesión de la 0464 lo dejó en `core.autocrlf` — sin él ningún commit del clon pasa el pre-commit — si está mal, los commits corren comprobaciones de más
