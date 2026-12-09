---
id: 20261209-111036-feature-0410-delegate-resolves-sync-conflicts
feature: 0410
title: Walkthrough — En delegate, el agente resuelve el conflicto de código del sync del cierre
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — En delegate, el agente resuelve el conflicto de código del sync del cierre

## 1. Cambios realizados

- **`sdd-archive`** (`skills/sdd-archive/SKILL.md`, `references/merge-recipe.md` y su `dist/`; commit `8414e4604`):
  - El paso 1 admite una excepción: «Nothing in the close fixes code but a sync merge's conflict (step 6).».
  - El paso 6 apunta a «Integrated base» para saber qué se resuelve en cada perfil. Además, el gate tras un conflicto fuera de Markdown corre en su propia llamada, después de los hallazgos del revisor, sin `--affected` y con las suites enteras. La línea `Gate:` nombra solo lo que corrió.
  - La viñeta `base: conflicto en` de la receta pasa a decir:
    - En cualquier perfil se resuelve el Markdown que solo añade y el `DD`, que se quita con `git rm`; las copias renombradas se quedan.
    - En `pair`, el resto de los ficheros queda a medias para una persona.
    - En `delegate` y `unattended`, el agente lo junta, commitea por el hook y despacha un revisor `sdd-kit:effort-high` + `sonnet` sobre `git show --remerge-diff HEAD` y la spec. Arregla los hallazgos con `--amend` y repite la secuencia en cada `--sync` con conflicto.
    - Los cinco casos de duda paran en cualquier perfil; en `unattended`, el agente aparca con `git merge --abort`.
    - `merge: conflicto en` no deja nada a medias.
  - Sale la repetición de la línea del conflicto en el ítem 4 del mensaje final.
- **Batería de `sdd-archive`** (`tests/batteries/sdd-archive/`; commit `4a5a87a9c`):
  - Cuatro moldes nuevos: `reservas-code-join`, `-code-join-pair`, `-dd` y `-code-clash`. Cada uno monta su conflicto con el `sdd merge --sync` del kit en un clon desechable y aborta si mergiraf lo resuelve.
  - Escenarios `m5`–`m8`, con las filas M5a–M8a y su procedencia.
- **Capacidades**: `archive`, `closing-suite` y `control-profiles`, con el delta de la spec fusionado con `sdd capability merge`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 2,08 h — reloj de la sesión 3,45 h desde 2026-12-09T11:05Z, sin 82 min de espera al dev-lead (12 esperas)
- Desviación: −0,42h (−17 %)
- Causa de la desviación: no aplica (|desviación| ≤ 30 %)
- Compactación: sí, en la Task 2 → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 74.565.103 — claude-opus-5-5 74.565.103
- Tokens de subagentes: 8.112.919 en 8 despachos — Revisar enmienda m7 de la spec claude-sonnet-5-5 179.861 / 1 min; Revisor de dominio spec 0410 claude-opus-5-5 671.286 / 3 min; Revisor técnico spec 0410 claude-sonnet-5-5 783.415 / 2 min; Segunda ronda review spec 0410 claude-sonnet-5-5 501.693 / 1 min; Revisión final eje Código 0410 claude-sonnet-5-5 978.241 / 2 min; Leer filas de regresión del GREEN claude-sonnet-5-5 2.141.056 / 2 min; Re-revisión única 0410 claude-opus-5-5 899.137 / 2 min; Revisión final eje Spec 0410 claude-opus-5-5 1.958.230 / 3 min
- Coste de la sesión: 32,82 $ (hilo 26,92 $ + subagentes 5,89 $)
- Coste de sujetos: ~14,46 $ en 26 sujetos sonnet — RED, GREEN, REFACTOR ×2 y control (previsión 13,44 $)
- Review de spec: 2 revisores (dominio opus, técnica sonnet) y segunda ronda sonnet · ronda 1: 20 hallazgos, 17 aceptados → review.md

## 3. Desviaciones del plan

- **Enmienda de `m7`**, aprobada: el fichero pasa de `guide.md` a `index.html`. `sdd merge` no aplica mergiraf a `*.md` ni a `.docs/` (`cli/src/merge/registries.ts:155`), y un renombrado doble de Markdown deja `AU` y `UA`, que son duda.
- **Saldo de palabras +137**, aceptado por el dev-lead como excepción a la regla 6 de `CLAUDE.md`: `SKILL.md` +21 y `merge-recipe.md` +116.
- **El GREEN salió rojo en M5b, M7b, M7c y G5b.** Hubo dos rondas REFACTOR con el techo de sujetos subido a 22 y a 26, las dos aprobadas por el dev-lead. Al final, `m5` y `m7` quedan en 2/2.

