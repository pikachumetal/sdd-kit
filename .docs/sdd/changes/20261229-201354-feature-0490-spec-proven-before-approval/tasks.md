---
id: 20261229-201354-feature-0490-spec-proven-before-approval
title: Tasks — Una spec no llega a la aprobación con algo nuevo sin ejecutar
spec: ./spec.md
plan: ./plan.md
created: 2026-12-29
---

# Tasks — Una spec no llega a la aprobación con algo nuevo sin ejecutar (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0490-spec-proven-before-approval`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd spec proven` | done | `f6f7ee902` | |
| 2 | El texto que lo pide | done | `d5cda3d01` | La ayuda del objetivo cambió en el REFACTOR de la 3 |
| 3 | Los sujetos | done | `258708202` | Enmienda del 2026-12-29 y cuatro rondas de REFACTOR |
| 4 | Enmienda 2026-12-29 y 30: la pasada de la revisión final | done | `771a90c0a` | Tres textos para `pv2`; el tercero pasa 4 de 4 |
| 5 | Lo que dejó abierto la re-revisión | done | este commit | Cuenta todo `sin medir`; tests de cobertura, al fichero rápido |

## Verificación por task

- [x] Task 1 — los comandos de su campo «Verificación» del plan
- [x] Task 2 — los comandos de su campo «Verificación» del plan
- [x] Task 3 — los comandos de su campo «Verificación» del plan y las tandas de sujetos
- [x] Task 4 — `test/spec` 200/200, `kit:test-headless` 1016/1016, `pv2` 4 de 4, `pv1` y `co8` 1 de 1
- [x] Task 5 — `test/spec` 220/220, smoke de las nueve specs igual

## Revisión final

- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre `258708202`
- Pasada de fix: `771a90c0a`, 22 hallazgos RED→GREEN
- Re-revisión: `258708202..771a90c0a`, sdd-kit:effort-high + opus, quedaba abierto un Important (Spec 5 y Arquitectura 1) y siete Minor

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
