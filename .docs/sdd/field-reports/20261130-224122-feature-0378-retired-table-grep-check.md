---
kit_version: 3.0.5
lane: feature
id: 20261130-224122-feature-0378-retired-table-grep-check
task: 0378
mode: full
date: 2026-11-30
---

# Ticket para el kit — feature 0378: `sdd spec retired` contrasta la tabla «Lo que se retira» con `git grep`

## Contexto

- **Carril y modo**: feature full, perfil `delegate`, validación en campo.
- **Skills del kit usadas**: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-rubber-duck`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro` y `sdd-feedback`.
- **Proyecto**: el propio kit (CLI en TypeScript sobre Node, baterías de skills); una persona.
- **Modelo del hilo**: Opus 5.5.
- **Modelos de los subagentes**:
  - Sonnet 5.5: revisores de spec, eje Código y revisor de la enmienda.
  - Opus 5.5: ejes Spec y Arquitectura, y la re-revisión.
  - Sujetos de batería: Sonnet.
- **Coste en reloj**: 1,36 h, frente a 3 h estimadas (walkthrough §2, `sdd session tokens`).
- **Coste en tokens**:
  - Hilo: 71.055.715.
  - Subagentes: 8.884.362, en 8 despachos.
  - Sesión: 33,20 $.
  - Sujetos: 4,32 $.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La revisión final descubrió una carpeta de eventos que la spec no listaba, y costó una enmienda con su parada

- **Qué pasó**:
  - La decisión 4 de la spec enumeraba a mano las carpetas de eventos que el verbo excluye. Decía que coincidían con «los eventos que `docs-claims.test.ts` ya trata como tales», pero no abrí ese fichero.
  - La lista dejaba fuera `releases/`, que `architecture.md` llama evento, y `specs/`, la carpeta de antes de la 3.0.1.
  - Lo encontró el eje Spec de la revisión final (Important). Hubo que escribir una enmienda, pasar un revisor de la enmienda (8 hallazgos), parar al dev-lead y hacer una Task 3.
- **Fuente**: `spec.md` de la feature, «Enmiendas» 2026-11-30; `tasks.md`, fila de la Task 3; `cli/src/cli/layout.ts:38` (`CHANGE_FOLDER_NAMES = ['changes', 'specs']`).
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1 (repaso de coherencia). No hay una lista única de «carpetas de eventos» en el código: `docs-claims.test.ts`, `layout.ts` y ahora `cli/src/spec/retired.ts` tienen cada uno la suya.
- **Por qué el kit no lo evitó**: la tabla de `architecture.md` es la fuente en prosa, y ningún código la lee. Los dos revisores de spec no la contrastaron porque la decisión citaba otra fuente.
- **Coste**: una parada del dev-lead, un revisor Sonnet (135.609 tokens) y una task más.
- **Propuesta**: una constante `EVENT_FOLDERS` en `cli/src/cli/layout.ts` que usen `retired.ts` y `docs-claims.test.ts`, y un test que la compare con las filas «evento» de la tabla de `architecture.md`.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una fila «evento» nueva en la tabla de `architecture.md` WHEN corre `cli:test` THEN falla hasta que `EVENT_FOLDERS` la incluye.

### 2. `develop` quedó en rojo por un enlace del roadmap a la spec de una rama sin fusionar, y paró el merge de sincronización

- **Qué pasó**:
  - El primer `sdd merge --sync` falló en el pre-commit con `ROADMAP.md no tiene enlaces relativos rotos`.
  - En un worktree desacoplado de `origin/develop` (`78b946b`) el test fallaba igual. La fila 0385 enlazaba a la spec de la 0354, que aún no estaba en `develop`, y la CI de `develop` estaba en `failure`.
  - La sesión de coordinación lo arregló en `20738208c` tras mi aviso.
