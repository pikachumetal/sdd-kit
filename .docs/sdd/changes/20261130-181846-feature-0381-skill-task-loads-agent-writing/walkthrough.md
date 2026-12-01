---
id: 20261130-181846-feature-0381-skill-task-loads-agent-writing
feature: 0381
title: Walkthrough — La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-11-30
---

# Walkthrough — La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1

## 1. Cambios realizados

- **Plantilla del plan** (`skills/sdd-templates/templates/plan-template.md:165`, y su copia en `dist/`): el Step 1 de la task dice «si «Ficheros» incluye una skill (con sus referencias), un `AGENTS.md` o un `CLAUDE.md`, primero invoca `sdd-agent-writing`». La frase del cuerpo se acorta a «El cuerpo va solo si firma y tests no lo determinan o la spec fija su texto.» y sale «Sin placeholders.», que sigue en `sdd-plan-writing`. Saldo de la línea: 0 palabras. `18b5528`.
- **Batería de `sdd-propose`**: escenario `sk` (paso `plan`), rúbrica `SK`, `sk` en `TP`, fila de «Procedencia de las reglas» y el montaje en `subject.mjs` (skill del proyecto `.claude/skills/reservas/SKILL.md` y la spec de la 0010 con una frase que la nombra). `18b5528`.
- **Capacidad `agent-writing`**: requisito nuevo «La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1».
- La nota de `CLAUDE.md` se queda, para los carriles sin plan (decisión con el dev-lead).

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,21 h — reloj de la sesión 3,19 h desde 2026-11-30T17:18Z, sin 119 min de espera al dev-lead (4 esperas)
- Desviación: −0,29h (−19 %)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 32.437.676 — claude-opus-5-5 32.437.676
- Tokens de subagentes: 3.082.124 en 5 despachos — Revisión adversarial spec 0381 claude-sonnet-5-5 368.618 / 1 min; Re-review final 0381 fix pass claude-opus-5-5 253.605 / 1 min; Segunda ronda review spec 0381 claude-sonnet-5-5 503.308 / 1 min; Final review — Spec axis claude-opus-5-5 1.509.523 / 4 min; Final review — Code axis claude-sonnet-5-5 447.070 / 1 min
- Coste de la sesión: 14,22 $ (hilo 11,98 $ + subagentes 2,24 $)
- Coste de sujetos: 4,74 $ en 5 sujetos sonnet — red 1,02 $; red2 0,75 $; green 1,47 $; control 1,50 $
- Review de spec: 1 revisor (dominio y técnica), dos rondas · hallazgos 18, aceptados 16

## 3. Desviaciones del plan

- _Ninguna_ en la spec. La campaña costó 4,74 $ frente a 11,09 $ previstos: sin tanda de REFACTOR (la línea quedó como la fija la spec).

### Decisiones tomadas sin el dev-lead

- RED `sk` 1/2 en rojo y sigo al GREEN (decisión 5) — el rojo es de forma: la línea base ya carga la skill en este molde — si es caro: el GREEN no mide una mejora de conducta; la mide el campo.
- La línea del Step 1 queda larga, con cuatro cláusulas (Código, Minor 4) — es el literal que fija la spec y lo validó el GREEN 2/2 — si es caro: un plan que no lee la condición.
- Declinado: la fórmula de traspaso «do nothing else from here» en `green/out/sk-1/plan.md:175` — es salida de un sujeto, que copió la de `sdd-agent-writing`; la plantilla dice «primero invoca» — si es caro: un implementador para tras cargar la skill.
- Declinado: una plantilla dentro de una skill — «una skill (con sus referencias)» la incluye por carpeta; en este repo la cubre además la nota de `CLAUDE.md` — si es caro: una task que solo toca una plantilla no carga la skill.
- Declinado: el rótulo del Step 1 — la regla vive en el Step 1 sea cual sea su rótulo — ninguno.
- Minor latente de la re-revisión: un «$» en la frase de `putSpecWith` lo interpretaría `replace` — ninguna frase actual lo lleva — si es caro: una frase futura monta mal y la guarda lo para.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 831/831 · cli:test: corrió 2671/2686 (15 omitidos) · cli:typecheck: corrió (sin errores) · 237 s · sobre `18b5528`.
- Tras la pasada de fix: el mismo comando → kit:test-headless: corrió 831/831 · cli:test: corrió 2671/2686 (15 omitidos) · cli:typecheck: corrió (sin errores) · 259 s · sobre el árbol de la pasada de fix, juntada en el commit de cierre.
- Línea base, en un worktree desanclado en `092623c`: `moon run kit:test-headless cli:test` → kit:test-headless: corrió 831/831 · cli:test: corrió (verde) · cli:typecheck: saltada (sus inputs son `cli/**`, fuera del Scope).