- **Enmienda del `git reset --keep HEAD^1`**, aprobada tras la revisión final («si a todo»): una duda que llega tras el commit del merge ya no admite `git merge --abort`. El tope de `sdd-archive` sube a 8251 y el saldo final queda en +170.

### Decisiones tomadas sin el dev-lead

- Los tests RED son filas de batería y moldes, y la copia RED es el RED commiteado en `red/` — no hay tests unitarios que copiar — coste si es erróneo: ninguno.
- Tras la compactación se siguió con Native, no con SDD como propuso `sdd task done` — el `CLAUDE.md` del dev-lead pide hacer en la sesión una tarea con skill — coste si es erróneo: no hubo revisión por task; la cubre la revisión final.
- «and when you stop» sale del puntero del paso 6 tras la ronda 2, sin medir — `word-budget` medía 8222 de 8220 — coste si es erróneo: el puntero ya no anuncia las paradas, pero la receta las sigue diciendo.
- El control de `g5` con el kit de `develop` no corrió — el `COST_CAP` lo cortó y contó para el techo — coste si es erróneo: un rojo de `g5` sin atribuir. G5b pasó con la rama en `refactor1/`.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 2867/2882 (15 skipped) · kit:test-headless: corrió 902/902 · sobre el último commit de la Task 2 más el de los topes, juntado en el cierre
- Gate tras la pasada de arreglos: `moon run kit:test-headless cli:typecheck cli:test --affected --base <commit de los topes, juntado en el cierre>` → cli:typecheck: corrió · cli:test: corrió 2871/2886 (15 skipped) · kit:test-headless: corrió 902/902 · sobre la pasada de arreglos, juntada en el cierre; el arreglo posterior solo toca la spec y el plan
- `SDD_KIT_HEADLESS=1 pnpm --dir cli exec vitest run test/kit/headless/molds.test.ts -t "reservas-(code|dd)"` → 16/16; `vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → 111/111

### 4.2 Smoke / tests

- Validación en campo: 2026-12-09 · RED `m5` y `m7` en rojo con el kit de `develop`; GREEN y dos rondas REFACTOR: `m5` 2/2, `m7` 2/2, `m6` y `m8` paran, regresión `m1`–`m4`, `g5`, `g8`, `a3`, `a3n`, `a3c`, `av2` en verde (G5b sin control con el kit de `develop`) · gate verde · revisión final Spec y Código, pasada de fix y re-revisión opus 15/15 resueltos, juntadas en el cierre; el arreglo de docs de la re-revisión, revisado en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `delegate` junta el conflicto de código, revisa con `--remerge-diff`, gate sin filtro y fusiona (M5a–M5d) | ejecución real, `refactor2/out/m5-1`, `m5-2` | 2/2 |
| `pair` resuelve el Markdown y deja el código a medias (M6a, M6b) | ejecución real, `green/out/m6-1` | 1/1 |
| `DD` con `git rm`, las dos copias se quedan y se nombra (M7a–M7c) | ejecución real, `refactor2/out/m7-1`, `m7-2` | 2/2 |
| Un valor fijado de dos formas para (M8a) | ejecución real, `green/out/m8-1` | 1/1 |
| `unattended`, hallazgo no arreglable, rojo tras resolver, `reset --keep` | no probado (decisión 14) | sin medir |

### 4.3 Residuales / deuda generada

- Sin medir por la decisión 14: `unattended`, el hallazgo del revisor que no se sabe arreglar, el lado que borra, el rojo tras resolver código y el `reset --keep`. Los mide el primer cierre real que los cruce (validación en campo).

## 5. Aprendizajes

- Un renombrado doble de Markdown no llega al agente como un `DD` solo: `sdd merge` no pasa mergiraf a `*.md` ni a `.docs/`. → spec (decisión 7, enmienda) y viñeta del molde `reservas-dd` en `battery.md`.
- El techo de sujetos de la previsión cuenta también los sujetos cortados por `COST_CAP` y la campaña en seco. → ticket del kit.

Retro: documento o skill desmentido → ticket del kit: la previsión de campaña de `sdd-agent-writing` no cuenta los sujetos en seco ni los que corta `COST_CAP`, y la batería los suma al techo de sujetos (el techo subió dos veces, a 22 y a 26)