- **Fuente**: `.temp/r378/sync.log` (salida de `sdd merge --sync`); `pnpm --dir cli exec vitest run test/kit/root-docs-links.test.ts` en el worktree de `origin/develop`, que dio `+ ".docs/sdd/changes/20261130-193620-feature-0354-kit-critical-path/spec.md"`; `gh run list --workflow ci.yml --branch develop -L 1`, que dio `failure` sobre `78b946b`.
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md` (triaje), que escribe la fila con el enlace. El commit de triaje de `develop` pasó con ese enlace roto.
- **Por qué el kit no lo evitó**: sin verificar si el commit de triaje corrió el pre-commit. `root-docs-links.test.ts` lo habría parado.
- **Coste**: unos 20 min de espera, entre el aviso, el arreglo y la CI de `develop` (sin respaldo en un fichero).
- **Propuesta**: que `sdd-roadmap`, al citar la spec de otra rama, la escriba en texto y no como enlace, hasta que esa rama se fusione. Es lo que hizo el arreglo.
- **Verificada**: sí, contrastado con la salida del test en el worktree de la base.
- **Criterio de aceptación**: GIVEN una fila nueva que cita la spec de una rama sin fusionar WHEN se commitea el triaje en `develop` THEN `root-docs-links.test.ts` sigue en verde.

### 3. Lanzar la batería costó tres intentos: faltaba una variable cada vez

- **Qué pasó**: `node tests/headless/battery.mjs run` en Git Bash paró tres veces seguidas:
  - `define BATTERY (nombre de la skill)`;
  - `define SPEC_DIR`;
  - `RUNS_DIR de 147 caracteres (máximo 100): … usa .temp/<corto> del worktree`.
  `operations.md` §Testing ya nombra esas variables, pero no lo leí antes.
- **Fuente**: los logs `.temp/sdd/watch/20261130-203053-45272.log` y `-203109-64976.log`, y la salida de la tercera tanda.
- **Dónde en el kit**: `tests/headless/battery.mjs` (cabecera de uso, líneas 2-7).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. Además, el script valida las variables una a una y no todas a la vez.
- **Coste**: tres lanzamientos fallidos, ~5 min.
- **Propuesta**: que `battery.mjs run` liste en un solo mensaje todas las variables que faltan, con la ruta corta propuesta para `RUNS_DIR`.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN `run` sin `BATTERY`, `SPEC_DIR`, `KIT_DIR` ni `RUNS_DIR` WHEN se lanza THEN una sola salida nombra las cuatro.

## Lo que hice por iniciativa propia

- Corrí el verbo nuevo sobre las specs ya cerradas de la 0300 y la 0345. Sobre la 0300 sacó sitios reales que su tabla no nombraba (`kit-distribution.md:56`, `battery.md:81` y `operations.md:124`), y resumió `CLAUDE.md` en una línea (51 ficheros).
- El paquete de la revisión final excluyó `dist/`, que duplica `cli/` y `skills/` y que `dist.test.ts` ya contrasta con el build.

## Funcionó, no tocar

- La frase de §1 se reescribió con una palabra menos y `co9` pasó 2/2 con el verbo. Los sujetos lo corren «hasta que pasa» sin que la skill crezca.

## Menores

- **RED limpio.** El RED de `co9` sale limpio en laboratorio, porque en un molde pequeño el sujeto encuentra los sitios a mano. Pasa lo mismo con `t1`. Los tres fallos de campo eran sesiones largas en un repo grande (`tests/coherence-pass-0378-red.md`).
- **Vía de escape del check.** Un sujeto de `co8` pasó el check quitándole las comillas a una fila tras un rojo del verbo, y ninguna fila de rúbrica vigila esa vía (`tests/coherence-pass-0378-green.md`). Es un solo caso.
- **Stub redundante.** El test «reports a git failure» fija `GIT_CEILING_DIRECTORIES` con `vi.stubEnv`, aunque `cli/test/temp-setup.ts` ya lo hace (`operations.md`, «La carpeta temporal está dentro de un repositorio git»). No leí §Testing antes.
- **Mensaje del merge de sincronización.** Al fallar la verificación de `sdd merge --sync` solo sale «Commit bloqueado»; no dice si el rojo es de la base o de la rama. Hubo que contrastarlo a mano.
- **Cerrojo huérfano.** `sdd merge` avisó de un cerrojo huérfano de otra rama (PID 50496) y lo tomó; no hizo falta nada.
