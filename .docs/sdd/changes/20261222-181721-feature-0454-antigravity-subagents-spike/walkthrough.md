---
id: 20261222-181721-feature-0454-antigravity-subagents-spike
feature: 0454
title: Walkthrough — Spike: los subagentes del kit en Antigravity (agy)
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — Spike: los subagentes del kit en Antigravity (`agy`)

## 1. Cambios realizados

- Despacho de los tres agentes (Task 1, `b0fbb8050`): `score.mjs` copia los transcripts saneados a `out/` y saca la tabla.
- Modelo y effort de cada variante (Task 2, `0b9ed76ac`): 13 conversaciones con la de la pasada de fix.
- `research.md` (Task 3, `0b5d202f8`; corregido en la pasada de fix, juntada en el commit de cierre).
  - Los tres `effort-*` arrancan 9 de 9 veces, con el modelo y el effort de la sesión. `agy` ignora el campo `effort` sin avisar.
  - `effort-medium` no puede escribir ni ejecutar órdenes. El agente `self`, que trae `agy`, sí, aunque `node` solo le arranca fuera del sandbox.
  - Traducción sin versiones: `self` con `inherit`; en sesión Gemini, `flash` para `sonnet`. El effort lo pone la sesión.
  - `sdd session tokens` y `sdd watch subagent` no miden nada en `agy`, lo dicen y salen con código 0.
- La traducción va a la fila 0457, que ya existía: gana estos resultados y pasa de 18 a 22 ficheros. No sale ninguna fila nueva.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1 h (más 0,3 h de revisión y 0,3 h de cierre: 1,6 h)
- Esfuerzo real: 0,47 h — reloj de la sesión 0,66 h desde 2026-12-22T18:02Z, sin 11 min de espera al dev-lead (4 esperas)
- Desviación: −1,13 h (−71 %) frente a 1,6 h
- Causa de la desviación: las conversaciones de `agy` corrieron en paralelo, no de una en una, y las tasks 1 y 2 se midieron juntas; `Esperas y huecos`: 18:04Z 8 min; 18:12Z 0 min; 18:12Z 3 min; 18:17Z 1 min
- Compactación: sí, tras la Task 3 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 14.058.928 — claude-opus-5-6 14.058.928
- Tokens de subagentes: 2.171.751 en 3 despachos — Campos de subagentes en agy claude-haiku-5-5 47.786 / 0 min; Re-revisión pasada de fix 0454 claude-opus-5-6 829.428 / 2 min; Revisión final 0454 eje Spec claude-opus-5-6 1.294.537 / 3 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6)
- Coste de sujetos: 13 conversaciones de `agy`, de la cuota de la cuenta, sin precio conocido
- Review de spec: no (spike)

## 3. Desviaciones del plan

- La sesión `named` pidió `node --version` a los subagentes, que la spec no aprobaba. Tres lo lanzaron, y dos de ellos fuera del sandbox; uno probó además `Get-Command node`. La spec mandaba denegarlo; la orden solo lee la versión y no cambió nada.
- El plan no nombraba `self`, los modelos con effort ni `agy -p --mode auto`. Se midieron porque deciden la recomendación.
- La revisión final cambió la recomendación: la primera versión mandaba `sonnet` a `flash` también en una sesión Claude, donde lo saca de Claude.

### Decisiones tomadas sin el dev-lead

- no cargo sdd-worktrees ni sdd-tdd — ya estoy en un worktree, el pre-commit pasó en verde en 1fc456c22 y un spike lleva Evidencia en vez de tests RED — si fuera un error, faltaría una línea base separada
- las variantes corren a la vez en terminales de Orca, y las tasks 1 y 2 se miden juntas — cada conversación es independiente y agy espera a la red — si hubiera interferencia, el modelo registrado no saldría igual en las repeticiones
- `score.mjs dispatch` da 10 subagentes, no 9 — la prueba de escritura se pidió en la primera conversación, no en una nueva — sin coste
- agy no pidió permiso para despachar: en su modo auto, el de defecto, lo aprueba solo — no hay petición literal que guardar; quedan las pantallas — ninguno
- añado tres variantes que el plan no nombra: el agente self de serie, los modelos con effort que admite Model y agy -p --mode auto — salieron de lo que admite invoke_subagent y deciden la recomendación — tres conversaciones más, 12 de 15 (13 con la de la pasada de fix)
- la revisión final lleva solo el eje Spec, no Spec y Código como dice el plan — sdd-validate lo fija para un spike — un fallo de estilo en score.mjs, que no es de producción, quedaría sin ver
- la sesión named pidió node --version a los subagentes, y dos lo corrieron fuera del sandbox — la decisión 8 de la spec mandaba denegarlo y yo no lo vi al escribir el encargo; no se deshace, se dice — son órdenes de solo lectura, sin efecto en la máquina
- el gate de cierre no corre — ningún fichero fuera de la carpeta del spike cambia, y el pre-commit pasa la suite en cada commit — sin coste
- creo a mano el worktree de revisión con core.fscache=false — sdd review brief falló dos veces con «unable to stat just-written file» — sin coste

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: saltada (la rama solo toca `.docs/` y `*.md`) · cli:typecheck: saltada (ídem) · cli:test: saltada (ídem) · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-12-22 · `score.mjs` sobre las conversaciones guardadas: 38 subagentes en 6 etiquetas; `effort-*` 9 de 9; `agy` sin `sdd-kit` y con su `settings.json` igual que antes. Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `0b5d202f8`, 5 Important y 7 Minor, todos tratados en la pasada de fix, juntada en el commit de cierre. Re-revisión (`sdd-kit:effort-high` + opus): los 12 resueltos y 5 Minor nuevos, arreglados en el cierre (revisado en el hilo: `research.md`, `tasks.md`, `ROADMAP.md` y un espacio de `score.mjs`). No probado: si un agente sigue la tabla desde el contexto del hook, si `flash` basta en calidad, macOS y Linux.

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — Despacho, 3 de 3 por agente | ejecución real | cumple, 9 de 9 |
| O2 — Campo `effort` | ejecución real | se ignora, sin aviso |
| O3 — Modelo | ejecución real | cumple: tabla en `research.md` §2.2 |
| O4 — Escritura, 1 de 1 | ejecución real | no cumple con `effort-medium`; `self` escribe 3 de 3 |
| O5 — Verbos de `sdd` | ejecución real | no miden, avisan y salen con código 0 |
| O6 — Otros kits | consulta de sus fuentes | tabla en `research.md` §2.4 |
| O7 — Inventario | ejecución real | 44 líneas en 22 ficheros |

### 4.3 Residuales / deuda generada

- _Ninguna_: la traducción va a la fila 0457.
- Quedan en el historial de `agy` del dev-lead las 13 conversaciones de prueba, sin borrar.

## 5. Aprendizajes

- El encargo que se le da a un sujeto también está sujeto a los permisos de la spec: hay que contrastarlo con ellos antes de lanzarlo → `research.md` §2.6.
- Un recuento de aciertos esconde la condición en que se logran: «ejecuta 2 de 3» era «0 de 3 en el sandbox» → `research.md` §2.1.

Retro: documento o skill desmentido → ticket del kit: `sdd-plan-writing` deja al plan de un spike pedir el eje Código, y `sdd-validate` solo admite el eje Spec (segundo caso, el primero en la 0426)

Retro: documento o skill desmentido → ticket del kit: `sdd review brief` falla al crear su worktree en Windows («unable to stat just-written file») 2 de 2 veces; con `core.fscache=false`, a mano, 2 de 2 bien
