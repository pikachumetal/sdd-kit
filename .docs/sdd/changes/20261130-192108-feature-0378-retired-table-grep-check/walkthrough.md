---
id: 20261130-192108-feature-0378-retired-table-grep-check
feature: 0378
title: Walkthrough — Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep

## 1. Cambios realizados

- **CLI** (`24b0121` y el cierre): verbo nuevo `sdd spec retired --artifact <spec.md> [--project-root <raíz>]`, en `cli/src/spec/retired.ts` y `cli/src/spec/verbs.ts`, registrado en `cli/src/cli/verbs.ts`.
  - Lee la sección «Lo que se retira o cambia de forma» y, de cada celda «Qué», toma los literales entre «» o comillas invertidas, a la izquierda de una `→`.
  - Busca cada literal con `git grep -z -n -I -F --untracked` desde la raíz del repo.
  - Excluye los eventos y las ADR de `.docs/sdd/` (`changes/`, `specs/`, `decisions/`, `field-reports/`, `kit-feedback/` y `releases/`), `changelog.md`, los `tests/*.md` de un kit de skills, lo `linguist-generated` y la propia spec.
  - Falla con cada fichero que «Dónde aparece» no nombra.
  - Tests: `cli/test/spec/retired.test.ts`, con el parseo, el casado y el veredicto puro, y `retired.slow.test.ts`, con un repo git temporal (36 tests).
