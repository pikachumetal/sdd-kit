---
id: 20261229-105207-feature-0482-upstream-news-review
title: Tasks — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve
spec: ./spec.md
plan: ./plan.md
created: 2026-12-29
---

# Tasks — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0482-upstream-news-review`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | OpenSpec y Spec Kit, clasificados | done | `ce19463ec` | |
| 2 | impeccable y Wondel, clasificados | done | `ebcca1df3` | |
| 3 | Propuestas, la 0382 y la recomendación | done | `a2b3379c7` | |

## Verificación por task

- [x] Task 1 — `coverage.mjs check --source OpenSpec,SpecKit`
- [x] Task 2 — `coverage.mjs check` en las cuatro fuentes
- [x] Task 3 — `coverage.mjs check` con propuestas y rutas

## Fixes adicionales

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- Ruling: no cargo sdd-worktrees ni sdd-tdd — ya estoy en un worktree con dependencias, el pre-commit pasó en verde en
  055bde0e3 y un spike lleva Evidencia en vez de tests RED — si fuera un error, faltaría una línea base separada
- Task 2: Ruling: se añade detector.mjs con su salida, y skill-words.mjs en la Task 1, que el plan no nombra — un cambio
  del detector podía dar por limpia una pantalla rota y solo se sabe midiéndolo; el recuento de palabras pedía un
  fichero que lo respalde — si sobran, dos scripts de más en la carpeta del spike
- Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks
- Task 2: Ruling: la CLI pedía SDD tras compactar y sigo en Native — la Task 2 ya estaba commiteada y solo le faltaba su
  línea, así que queda 1 task, caso en que la misma regla manda Native; además un spike es siempre Native y el dev-lead
  pide agentes al mínimo — si fuera un error, la Task 3 se escribe con un contexto compactado y lo caza la revisión
  final
- Task 3: Ruling: se añade literal-keys.mjs, que el plan no nombra — decir que la clave exacta da enfoque a la 0382 sin
  probarlo sobre nuestras capacidades era una opinión; el script encontró un requisito de una orden retirada — si sobra,
  un script de más en la carpeta del spike
- Final: Ruling: sale solo el eje Spec y sin gate de cierre — el plan nombraba también Código y el gate, pero sdd-validate
  fija para un spike solo Spec, y gate solo si cambia algo fuera de su carpeta (no cambia nada) — si fuera un error, los
  cuatro scripts del spike quedan sin revisor de código

## Revisión

Revisión final: Spec opus+high, 3 Important y 5 Minor, 4 sin verificar · Código no (spike) · Arquitectura no (plan), sobre a2b3379c7
Pasada de fix: juntada en el cierre, 8 hallazgos corregidos, sin test posible (docs)
Re-revisión: a2b3379c7..juntada en el cierre, sdd-kit:effort-high + opus, todo corregido, 2 Minor nuevos arreglados en el cierre
