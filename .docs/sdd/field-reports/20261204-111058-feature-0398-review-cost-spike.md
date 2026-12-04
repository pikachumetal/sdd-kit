---
kit_version: 3.0.6
lane: feature
id: 20261204-111058-feature-0398-review-cost-spike
task: 0398
mode: spike
date: 2026-12-04
---

# Ticket para el kit — feature 0398: spike del coste del hilo en la revisión

## Contexto

- Carril y modo: feature, carril spike (Native, perfil `delegate`, validación en campo)
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript, moon, Vitest), un dev-lead
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (eje Spec y re-revisión, `sdd-kit:effort-high`)
- Coste en reloj: 1,41 h frente a 0,8 h de implementación más 0,3 h de revisión estimadas (+76 % sobre la implementación, +28 % sobre las dos)
- Coste en tokens: hilo 23.573.455, subagentes 3.411.951; 14,37 $ (hilo 11,60 $ + subagentes 2,77 $)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un rojo de CI por timeout que no es de la rama no tiene salida escrita antes del merge

- **Qué pasó**: la rama solo tocaba `.docs/` y `ROADMAP.md`. Tras `sdd merge --sync`, el run de `ci.yml` de la rama salió `failure`: `test/kit/hooks.slow.test.ts` › «un gate cuyo hijo hace git init sin limpiar el entorno…», `Error: Test timed out in 120000ms.` En local, el fichero solo pasó 5/5 en ~10 s, en la rama y a la vez en un worktree de `origin/develop`. Relancé el job fallido (`gh run rerun <id> --failed`) y salió `success` en el intento 2. Antes, el pre-commit había salido rojo tres veces por timeouts de 5 s con otros procesos de moon en la máquina (dos en la Task 2, uno en un commit de la pasada de fix), y en verde al repetir.
- **Fuente**: `gh run view <id> --log-failed` → la línea del timeout; `pnpm exec vitest run test/kit/hooks.slow.test.ts` en PowerShell → `Tests 5 passed (5)`, `Duration 9.88s` y `9.83s`; `gh run view <id> --json conclusion,attempt` → `2 success`; mensaje del hook: «Commit bloqueado: fallan las comprobaciones del kit».
- **Dónde en el kit**: la regla 7 del `CLAUDE.md` del repo («con `failure` no fusiones; el rojo se arregla en la rama, salvo un run caído antes de correr la suite, que se relanza») frente a `skills/sdd-archive/references/merge-recipe.md`, «A red suite», que pide contrastar el fichero en la rama y en la base.
- **Por qué el kit no lo evitó**: la regla 7 solo prevé relanzar un run caído antes de la suite. No dice qué hacer con un timeout que el contraste de «A red suite» muestra verde en la rama y en la base. Decidí relanzar una vez, sin respaldo escrito.
- **Coste**: ~10 min de reloj (contraste y relanzamiento del CI) y tres reintentos de commit; sin respaldo en el walkthrough más allá de la línea de deuda L50 del ledger.
- **Propuesta**: en la regla 7, tras «que se relanza», añadir «y un rojo que el contraste de «A red suite» de `sdd-archive` da verde en la rama y en la base, una vez; si repite, para». Sustituye la excepción actual por una que la incluye, sin alargar.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una rama que solo toca docs y un run de CI rojo por timeout en un test que pasa solo en la rama y en la base, WHEN el agente lee la regla 7, THEN relanza el job una vez y lo deja escrito, sin pararse a preguntar ni fusionar sobre el rojo.

### 2. La pasada de fix metió una cifra sin medir que la spec prohibía

- **Qué pasó**: la revisión final (eje Spec) marcó que el descarte «sesión nueva, −1,08 $» suponía el arranque más caro. En la pasada de fix medí también la cota baja (+2,05 $) e interpolé un «~1,2 $» con un arranque supuesto de 123 k. Lo puse como cifra de la recomendación y del plazo de amortización. La re-revisión lo marcó como Important nuevo: contradice la decisión 7 de la spec («Si un recorte no se puede estimar con lo medido, la research lo dice y no da cifra»). Lo arreglé en el hilo (9 líneas de docs).
- **Fuente**: `spec.md` de la feature, decisión 7; informe de la re-revisión; `git diff --numstat` del arreglo → `7 7 research.md`, `2 0 tasks.md`.
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`, la pasada de fix única; `skills/sdd-validate/SKILL.md`, «A failure goes back», que lista «a recommendation resting on an unmeasured row» como fallo de un spike.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. La pasada de fix no pide releer las decisiones de la spec que toca el hallazgo antes de escribir el arreglo.
- **Coste**: un commit de arreglo y el turno de cierre de la re-revisión; la re-revisión, 1.196.147 tokens, se habría lanzado igual. Un solo caso.
- **Propuesta**: ninguna nueva con un solo caso. Se queda aquí como evidencia; buscar el segundo en `field-reports/`.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un hallazgo de un spike que pide «la cota baja o sin cifra», WHEN la pasada de fix lo arregla, THEN `research.md` no da ninguna cifra que no esté en la evidencia o lleve su cuenta sobre lo medido.

## Lo que hice por iniciativa propia

- Contrasté el test rojo del CI en la rama y en un worktree detached de la base a la vez (`Start-Job`), en lugar de uno tras otro. Funcionó: un solo minuto de reloj.
- El script de evidencia cuadra sus cifras con la salida publicada del spike anterior, además de con su propia ventana (lo pidió la revisión). Funcionó, y la re-revisión lo comprobó.

## Funcionó, no tocar

- `sdd id next --reserve --count 4` para las cuatro filas que salen del spike.
- `sdd roadmap check` avisó de que una fila nueva y otra en curso tocaban el mismo directorio sin «tras».
- `sdd merge --sync` y la regla de «After the sync merge» de `closing-suite.md`: con los inputs de cada tarea a la vista, las tres se saltaron sin dudas.
- La re-revisión única cazó un Important que había metido la pasada de fix.

## Menores

- El plan nombraba un eje Código en un spike; `sdd-verify` manda solo el eje Spec y se siguió la skill. `sdd-plan-writing` no dice qué ejes lleva un spike — `skills/sdd-plan-writing/SKILL.md`, «The architecture axis».
- Al añadir la dependencia de una fila nueva escribí el id en la columna «Externo», no en «Tras»; `sdd roadmap check` lo dio por válido y solo el aviso de solape, que no desaparecía, lo destapó — `cli/src/roadmap/`, no localizado el validador de columnas.
