---
id: 20261222-130305-feature-0458-docs-commit-fast-gate
feature: 0458
title: Walkthrough — Un commit que solo toca documentación corre solo los tests que leen documentación
spec: ./spec.md
status: done
created: 2026-12-22
---

# Walkthrough — Un commit que solo toca documentación corre solo los tests que leen documentación

## 1. Cambios realizados

- Hook: `.githooks/pre-commit` corre `cli:test-docs` en lugar de `cli:typecheck` y `cli:test` cuando todo lo staged es `.docs/` o un `.md` de la raíz y no es un merge.
- Tarea y lista: `cli/moon.yml` (`test-docs`), `cli/vitest.config.ts` y `cli/test/docs-tests.ts` (17 tests).
- Vigilancia: `cli/test/docs-guard.ts` y `docs-setup.ts` ponen rojo el test que lee documentación sin estar en la lista.
- Tests: `kit/docs-guard.test.ts`, casos nuevos en `kit/hooks.slow.test.ts` y `kit/root-docs-links.test.ts`, que ahora mira todos los `.md` de la raíz.
- Documentos: `README.md`, `steering/operations.md` y `steering/architecture.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1h
- Esfuerzo real: 1,30 h — reloj de la sesión 2,97 h desde 2026-12-22T12:29Z, sin 100 min de espera al dev-lead (5 esperas)
- Desviación: +0,3h (+30%)
- Causa de la desviación (obligatoria si |desviación| > 30%): 12:48Z 10 min; 12:59Z 1 min; 13:00Z 0 min; 13:00Z 0 min; 13:07Z 89 min
- Compactación: sí, antes de la implementación → Native
- Modelo del hilo: Sonnet 5.6, effort no registrado
- Tokens del hilo: 22.048.965 — claude-sonnet-5-6 22.048.965
- Tokens de subagentes: 2.766.630 en 4 despachos — Final review eje Spec 0458 claude-opus-5-6 888.526 / 3 min; Re-revisión de la 0458 claude-opus-5-6 1.012.107 / 3 min; Final review eje Código 0458 claude-sonnet-5-6 716.131 / 2 min; Review de spec 0458 claude-sonnet-5-6 149.866 / 1 min
- Coste de la sesión: sin precio (modelos sin precio: claude-sonnet-5-6, claude-opus-5-6)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor · hallazgos 10, aceptados 10 → review.md

## 3. Desviaciones del plan

- La spec decía que `root-docs-links.test.ts` ya veía un enlace roto en `README.md`. No lo veía: ahora mira todos los `.md` de la raíz.
- La lista tiene 17 tests medidos, no los 14 candidatos.

### Decisiones tomadas sin el dev-lead

- La línea base es el pre-commit verde de la spec commiteada, sin worktree separado — el código es el de la base — un rojo previo en headless saldría en el gate.
- `root-docs-links.test.ts` pasa a mirar todos los `.md` de la raíz — sin ello el THEN no se cumple — un `.md` nuevo de la raíz con un enlace roto bloquea el commit.
- La lista sale de la medida; `path-length` sigue porque mira las rutas con `git ls-files` y `subject-output-privacy` porque solo lee con evidencia staged (lo cazó la revisión final, no la medida) — es lo que pide el Approach — otro test que solo lea con algo staged, o desde un proceso hijo, quedaría fuera sin aviso.
- La vigilancia no corre con `SDD_KIT_HEADLESS` — `kit:test-headless` no es del pre-commit — un test solo de headless que lea documentación no se avisa.
- La vigilancia no envuelve `globSync`, `glob` ni `realpathSync` — `glob` recibe patrones y los usos de `realpathSync` no leen contenido — un test que lea documentación así quedaría sin aviso.
- `architecture.md` pierde que `cli:test-slow` corre al cortar dentro del `sdd lock run` de la regla 5 — el documento está en su tope de palabras — hay que ir a `CLAUDE.md` para ver el cerrojo.
- Con `git commit -- <rutas>` el control de fugas mira el índice real, no el temporal — es anterior a la rama — una fuga en un commit de rutas sin staged pasaría.
- `git commit --amend` que solo añade documentación corre solo `test-docs` — el código ya pasó en el commit original.
- `root-docs-links.test.ts` mira también un `.md` sin seguimiento en la raíz — un borrador con un enlace roto bloquea el commit.
- No se añade a `architecture.md` la nota para los controles con `git diff --cached` — no cabe; el test de la lista fija el único que hay — un control nuevo así quedaría fuera.
- sin revisar: la limpieza posterior a la re-revisión, juntada en el cierre — quita una constante muerta y el YAML repetido en `hooks.slow.test.ts` (17/17 en verde).

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 960/960 · cli:typecheck: corrió 1/1 · cli:test: corrió 3206/3221 (15 skipped) · sobre `2c73a757f`.
- Tras la pasada de fix (juntada en el cierre, 7 hallazgos), el pre-commit corrió `cli:typecheck` y `cli:test`: 3208/3223 (15 skipped).
- `cli:test-docs` con Node 22.18.0: 1232/1247 (15 skipped).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 10/10 · borrados: ninguno; el dev-lead añadió los cinco casos nuevos a `critical-path.md` copiando la propuesta.

### 4.2 Smoke / tests

Validación en campo: 2026-12-22 · gate verde · smoke 7/7 THEN · revisión final Spec y Código sobre `2c73a757f`, re-revisión de la pasada de fix sin Critical ni Important, 1 sin revisar.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Un commit de documentación corre `cli:test-docs` y las tareas de kit en menos de 20 s | ejecución real | ticket solo: 14,8 s y 9,1 s (antes 100 s) |
| Enlace roto en `README.md` o `THIRD_PARTY_NOTICES.md` a mano no entran | ejecución real | los dos bloquean |
| Mixto, renombrado desde código, vacío y merges corren la suite entera | suite | `hooks.slow.test.ts` 17/17; mixto también en ejecución real |
| Un commit de cierre corre además `kit:critical-path` | suite | `hooks.slow.test.ts` |
| Un test sin apuntar que lee documentación da el rojo con su mensaje | ejecución real | ocho ficheros en la primera pasada |
| Leer el `.docs/` de un temporal no da rojo | suite | `docs-guard.test.ts` |
| Un nombre inexistente en la lista es rojo y lo nombra | ejecución real | `kit/no-existe.test.ts` |

Además, con evidencia staged: una fuga bloquea (6,8 s), la evidencia limpia entra (9,1 s) y un commit mixto limpio entra.

Tiempos: `roadmap publish` 61 s → 21 s; `sdd id claim` 67 s → 28 s. El «antes» se midió en este repo y el «después» en un clon con remoto local, sin red.

### 4.3 Residuales / deuda generada

- `kit:test-headless`, los lentos y lo que lee un proceso hijo no se vigilan.

## 5. Aprendizajes

- Medir por mutación y vigilar las lecturas no basta para un test que solo lee con algo staged → `steering/architecture.md` (lista y vigilancia descritas en §Conjunto rápido).

Retro: error que cazaría un chequeo → test (`cli/test/kit/docs-guard.test.ts`, fija el control de fugas en la lista)
