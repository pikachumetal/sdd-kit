---
id: 20261222-092110-feature-0426-antigravity-plugin
title: Tasks — Spike: el kit como plugin de Antigravity (agy)
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — Spike: el kit como plugin de Antigravity (`agy`) (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0426-antigravity-plugin`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Qué carga `agy` y si la CLI funciona | done | 33d473c0b | |
| 2 | Entrada por la puerta y hook `SessionStart` | done | b5e529dec | |
| 3 | Subagentes, avisos, otros kits y `research.md` | done | 50806c889 | despacho no medido |

## Verificación por task

- [x] Task 1 — `score.mjs cli`
- [x] Task 2 — `score.mjs entry`
- [x] Task 3 — `score.mjs agents-denied` (7 sesiones) y `agy plugin list` sin `sdd-kit`

## Fixes adicionales

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- Setup: Ruling: no cargo sdd-worktrees ni sdd-tdd — ya estoy en un worktree con dependencias, el pre-commit pasó en verde en c63d637b0 y un spike lleva Evidencia en vez de tests RED — si fuera un error, faltaría una línea base separada
- Task 1: Ruling: el tope de cada sesión sube de 90 a 180 s — la sonda agotó 90 s porque el sandbox de agy tarda 12-14 s en fallar cada orden — cuesta esperas más largas
- Task 1: Ruling: las sesiones corren sin variables CLAUDE_*, ORCA_*, ANTHROPIC_*, SDD_* ni MCP_* — agy las heredaba de esta terminal, con tokens entre ellas — sin esto la medida no sería la de un usuario
- Task 1: Ruling: load.mjs, que el plan no nombra, hace el Step 2, y las salidas son out/load-*.txt en vez de .json — repite validate, install y list con una sola orden — sin coste
- Task 2: Ruling: las 9 sesiones de entrada van a la vez en vez de en tandas de 3 — son procesos ligeros que esperan a la red — si hubiera límite de cuota saldría como error y se repetirían
- Task 1: Ruling: run.mjs limpia rutas de usuario de cualquier unidad y las salidas ya guardadas se limpiaron igual — lo exige subject-output-privacy.test.ts y el repo es público — sin coste
- Task 1: Ruling: las salidas guardan el flujo sin los trozos de texto en streaming — cortan rutas de usuario y result trae el texto entero — se pierde el ritmo del streaming, que nada mide
- Task 2: Ruling: empate de O4 (3 de 3 las dos, 29 skills y 3 agentes en ambas, dos ficheros propios cada una) — elijo la nativa porque validate avisa de que la portable solo carga con dos flags de agy encendidos — cambiar a la portable es cambiar dos ficheros
- Task 2: Ruling: añado 3 sesiones con el hook real del kit en forma de shell — es la hipótesis de la fila y en local sale vacío con la entrada de agy — 3 sesiones de cuota
- Task 3: Ruling: regla de permiso solo de sesión para invoke_subagent — agy -p la deniega por defecto y sin ella O5 queda sin medir; no usa --dangerously-skip-permissions — las 3 sesiones denegadas quedan en out/agents-denied-*
- Task 3: Ruling: la regla custom(tool:invoke_subagent) no casa; probé custom(*) por analogía con mcp(*), sin que la documentación lo nombre, en la última sesión del tope, y tampoco casa — el umbral de O5 son 3 agentes y una sesión los despacha — sin más sesiones si falla: no medido
- Task 2: Ruling: entry-hook corre con variants/kit-adapted (el hook real del kit tras un puente que le pasa la carpeta y traduce la salida) en vez de la variante native — mide el contexto que de verdad daría el kit — sin coste
- Task 2: Ruling: el hook real se mide con 2 sesiones en forma de shell y 2 con el puente sin traducir, en vez de 3 — dejan sitio para los subagentes en el tope de 40 — n = 2 en esas dos filas
- Task 3: Ruling: O5 queda «no medido» en el despacho; las 7 sesiones están en out/agents-denied-* y la «Verificación» pasa a score.mjs agents-denied → 7 sesiones — ninguna regla permite invoke_subagent en agy -p y la spec prohíbe --dangerously-skip-permissions — la fila de subagentes empieza midiéndolo en interactivo
- Task 3: Ruling: compactación — sigo con Native — queda 1 task
- Final: Ruling: la revisión final lleva solo el eje Spec, no Spec y Código como dice el plan — sdd-validate lo fija así para un spike — el código de los scripts de medida queda sin revisor
- Final: Ruling: el gate de cierre no corre — ningún fichero fuera de la carpeta del spike cambia, y el pre-commit pasó la suite en 50806c889 (3105 passed) — sin coste

## Revisión final

- Revisión final: Spec opus+high, con arreglos (4 Important, 7 Minor), 4 sin verificar · Código no (spike) · Arquitectura no (plan), sobre 50806c889
- Pasada de fix: juntada en el cierre, 11 hallazgos
- Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia, 4 Minor nuevos arreglados (revisado en el hilo: `research.md` y `ROADMAP.md`)
