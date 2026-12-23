---
kit_version: 3.2.1
lane: feature
id: 20261223-124749-feature-0456-codex-install
task: 0456
mode: full
date: 2026-12-23
---

# Ticket para el kit — feature 0456: el kit instalado en Codex, con un gate rojo leído como verde

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución native
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 (ejes Spec y Arquitectura, re-revisión), Sonnet 5.6 (revisores de la spec, eje Código)
- Coste en reloj: 1,15 h frente a 2,5 h estimadas de implementación y revisión
- Coste en tokens: 24,7 M en el hilo y 5,7 M en 6 subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd watch command` sale con 0 aunque la orden vigilada falle

- **Qué pasó**: el gate de cierre, lanzado con `sdd watch command --` en segundo plano, salió con 1. El harness avisó con «completed (exit code 0)» y el hilo escribió «El gate salió con 0». Un turno después leyó la salida, `TERMINADO: moon run … salió con 1`, y lo corrigió.
- **Fuente**: `node dist/cli/bin/sdd.js watch command -- node -e "process.exit(1)"` en Git Bash → `TERMINADO: node -e process.exit(1) salió con 1`, y `$?` vale 0; `cli/src/watch/verbs.ts:31`.
- **Dónde en el kit**: `cli/src/watch/verbs.ts`; lo usa `skills/sdd-validate/SKILL.md`, «Order», paso 1
- **Por qué el kit no lo evitó**: `sdd-verify` pide leer la salida entera, y el hilo se fio del código del aviso. La regla existía y no la apliqué; el código que da el vigía la contradice.
- **Coste**: un turno; sin más consecuencia porque se leyó la salida antes de cerrar
- **Propuesta**: que `watch command --` salga con el código de la orden cuando termina. `SILENCIO:` puede seguir con 0.
- **Verificada**: sí — reproducido con la orden de «Fuente» en Git Bash; el cambio, sin probar
- **Criterio de aceptación**: GIVEN una orden que sale con 1 · WHEN se ejecuta `sdd watch command -- <orden>` · THEN escribe `TERMINADO: … salió con 1` y sale con 1

### 2. El plan marca ✓ un THEN que nadie midió

- **Qué pasó**: el plan daba por comprobado que Codex ofrece las 29 skills con el manifest nuevo, y la evidencia no tenía el recuento. Lo encontró el eje Spec como Important. La primera medida dio 33, no 29, y hubo que repetirla fuera del repo.
- **Fuente**: `plan.md` §4 de la 0456, `out/final-linux.txt` y `research.md` §2 de su carpeta
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1
- **Por qué el kit no lo evitó**: el punto 1 pide que cada cláusula apunte a la fila de medida que la observa; no pide que esa fila nombre el fichero que la guarda. La regla existía y la cumplí solo en la forma.
- **Coste**: cinco llamadas y dos contenedores en el cierre; tiempo no medido
- **Propuesta**: en ese punto, que la fila de medida nombre el fichero de evidencia y la línea que debe tener, en vez de solo el guion.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un THEN que solo se ve en una medida a mano · WHEN el agente cierra la task que lo mide · THEN el fichero de evidencia tiene la línea que nombra el plan, o la task sigue abierta

### 3. La fila de la feature siguió en Next como `⏳` hasta el cierre

- **Qué pasó**: no se corrió `sdd id claim` al arrancar. La fila no pasó a Now como `🔄` en `develop`, y otra sesión podía haberla tomado. Se vio al escribir el cierre.
- **Fuente**: `git show origin/develop:ROADMAP.md` antes del merge: la 0456 en «Next» con `⏳`
- **Dónde en el kit**: `skills/sdd-propose/SKILL.md`, paso 3
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. La rama ya venía creada por el worktree, y el paso que crea la rama es el que lleva la orden. Ningún paso posterior mira el estado de la fila: `sdd-implement` compara la fila con la base, y ahí no había cambio.
- **Coste**: ninguno esta vez
- **Propuesta**: que `sdd task start` de la Task 1 avise si la fila de la feature sigue en `⏳`.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una rama `feature/<id>` con su fila en `⏳` · WHEN se ejecuta `sdd task start <plan> 1` · THEN escribe un aviso con la orden `sdd id claim`

### 4. Un bloque «Capacidades» que se acepta al aprobar y se rechaza al cerrar

- **Qué pasó**: la spec llevaba las tres capacidades modificadas en una sola línea, separadas por `·`. `capability merge` lo aceptó en la pasada de coherencia y en el cierre; `capability check` lo rechazó después.
- **Fuente**: `node dist/cli/bin/sdd.js capability check --path .docs/sdd --artifact <spec.md>` → `spec.md: el delta tiene «cli» y el bloque «Capacidades» no la nombra`
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md`, «1. Coherence pass», «The delta on a copy»
- **Por qué el kit no lo evitó**: ese paso solo pide `capability merge`, y el que valida el bloque es `capability check`.
- **Coste**: menos de 5 minutos en el cierre, sobre una spec ya aprobada
- **Propuesta**: que la pasada corra `capability check` sobre la misma copia, detrás del `merge`.
- **Verificada**: sí — reproducido con las dos órdenes en Git Bash
- **Criterio de aceptación**: GIVEN una spec con dos capacidades en una línea del bloque · WHEN el agente hace la pasada de coherencia · THEN lo corrige antes de presentar la spec

