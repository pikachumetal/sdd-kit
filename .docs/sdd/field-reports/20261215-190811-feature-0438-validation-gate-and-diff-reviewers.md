---
kit_version: 3.2.0
lane: feature
id: 20261215-190811-feature-0438-validation-gate-and-diff-reviewers
task: 0438
mode: full
date: 2026-12-15
---

# Ticket para el kit — feature 0438: la validación vuelve al hilo (revert de la 0404)

## Contexto

- Carril y modo: feature full, perfil delegate, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-review, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-verify, sdd-validate, sdd-archive, sdd-retro, sdd-feedback, sdd-parallel-agents
- Proyecto: el propio kit SDD (plugin de Claude Code; TypeScript + moon, baterías headless), repo de un equipo pequeño
- Modelo del hilo: Opus 4.8
- Modelos de los subagentes: sonnet 5.5 (ejes Código y re-revisión, revisor técnico de spec) y opus 4.8 (eje Spec, revisor de dominio de spec)
- Coste en reloj: 3,55 h frente a ~3 h estimadas (+18 %)
- Coste en tokens: hilo 65,8 M (opus, sin precio); subagentes 3,7 M (sonnet 1,71 $); sujetos de batería 39,79 $ (GREEN 14,96 $ / 8 sujetos, RED 24,83 $ / 15 sujetos)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `ci.yml` no cubre `hotfix/**`: la regla 7 de CLAUDE.md no se pudo satisfacer

- **Qué pasó**: la rama se llamó `hotfix/0438-validation-gate-and-diff-reviewers` (hotfix de la 3.2.0) pero es una feature que fusiona a `develop`. Tras el push, `gh run list --branch hotfix/0438-… --json ...` devolvió `[]`: ningún run de CI. El workflow se dispara solo en `develop`, `feature/**` y `patch/**`. La regla 7 de CLAUDE.md («antes del `sdd merge`, mira el `ci.yml` de la rama en verde») quedó sin poder cumplirse; me apoyé en el gate local verde (pre-commit sobre el commit de código) y en la CI de `develop` (pending, no failure, que la receta deja pasar).
- **Fuente**: `.github/workflows/ci.yml:3-4` → `on: push: branches: [develop, 'feature/**', 'patch/**']`; `gh run list --branch hotfix/0438-validation-gate-and-diff-reviewers` → `[]`.
- **Dónde en el kit**: no es una ruta del kit distribuido, es config del repo (`.github/workflows/ci.yml`) y la regla 7 de `CLAUDE.md`; roza `dist/skills/sdd-archive/references/merge-recipe.md` §«The base's CI», que sí contempla «no runs» como caso que deja pasar.
- **Por qué el kit no lo evitó**: la regla 7 asume que toda rama de tarea dispara `ci.yml`; un nombre de rama fuera de los patrones del workflow la deja muda sin avisar.
- **Coste**: ~5 min de diagnóstico; riesgo real de fusionar sin verde de CI de la propia rama. Sin respaldo de coste mayor (el gate local cubrió la suite).
- **Propuesta**: o el patrón del workflow cubre `hotfix/**`, o la convención de nombres prohíbe `hotfix/` para features que fusionan a `develop` (una feature se nombra `feature/<id>`), o la regla 7 contempla explícitamente «rama fuera de los patrones de `ci.yml` → apóyate en el gate local y dilo».
- **Verificada**: sí — reproducido con `gh run list --branch hotfix/0438-validation-gate-and-diff-reviewers` en Git Bash → `[]`.
- **Criterio de aceptación**: GIVEN una rama cuyo nombre no casa con los patrones de `ci.yml` WHEN se cierra con `sdd-archive` THEN la regla 7 (o la receta de merge) nombra el caso y no deja creer que un `[]` es un rojo ni un verde.

### 2. El RED de un flujo basado en `claude -p` no discrimina bajo sujetos headless (2.º caso del 0404)

- **Qué pasó**: el revert retira el verbo `sdd review session` (sesión `claude -p`). En la campaña RED, el kit viejo no podía ejecutar la sesión anidada dentro de un sujeto headless (sale con código 1) y caía al respaldo de revisión en el hilo, así que varios sujetos RED no exhibían la conducta vieja. El discriminante útil acabó siendo la presencia de la llamada a `sdd review session`, visible solo en el kit viejo; la evidencia material del comportamiento nuevo es el GREEN (vf1, f1, mp1, c1 a 2/2). Es el mismo límite que ya registró la 0404.
- **Fuente**: `tests/sdd-validate-0438-red.md` (lectura honesta del RED ruidoso) y `tests/sdd-validate-0438-green.md` (GREEN 2/2); precedente en el ticket/registro de la 0404.
- **Dónde en el kit**: `tests/headless/battery.mjs` y el modo de medir RED de un flujo que lanza `claude -p` anidado; `skills/sdd-verify` / `skills/sdd-validate` en cuanto a qué evidencia se exige.
- **Por qué el kit no lo evitó**: un flujo que delega en una sesión `claude -p` no es observable en RED bajo un sujeto que ya es headless; el kit no marca ese tipo de flujo como «RED no discriminante por diseño».
- **Coste**: la tanda RED (24,83 $) no aportó discriminación limpia; el GREEN fue lo concluyente. Respaldado por los dos `.md` de evidencia citados.
- **Propuesta**: cuando el comportamiento a revertir/medir sea una sesión `claude -p` anidada, el plan declara el discriminante como «presencia/ausencia de la llamada al verbo» y el GREEN como evidencia material, sin exigir un RED que falle aguas abajo. Candidato a nota en la referencia de baterías de `sdd-verify`.
- **Verificada**: sí — contrastado con `tests/sdd-validate-0438-red.md` y `-green.md` de esta sesión; segundo caso del límite que recogió la 0404.
- **Criterio de aceptación**: GIVEN un cambio cuyo efecto es quitar una sesión `claude -p` anidada WHEN se diseña la campaña THEN el RED se juzga por la llamada al verbo (presente solo en el kit viejo) y el GREEN es la evidencia material, sin un RED que deba fallar aguas abajo.

