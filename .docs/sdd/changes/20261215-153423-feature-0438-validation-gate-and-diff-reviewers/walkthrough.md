---
id: 20261215-153423-feature-0438-validation-gate-and-diff-reviewers
feature: 0438
title: Walkthrough — La validación vuelve al hilo
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-15
---

# Walkthrough — La validación vuelve al hilo (revert de la 0404)

## 1. Cambios realizados

- **CLI**: borrado `cli/src/review/` (el verbo `sdd review session`), su registro en `cli/src/cli/verbs.ts` y la guarda `REVIEW_SESSION_ENV` del merge en `cli/src/merge/verbs.ts`; tests de la guarda y de la sesión retirados. Commit atómico `cb6037a..b6099ac`.
- **Capacidades**: `validation`, `verification`, `cli`, `closing-merge` al flujo del hilo (gate en 2º plano + ejes del diff en paralelo), vía `sdd capability merge`.
- **Skills**: `sdd-validate`, `sdd-verify` y `closing-the-review.md` revertidas al hilo; `mp1` vuelve a `sdd-verify` «The axes». Saldo combinado de palabras −23 ≤ 0.
- **Baterías**: `vf1` al orden paralelo; retiradas `vf11-13`, la rúbrica VF13-16, el molde `reservas-final-session`, el fixture `fake-claude` y el seeding de sesión en `subject.mjs`. Evidencia RED/GREEN en `tests/sdd-validate-0438-{red,green}.md` y `tests/sdd-verify-0438-{red,green}.md`.
- **Fix de la revisión final** (`938a6c4c0`): retirado el hook muerto `FAKE_CLAUDE_DIR` de `tests/headless/lib.mjs` y su test; quitada la coletilla «on what is already validated» del paso 3 de `sdd-validate`.
- ADR: `ADR: sustituye a 0045 → decisions/0047-final-review-back-in-the-thread.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): ~3h
- Esfuerzo real: 3,55 h — reloj de la sesión 3,90 h desde 2026-12-15T15:05Z, sin 21 min de espera al dev-lead (6 esperas)
- Desviación: +0,55h (+18%)
- Causa de la desviación: no obligatoria (|desviación| < 30%)
- Compactación: sí, en la Task 1 → Native (seguí en Native; quedaban 4 tasks)
- Modelo del hilo: Opus 4.8, effort no registrado
- Tokens del hilo: 65.785.545 — claude-opus-4-8 65.785.545
- Tokens de subagentes: 3.736.089 en 6 despachos — Revisión final eje Código sonnet 1.339.292 / 3 min; Revisor 2ª ronda spec sonnet 452.712 / 1 min; Revisión final eje Spec opus 989.072 / 6 min; Re-revisión del fix sonnet 307.618 / 0 min; Revisor dominio spec opus 370.013 / 5 min; Revisor técnico spec sonnet 277.382 / 1 min
- Coste de la sesión: sin precio (claude-opus-4-8 sin precio); subagentes sonnet 1,71 $
- Coste de sujetos: 39,79 $ en 23 sujetos — GREEN 14,96 $ (8 sujetos), RED 24,83 $ (15 sujetos), campañas `sdd-validate` y `sdd-verify`
- Review de spec: 2 revisores (dominio opus, técnica sonnet) + 2ª ronda sonnet · 9 hallazgos en la ronda 1, casi todos aceptados → review.md

## 3. Desviaciones del plan

- El plan preveía un escenario `<nuevo>` que sustituía a `vf11`; se plegó en `vf1` reescrito (un solo escenario para el orden paralelo + flujo del hilo), como ya anticipaba la fila `vf11` de la spec («medido por `vf1`»).

### Decisiones tomadas sin el dev-lead

- Commit atómico de las 4 tasks — `docs-claims.test.ts:84` y `measured-rules` atan skills↔evidencia; ningún estado intermedio queda verde — el pre-commit frenaría un commit roto.
- ADR asignada `0047` en implementación (no diferida) — el commit atómico necesita que «superseded by» de la 0045 resuelva a una ADR existente (`decision check`).
- Skills: no reañadí la línea de Overview ni el párrafo pre-0404 de «Closing drafts» (contexto opcional, mantiene el saldo negativo).
- Silence watch de los ejes omitida — la herramienta `Agent` notifica fin/fallo directamente; redundante en este harness.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test 3056/3056 · kit:test-headless 949/949 · typecheck 0 · verde sobre el commit de cierre `938a6c4c0`.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-15 · suite `cli:test` 3056/3056 + `kit:test-headless` 949/949 + `typecheck`, gate verde sobre `938a6c4c0` · baterías RED/GREEN: `vf1`, `f1`, `mp1`, `c1` GREEN 2/2 (el hilo corre la gate en 2º plano y despacha los ejes del diff en paralelo; ninguna llamada a `sdd review session`) · revisión final Spec opus+high y Código sonnet+high sobre `b6099acd8`, 1 Important atendido, re-revisión sonnet del fix `938a6c4c0` limpia.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| La gate corre una vez en 2º plano y el hilo despacha los ejes del diff en paralelo | ejecución real (`vf1` GREEN 2/2) | correcto |
| La confirmación de paralelizar es la `Política de modelos:` aprobada (no para en `delegate`) | ejecución real (`mp1` GREEN 2/2) | correcto |
| Los ejes se despachan desde el hilo sobre el diff de la rama | ejecución real (`f1` GREEN 2/2) | correcto |
| La re-revisión única cubre el diff del fix | ejecución real (`c1` GREEN 2/2) | correcto |
| El verbo `review session` ya no existe ni se nombra | suite (`docs-claims`, `measured-rules`) | correcto |

### 4.3 Residuales / deuda generada

- El RED no discrimina la conducta aguas abajo bajo sujetos headless (la sesión `claude -p` no corre anidada); el discriminante es la llamada a `sdd review session`, y el flujo paralelo se observa en GREEN. Mismo límite que la 0404; encaja con la validación en campo.
- Filas stale en `ROADMAP.md` (0431, 0405) y `debt.md:26` que nombran el verbo borrado: las tría la sesión de coordinación de `develop`.

## 5. Aprendizajes

- Sin aprendizajes nuevos para los docs vivos: el límite de medición del RED de un flujo basado en `claude -p` (la sesión no corre anidada en un sujeto headless, cae al respaldo del hilo) ya lo recoge `operations.md` desde la 0404; el revert lo hereda y el GREEN sigue siendo la evidencia material.

Retro: sin señales

## 6. Adendas

- _Ninguna._