- **Skill** (`1133a14`): `skills/sdd-spec-approval/SKILL.md` §1 cambia la búsqueda a mano por citar cada literal en «Qué» y correr `sdd spec retired` hasta que pase. Los ids se siguen buscando con `git grep`. La skill pasa de 1096 a 1095 palabras.
- **Batería** (`1133a14` y el cierre): escenario `co9` de `tests/batteries/sdd-propose/`, con molde `reservas-capcita`, fixture `spec-0033-notice-hours.md` y filas CO9 y CO9-V. La fila de «Procedencia» es nueva y la de la 0306 queda recortada. Evidencia en `tests/coherence-pass-0378-red.md` y `-green.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3h
- Esfuerzo real: 1,36 h — reloj de la sesión 5,21 h desde 2026-11-30T17:17Z, sin 231 min de espera al dev-lead (7 esperas)
- Desviación: -1,64h (-55 %)
- Causa de la desviación: sin medir. Esperas y huecos: 17:20Z 56 min; 18:16Z 1 min; 18:17Z 1 min; 18:24Z 66 min; 19:43Z 31 min; 20:48Z 2 min; 21:07Z 75 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 71.055.715 — claude-opus-5-5 71.055.715
- Tokens de subagentes: 8.884.362 en 8 despachos — Spec 0378 review técnica claude-sonnet-5-5 433.519 / 2 min; Final review — Spec axis 0378 claude-opus-5-5 4.111.172 / 5 min; Re-revisión 0378 fix range claude-opus-5-5 435.921 / 2 min; Revisión enmienda 0378 claude-sonnet-5-5 135.609 / 1 min; Final review — Code axis 0378 claude-sonnet-5-5 411.822 / 1 min; Final review — Architecture axis 0378 claude-opus-5-5 2.146.509 / 3 min; Spec 0378 review dominio claude-sonnet-5-5 400.511 / 2 min; Spec 0378 review ronda 2 claude-sonnet-5-5 809.299 / 2 min
- Coste de la sesión: 33,20 $ (hilo 26,85 $ + subagentes 6,36 $)
- Coste de sujetos: 4,32 $ en 6 sujetos sonnet — RED `co9` 0,88 $; GREEN `co9` y controles 3,44 $
- Review de spec: 2 revisores, más una segunda ronda (1 revisor) · hallazgos 30, aceptados 29; enmienda: 1 revisor, 8 hallazgos, aceptados 8

## 3. Desviaciones del plan

- **Enmienda 2026-11-30**: las exclusiones suman `.docs/sdd/specs/`, `.docs/sdd/releases/` y la propia spec. Salió de la revisión final (eje Spec, Important) y la aprobó el dev-lead. La implementa la Task 3.
- El `check-attr` va con las rutas como argumentos, en tandas de 8000 caracteres, y no por `--stdin`, como decía «Lo que fija A» de la spec. Motivo: `git()` no acepta stdin y `gitBatchSync` descarta el stderr que necesita `git dijo:`.
- El fixture se llama `spec-0033-notice-hours.md` (el plan decía `spec-0033.md`) y vive en `changes/`.
- `moon run kit:build` entra ya en la Task 1, porque `dist/` versiona la CLI.

### Decisiones tomadas sin el dev-lead

Los rulings de la ejecución están en `tasks.md`, «## Rulings», con lo que cuesta cada uno si está mal. Los que pesan:

- La cabecera de la tabla sin «Qué» o «Dónde aparece» pasa con un aviso por fila. Si estuviera mal, una columna renombrada pasaría con N avisos.
- `tests/*.md` se excluye si la raíz del repo tiene `skills/`, también en un monorepo. Si estuviera mal, un plugin ajeno con `skills/` perdería sus `tests/*.md`.
- Los fallos de git viajan como resultado y salen por stdout (decisión 6), no como excepción.
- Un `git grep` con código 1 y algo en stderr cuenta como fallo de git. Si estuviera mal, saldría un falso rojo ante un aviso de git, nunca un pase en falso.

## 4. Verificación

### 4.1 Builds

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 834/834 · cli:typecheck: corrió · cli:test: corrió 2690/2690 (15 skipped), en 2 min 3 s; tras la pasada de arreglos, `--base 1133a1424` → kit:test-headless: corrió 834/834 · cli:typecheck: corrió · cli:test: corrió 2692/2692 (15 skipped)

### 4.2 Smoke / tests

| THEN | Verificado por | Evidencia |
| --- | --- | --- |
| `cli` «La CLI se ejecuta…»: `--help` lista `spec retired` | agente | suite (`cli.test.ts` recorre `VERBS`); `sdd --help`, ejecución real en la revisión final |
| «falla con el sitio que la tabla no nombra» | agente | suite (`fails naming capabilities/<fichero>:<línea>`, `sees an untracked file`); ejecución real sobre este repo: sin el fichero, `fila 1 «La spec se repasa antes del gate»: .docs/sdd/capabilities/feature-flow.md:67 no sale en «Dónde aparece»` y salida 1; con `capabilities/feature-flow.md:72`, salida 0 |
| «no cuenta la evidencia ni lo generado» | agente | suite (`ignores event folders`) |
| «no cuenta la propia spec» | agente | suite (`ignores the spec itself`, también en monorepo) |
| «reconoce el fichero por sufijo o glob» | agente | suite (`matches suffix, lines and globs`, `isNamed`) |
| «busca solo los literales entre «» o comillas invertidas» | agente | suite (`extracts only quoted literals`, `retiredRows`) |
| «no busca un literal vacío ni corto» | agente | suite (`warns on short and empty literals`) |
| «resume un literal demasiado común» | agente | suite (`summarizes a too common literal`, `retiredVerdict`); ejecución real sobre la spec de la 0300: `fila 11 «skills/»: 150 ficheros sin nombrar (…)` |
| «exige la sección y acepta la tabla vacía» | agente | suite (`fails without the section`, `passes an empty table`) |
| «sale con 1 si git falla» | agente | suite (`reports a git failure`) |
| «busca desde la raíz del repo» | agente | suite (`searches from the repo root`) |
| `feature-flow` «La spec se repasa antes del gate», AND nuevo | agente | sujetos: `co9` 2/2 corren el verbo y nombran `rooms.md:19` y el fixture; `co7`, `co8` y `t1` 1/1 de control |
| Art. VII: el verbo sobre esta spec | agente | ejecución real: `Lo que se retira: nombrados todos los aciertos (literales: 7, filas: 7)` |

Validación en campo: 2026-11-30 · el gate de arriba en verde, los 36 tests del verbo, el guion del criterio de «hecho» corrido sobre este repo (sin el fichero falla nombrando `.docs/sdd/capabilities/feature-flow.md:67`; con él, pasa), el verbo sobre esta spec y la de la 0300, y la tanda de sujetos (6 sujetos, 4,32 $). `no probado`: Linux (lo cubre la CI de la rama antes del merge) y `cli:test-slow` con Node 22.18.0 (va a la release, regla 5 de `CLAUDE.md`). Revisión final: tres ejes y una re-revisión, sin nada abierto.

### 4.3 Residuales / deuda generada

- Un sujeto de `co8` pasó el check quitándole las comillas a una fila. Ninguna fila de la rúbrica vigila esa vía de escape. Va al ticket; si se repite en campo, fila de rúbrica.
- El RED de `co9` sale limpio en laboratorio: el sujeto encuentra los sitios a mano en un molde pequeño. El arreglo se escribió por los tres fallos de campo (decisión 12 de la spec, aprobada).

## 5. Aprendizajes

- `tmpdir()` cae en el `.temp` del worktree, dentro de un repo git → ya estaba en `steering/operations.md` («La carpeta temporal está dentro de un repositorio git»): `cli/test/temp-setup.ts` fija `GIT_CEILING_DIRECTORIES`. El `vi.stubEnv` de `reports a git failure` es redundante; no se quita, porque llegó a la revisión así y no estorba. Al ticket: no leí `operations.md` §Testing antes de escribir el test.
- `RUNS_DIR` de la batería admite 100 caracteres como mucho: la ruta del scratchpad de la sesión no cabe → ningún documento: lo dice el propio error de `battery.mjs` (el entorno es la fuente).

Retro: sin señales

## 6. Adendas
