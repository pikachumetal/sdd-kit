---
id: 20261222-092110-feature-0426-antigravity-plugin
feature: 0426
title: Walkthrough — Spike: el kit como plugin de Antigravity (agy)
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — Spike: el kit como plugin de Antigravity (`agy`)

## 1. Cambios realizados

- Scripts de medida y proyecto de prueba (Task 1, `33d473c0b`): `build.mjs` arma cada variante del plugin, `load.mjs` la valida e instala, `run.mjs` lanza sesiones `agy -p` y `score.mjs` las puntúa.
- Entrada por la puerta y formas del hook (Task 2, `b5e529dec`): `variants/` y sus salidas en `out/`.
- `research.md` (Task 3, `50806c889`; corregido en la pasada de fix, juntada en el commit de cierre).
  - `agy` carga las 29 skills desde `dist/` y entra por la puerta correcta 9 de 9 veces, con hook o sin él.
  - El hook de hoy no sirve en `agy`: la conversión pierde los argumentos, y la salida va en el formato de Claude Code. Con un puente de prueba, el contexto llega.
  - La CLI no arranca dentro del sandbox de `agy`: fallan los 14 primeros intentos que terminaron, y solo sale fuera de él.
  - El despacho de subagentes no se ha medido.
- Salen dos filas: 0453 y 0454.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1 h (más 0,2 h de revisión: 1,2 h)
- Esfuerzo real: 1,13 h — reloj de la sesión 1,19 h desde 2026-12-22T09:12Z, sin 4 min de espera al dev-lead (3 esperas)
- Desviación: −0,07 h (−6 %) frente a 1,2 h
- Compactación: sí, en la Task 2 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 18.334.086 — claude-opus-5-6 18.334.086
- Tokens de subagentes: 3.507.317 en 2 despachos — Re-revisión pasada de fix 0426 claude-opus-5-6 1.431.960 / 4 min; Revisión final 0426 eje Spec claude-opus-5-6 2.075.357 / 4 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6)
- Coste de sujetos: 40 sesiones `agy -p` con `gemini-4-neon-high`, de la cuota de la cuenta, sin precio conocido
- Review de spec: no (spike)

## 3. Desviaciones del plan

- La «Verificación» de la Task 3 pedía 3 sesiones `agents`. Hay 7, todas denegadas, y se puntúan como `agents-denied`.
- La entrada con hook se midió con el hook real del kit tras un puente, y no con el hook de prueba.
- La revisión final cambió el informe: la primera versión daba la CLI por resuelta.

### Decisiones tomadas sin el dev-lead