### 4.2 Smoke / tests

Validación en campo: 2026-11-30 · gate 831/831 y 2671/2686 tras la pasada de fix · smoke 2/2 cláusulas con ejecución real (GREEN `sk` 2/2, control `p2` 1/1) · revisión final Spec opus+high (With fixes) y Código sonnet+high (Yes) sobre `18b5528`, pasada de fix juntada en el cierre (5 hallazgos) y re-revisión opus limpia · el fallo de campo (la sesión no carga la skill) no se reprodujo en el molde: lo valida el uso real.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| El Step 1 de la task cuyos «Ficheros» incluyen `.claude/skills/reservas/SKILL.md` empieza invocando `sdd-agent-writing` | ejecución real: GREEN `sk` 2/2 (`green/out/sk-1/plan.md:175`, `sk-2/plan.md:185`) | pasa |
| AND ninguna task sin una skill, un `AGENTS.md` o un `CLAUDE.md` en «Ficheros» la invoca | ejecución real: Task 1 de `sk-1` y `sk-2` sin la invocación; control `p2` sin ninguna | pasa |

RED: `sk` 1/2 en rojo, **y el rojo es de forma, no de conducta**. Sin el cambio, los dos sujetos cargaron `sdd-agent-writing` antes de editar la skill (`red/out/sk-1.tools.txt:324`, `red2/out/sk-1.tools.txt:293`). `red/` ya la pedía en el Step 1 de su task de la skill. `red2/` juntó skill y código en una task y la pedía en el Step 4, «antes de editar». El GREEN mide que la carga sube al Step 1 de la task de la skill, no que se cargue más. El fallo de campo de la 0372 y la 0375 (la sesión no carga la skill) no se reproduce en el molde `reservas`, y su corrección se valida en campo. Control `p2` 1/1 (gate de §3 literal, `TP`).

Sin medir: una task cuyos «Ficheros» solo traen `references/` de una skill, un `AGENTS.md` o un `CLAUDE.md`. El THEN del delta solo promete el caso de `SKILL.md`.

### 4.3 Residuales / deuda generada

- Ninguno.

## 5. Aprendizajes

- El molde `reservas` no reproduce el fallo de campo: sin la regla, los dos sujetos del RED ya cargaron `sdd-agent-writing` antes de editar la skill. La regla nueva solo mueve la carga al Step 1. → ticket del kit (para medir conducta hace falta un molde cuya línea base no la cargue).
- `cli/test/kit/measured-rules.test.ts` lee la Procedencia `sin medir` sin backticks, pero el bloque de ayuda de `spec-template.md` la escribe con backticks («con Procedencia `sin medir`»). Calcar la ayuda hizo fallar el pre-commit del commit de apertura. → ticket del kit.

Retro: documento o skill desmentido → ticket del kit: la ayuda de «Reglas medidas que se mueven» en `spec-template.md` escribe la Procedencia como `sin medir` entre backticks, y `measured-rules.test.ts` solo la reconoce sin ellos

## 6. Adendas