### 3. Dos Important se me pasaron en la Task 1 y los cazó la revisión final

- **Qué pasó**: la revisión final (ejes Spec opus y Código sonnet) marcó dos Important que escribí yo en la Task 1: código muerto `FAKE_CLAUDE_DIR` en `tests/headless/lib.mjs:508` y su test (el único consumidor, el molde `reservas-final-session`, se había borrado), y la coletilla «on what is already validated» del paso 3 de `sdd-validate/SKILL.md`, que contradecía el ADDED «en paralelo con la gate, sin esperar a verde». Ambos arreglados (commit del fix), ambos bajando el saldo de palabras.
- **Fuente**: `review.md` de la carpeta de la 0438 (ronda final, dos ejes «merge con fixes»); commit `938a6c4c0` del fix.
- **Dónde en el kit**: `skills/sdd-tdd` y el decálogo de calidad de `sdd-implement-subagent/implementer-prompt.md` (código muerto tras borrar un consumidor); `skills/sdd-agent-writing` (coherencia del texto de la skill tras un revert).
- **Por qué el kit no lo evitó**: la regla contra código muerto existía y no la apliqué al borrar el molde; la red de la revisión final sí la cazó, que es su función.
- **Coste**: una ronda de fix (~10 min + re-revisión sonnet 0,46 M tokens). Respaldado por `review.md` y el commit del fix.
- **Propuesta**: ninguna regla nueva; la red funcionó. Si se repite «borré el consumidor y dejé el ayudante», valorar un check de símbolos sin referencias en el gate de las baterías.
- **Verificada**: sí — contrastado con `review.md` y el diff de `938a6c4c0`.
- **Criterio de aceptación**: GIVEN una task que borra el único consumidor de un ayudante de test WHEN se cierra la task THEN el ayudante y su test se borran en el mismo commit.

### 4. «No lo noto o no se hace»: la gate de línea base de `sdd-worktrees`

- **Qué pasó**: al decidir la decisión C (no tocar la gate de línea base de `sdd-worktrees`, que viene de superpowers), el dev-lead comentó sobre esa gate «no lo noto o no se hace». Es señal de que el paso 3 de `sdd-worktrees` (línea base en worktree desanclado) o no corre o no deja rastro visible para el dev-lead.
- **Fuente**: frase del dev-lead en la sesión (2026-12-15); sin respaldo en fichero.
- **Dónde en el kit**: `skills/sdd-worktrees/SKILL.md` paso 3 («Verify Clean Baseline») y su línea de reporte `Gate: …`.
- **Por qué el kit no lo evitó**: el reporte de la línea base puede estar quedando silencioso o no ejecutarse cuando el worktree ya existe (se entra por el paso 0 y se salta a setup).
- **Coste**: sin coste directo esta sesión; señal a confirmar. Sin respaldo (frase).
- **Propuesta**: confirmar en una sesión si el paso 3 de `sdd-worktrees` emite su línea `Gate:` cuando el worktree ya estaba creado; si no, hacerla siempre visible. Candidato a fila solo con un segundo caso.
- **Verificada**: sin verificar (una sola observación, sin reproducción).
- **Criterio de aceptación**: GIVEN un worktree ya existente WHEN `sdd-worktrees` detecta aislamiento previo THEN igualmente deja una línea de resultado de la línea base, o dice explícitamente que no la corre y por qué.

## Lo que hice por iniciativa propia

- Mantuve el commit del fix (`938a6c4c0`) sin squashear dentro del commit de cierre: el walkthrough cita su sha para «gate verde sobre …» y la re-revisión, y squashearlo habría roto esas citas y el ancestro de `--verified-at`. El commit de cierre encima es docs-only, así que `--verified-at 938a6c4c0` deja la gate omitida correctamente.

## Funcionó, no tocar

- El commit atómico de las 4 tasks: el pre-commit corre `cli:test` entero y `docs-claims`/`measured-rules` atan skills↔capacidades↔evidencia, así que no hay estado intermedio verde y un commit por task habría sido rechazado. El acoplamiento es correcto; la señal de «ningún estado intermedio verde» la llevé al ledger como ruling.
- La revisión final en paralelo con la gate desde el hilo: el comportamiento revertido funcionó en la práctica (ejes despachados mientras la gate corría en 2.º plano).

## Menores

- `sdd roadmap check --root` falla: el flag correcto es `--project-root` (lo dice el uso del propio comando). — `cli/src/` del verbo roadmap, mensaje de uso.
- El guard de compactación de `sdd task done` pidió una línea de ledger exacta antes de continuar; la añadí y reintenté. — `dist/skills/sdd-implement-native/SKILL.md` (ledger tras compactación).