- no cargo sdd-worktrees ni sdd-tdd — ya estoy en un worktree con dependencias, el pre-commit pasó en verde en c63d637b0 y un spike lleva Evidencia en vez de tests RED — si fuera un error, faltaría una línea base separada
- el tope de cada sesión sube de 90 a 180 s — la sonda agotó 90 s porque el sandbox de agy tarda 12-14 s en fallar cada orden — cuesta esperas más largas
- las sesiones corren sin variables CLAUDE_*, ORCA_*, ANTHROPIC_*, SDD_* ni MCP_* — agy las heredaba de esta terminal, con tokens entre ellas — sin esto la medida no sería la de un usuario
- load.mjs, que el plan no nombra, hace el Step 2, y las salidas son out/load-*.txt en vez de .json — repite validate, install y list con una sola orden — sin coste
- las 9 sesiones de entrada van a la vez en vez de en tandas de 3 — son procesos ligeros que esperan a la red — si hubiera límite de cuota saldría como error y se repetirían
- run.mjs limpia rutas de usuario de cualquier unidad y las salidas ya guardadas se limpiaron igual — lo exige subject-output-privacy.test.ts y el repo es público — sin coste
- las salidas guardan el flujo sin los trozos de texto en streaming — cortan rutas de usuario y result trae el texto entero — se pierde el ritmo del streaming, que nada mide
- empate de O4 (3 de 3 las dos, 29 skills y 3 agentes en ambas, dos ficheros propios cada una) — elijo la nativa porque validate avisa de que la portable solo carga con dos flags de agy encendidos — cambiar a la portable es cambiar dos ficheros
- añado 3 sesiones con el hook real del kit en forma de shell — es la hipótesis de la fila y en local sale vacío con la entrada de agy — 3 sesiones de cuota
- regla de permiso solo de sesión para invoke_subagent — agy -p la deniega por defecto y sin ella O5 queda sin medir; no usa --dangerously-skip-permissions — las 3 sesiones denegadas quedan en out/agents-denied-*
- la regla custom(tool:invoke_subagent) no casa; probé custom(*) por analogía con mcp(*), sin que la documentación lo nombre, en la última sesión del tope, y tampoco casa — el umbral de O5 son 3 agentes y una sesión los despacha — sin más sesiones si falla: no medido
- entry-hook corre con variants/kit-adapted (el hook real del kit tras un puente que le pasa la carpeta y traduce la salida) en vez de la variante native — mide el contexto que de verdad daría el kit — sin coste
- el hook real se mide con 2 sesiones en forma de shell y 2 con el puente sin traducir, en vez de 3 — dejan sitio para los subagentes en el tope de 40 — n = 2 en esas dos filas
- O5 queda «no medido» en el despacho; las 7 sesiones están en out/agents-denied-* y la «Verificación» pasa a score.mjs agents-denied → 7 sesiones — ninguna regla permite invoke_subagent en agy -p y la spec prohíbe --dangerously-skip-permissions — la fila de subagentes empieza midiéndolo en interactivo
- la revisión final lleva solo el eje Spec, no Spec y Código como dice el plan — sdd-validate lo fija así para un spike — el código de los scripts de medida queda sin revisor
- el gate de cierre no corre — ningún fichero fuera de la carpeta del spike cambia, y el pre-commit pasó la suite en 50806c889 (3105 passed) — sin coste

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: saltada (la rama solo toca `.docs/` y `*.md`) · cli:typecheck: saltada (ídem) · cli:test: saltada (ídem) · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-12-22 · `score.mjs` sobre las sesiones guardadas: `cli` 3 de 3, `entry` 9 de 9, `entry-hook` 9 de 9, `agents-denied` 0 de 7. Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `50806c889`, 4 Important y 7 Minor, todos arreglados en la pasada de fix, juntada en el commit de cierre. Re-revisión (`sdd-kit:effort-high` + opus): los 11 resueltos y 4 Minor nuevos, arreglados en el cierre (revisado en el hilo: `research.md` y `ROADMAP.md`). No probado: el despacho de subagentes, una sesión interactiva, macOS y Linux, y `dist/` con manifest propio instalado desde GitHub.

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — 29 de 29 skills y 0 marcas | ejecución real | cumple con el manifest en `dist/` |
| O2 — 3 de 3 verbos con código 0 | ejecución real | cumple al segundo intento, fuera del sandbox |
| O3 — entrada sin hook, 9 de 9 | ejecución real | cumple |
| O4 — hook `SessionStart`, 3 de 3 | ejecución real | cumple en las dos formas; se elige la nativa |
| O5 — subagentes y avisos | no probado | `agy -p` deniega el despacho; el aviso llega al modelo |
| O6 — otros kits | ejecución real | tabla en `research.md` §2.3 |

### 4.3 Residuales / deuda generada

- _Ninguna_: lo que sale va a las filas 0453 y 0454.

## 5. Aprendizajes

- Una sesión de otro agente lanzada desde Claude Code hereda sus variables, con tokens entre ellas: hay que filtrarlas antes de guardar nada → `run.mjs`, para la próxima medida con `agy` (0454).
- Un recuento que solo mira el último acierto esconde los fallos de antes: `score.mjs` da ahora el código de cada intento → `research.md` §2.6.

Retro: documento o skill desmentido → ticket del kit: `sdd-plan-writing` deja al plan de un spike pedir el eje Código, y `sdd-validate` solo admite el eje Spec

Retro: documento o skill desmentido → ticket del kit: `sdd review brief --re-review` solo mete en el paquete el diff de los `.mjs`; el re-revisor sacó a mano el de `research.md`, `tasks.md` y `out/` (segundo caso, el primero en la 0407)