### 5. En Claude Code, `ruling-guard` no ve un `Ruling:` escrito con redirección

- **Qué pasó**: `echo '… Ruling: …' >> progress.md` por Bash no dispara el hook. Es anterior a esta feature.
- **Fuente**: `research.md` §3 y la decisión 13 de la spec de la 0456
- **Dónde en el kit**: `hooks/hooks.json`, el filtro `if` de `PreToolUse`
- **Por qué el kit no lo evitó**: el filtro mira la orden y no la redirección
- **Coste**: ninguno en esta sesión
- **Propuesta**: ampliar el filtro a la redirección, o dejar escrito que solo cubre `sdd ledger ruling` y las herramientas de edición
- **Verificada**: sí — medido con `probe/claude.mjs` de la 0456; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN una sesión de Claude Code con el kit · WHEN una orden de Bash añade `Ruling:` a `progress.md` con `>>` · THEN corre `ruling-guard`

### 6. Una sesión de Codex reanudada tras actualizar tiene una ruta de la CLI que ya no existe

- **Qué pasó**: el contexto lleva la ruta de la versión instalada, la actualización borra esa carpeta y el hook calla con `resume`. Lo encontró el eje Arquitectura leyendo el código; no se ha reproducido.
- **Fuente**: `cli/bin/session-start.js` y `out/cx-update.txt` de la 0456
- **Dónde en el kit**: `cli/bin/session-start.js`, `codexOutput`
- **Por qué el kit no lo evitó**: la spec aprobada fija que `resume` no escribe nada, igual que en Claude Code
- **Coste**: ninguno; el README pide no reanudar tras actualizar
- **Propuesta**: que con `resume` responda solo con el texto de la CLI
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una sesión de Codex abierta con la 3.2.1 y el kit actualizado a la 3.3.0 · WHEN se reanuda · THEN el contexto lleva la ruta de la 3.3.0

## Lo que hice por iniciativa propia

- Una sesión interactiva de Codex con `tmux` y un modelo falso en un contenedor. Midió lo que el plan daba por no observable: la aprobación del hook y si el usuario ve los avisos. También probó que una frase del README podía aprobar hooks ajenos.

## Funcionó, no tocar

- La re-revisión única: encontró que `t` en la lista de `/hooks` aprueba todos los hooks pendientes, un error que metió la propia pasada de arreglos.
- El contraste de «A red suite»: separó en un paso un timeout de la máquina de un rojo de la rama.
- `sdd merge --sync` juntó el roadmap y el registro de estimación sin conflicto a mano.

## Menores

- `codex plugin add` falló 1 vez de 10 en Windows con «Access is denied. (os error 5)», y el guion de medida siguió sin el kit: 6 sesiones descartadas. Causa sin confirmar — no localizado
- `npm i` en una carpeta del scratchpad sin `package.json` escribió en el de la raíz del worktree; se deshizo antes de commitear — no localizado
- El test de `run.test.ts` que lista procesos agotó sus 30 s en el gate, con tres revisores en marcha; ya tiene fila en «Por triar» — `skills/sdd-validate/SKILL.md`, «Order»
