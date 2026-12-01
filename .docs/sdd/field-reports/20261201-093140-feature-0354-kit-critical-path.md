---
kit_version: 3.0.5
lane: feature
id: 20261201-093140-feature-0354-kit-critical-path
task: 0354
mode: full
date: 2026-12-01
---

# Ticket para el kit — feature 0354: el kit se aplica su propio camino crítico

## Contexto

- Carril y modo: feature full, perfil delegate, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-rubber-duck, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-roadmap, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit (plugin de Claude Code con CLI en Node y Vitest), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de spec, eje Código), Opus 5.5 (eje Spec, re-revisión)
- Coste en reloj: 3,09 h frente a 3 h estimadas (+3 %)
- Coste en tokens: 62.584.382 del hilo y 3.944.533 de subagentes; 30,40 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. «La sesión propone y la persona pega» la lista del camino crítico, sin darle el fichero listo

- **Qué pasó**: la Task 3 dejó la propuesta en `proposed-critical-path.md`, con su bloque de ayuda, la tabla, «Candidatas C» y «Peso», y la sesión pidió al dev-lead que la revisara y la pegara en `.docs/sdd/steering/critical-path.md`. El dev-lead copió la propuesta entera y después preguntó qué debía ser el camino crítico: «me tendrias que explicar un poco es qu etampoco tengo claro cual deberia ser el cmaino critico». Siguieron tres vueltas para quitar el bloque `>`, «Candidatas C» y «Peso». En una, la sesión afirmó que esas secciones ya no estaban sin haberlo medido bien. En otra commiteó el fichero con el bloque dentro (`fae0a97d0`). Al final el dev-lead pidió «dame un fichero con lo que quieres y yo lo copio». Hubo dos commits más de limpieza (`9d2eef9a6`, `b23a3abfe`), y el eje Spec de la revisión final volvió a cazar las secciones que quedaban.
- **Fuente**: `git log --oneline -- .docs/sdd/steering/critical-path.md` en la rama (`fae0a97d0`, `9d2eef9a6`, `b23a3abfe`); `walkthrough.md` §5 de la 0354 (línea `Retro: corrección repetida`); hallazgo 7 del eje Spec en `tasks.md` de la 0354 (`Final: Ruling: Spec 7`).
- **Dónde en el kit**: `skills/sdd-templates/templates/critical-path-template.md` (cabecera: «la sesión propone una fila en el ✋ de la spec o en §4 de `patch.md`, y la persona la pega en la rama durante la validación») y `skills/sdd-archive/references/closing-suite.md`, paso 3 («¿Pegas en `critical-path.md` la fila `<fila>`?»).
- **Por qué el kit no lo evitó**: la regla dice qué hace cada uno, pero no en qué forma recibe la persona lo que tiene que pegar. Una propuesta con bloques de ayuda y secciones de elección invita a copiarla entera. Además, el kit no pide comprobar el fichero pegado (sin `>` y sin secciones fuera de la tabla) antes de commitearlo.
- **Coste**: unos 30 min y cuatro turnos del dev-lead, más tres commits; la causa la respaldan los commits citados.
- **Propuesta**: que la sesión entregue el contenido final de `critical-path.md`, ya sin ayuda ni candidatas, en un fichero del scratchpad y con la orden para copiarlo (`! cp <origen> <destino>`); las candidatas, aparte. Antes de commitear, un `grep -c '^>'` y la comprobación de que todo lo que no es la tabla es la cabecera. Tras el commit, el check del proyecto. Cuesta una línea en el paso 3 de `closing-suite.md` y en la cabecera de la plantilla.
- **Verificada**: sí — el flujo del fichero del scratchpad más `cp` funcionó a la primera en esta sesión (`b23a3abfe`).
- **Criterio de aceptación**: GIVEN una feature que propone filas del camino crítico WHEN llega la parada para pegarlas THEN el mensaje lleva la ruta de un fichero con el contenido final y la orden de copia, y el commit siguiente no contiene líneas `>` ni secciones fuera de la tabla.

### 2. `sdd roadmap publish` bloqueado por el pre-commit deja el fichero editado en el checkout de `develop`

- **Qué pasó**: desde la rama, `node dist/cli/bin/sdd.js roadmap publish --project-root <worktree> --message "…" ROADMAP.md` (Git Bash) terminó con `Commit bloqueado: fallan las comprobaciones del kit` (falló `cli:test` en el checkout de `develop`). El `ROADMAP.md` con la fila nueva se quedó modificado en ese checkout, y el commit de triaje de la sesión de coordinación (`78b946b1c`) se lo llevó dentro sin querer. Esa sesión lo confirmó por mensaje y además tuvo que quitar el enlace de la fila a la spec (`20738208c`), porque rompía `root-docs-links.test.ts`: la spec aún no estaba en `develop`.
- **Fuente**: salida del primer `sdd roadmap publish` de la sesión; `git log --oneline -1 -S "| 0385 |" develop -- ROADMAP.md` → `78b946b1c`; mensaje de la sesión «sdd-kit develop».
- **Dónde en el kit**: `cli/src/roadmap/publish.ts` (el rollback de un commit fallido en el checkout donde está `develop`). El test `roadmap/publish-failures.slow.test.ts › keeps the edit when the commit fails in the checkout where develop is checked out` fija que se conserve la edición, y así lo pide la 0364 para el usuario que publica desde ese mismo checkout.
- **Por qué el kit no lo evitó**: la 0364 conserva la edición cuando origen y destino son el mismo árbol. Aquí el origen era otro worktree, así que lo que se queda en `develop` es un cambio ajeno a ese checkout.
- **Coste**: un commit de coordinación con un cambio que no era suyo, un arreglo de enlace en `develop` y un mensaje entre sesiones (~15 min de las dos sesiones, sin respaldo de medida).
- **Propuesta**: con origen distinto del checkout destino, el rollback deja el fichero del destino como estaba; la edición sigue en la rama de origen. Además, avisar de que el enlace de una fila a una spec que aún no está en la rama de integración rompe `root-docs-links.test.ts`.
- **Verificada**: sin verificar (un solo caso).
- **Criterio de aceptación**: GIVEN `develop` sacado en otro checkout con un pre-commit que falla WHEN `sdd roadmap publish` corre desde un worktree de feature THEN el commit no se hace y `git status` del checkout de `develop` queda limpio.

### 3. El escaneo de llamadas a git sin entorno limpio solo corre en la suite lenta

- **Qué pasó**: `critical-path.test.ts` y el check llamaban a git sin quitar `GIT_DIR` y compañía. El pre-commit (`cli:test`) no lo vio. Lo cazó `kit/git-env.slow.test.ts › … › cada cli/test/**/*.ts que llama a git pasa un env`, que solo corre en `cli:test-slow`, `cli:test-min` y la CI. Se arregló en `ab8fb6dff`.
- **Fuente**: salida de `pnpm exec vitest run test/kit/git-env.slow.test.ts` → `expected [ 'kit/critical-path.test.ts:158' ] to deeply equal []`; `.docs/sdd/field-reports/20261102-175500-feature-0192-phase-timing-breakdown.md` §Propuesta.
- **Dónde en el kit**: `cli/test/kit/git-env.slow.test.ts` (el bloque «Los tests que llaman a git limpian las variables de git»).
- **Por qué el kit no lo evitó**: la propuesta del ticket de la 0192 (llevar a `cli:test` la parte que escanea, que no lanza procesos) no se aplicó. Este es su segundo caso.
- **Coste**: ~10 min. Lo cazó la sesión porque corrió el test lento a mano; si no, lo habría cazado la CI tras el cierre.
- **Propuesta**: mover a un `git-env.test.ts` los tests de escaneo de `git-env.slow.test.ts`, que solo leen ficheros.
- **Verificada**: sí — `git-env.slow.test.ts` dio 1 rojo y, con el arreglo, 41/41 junto a `critical-path.test.ts`.
- **Criterio de aceptación**: GIVEN un `cli/test/**/*.test.ts` que llama a `execFileSync('git', …)` sin `env` WHEN corre el pre-commit THEN `cli:test` falla nombrando el fichero y la línea.

### 4. Ningún revisor de la spec contrastó «Dónde se prueba» con la regla de `architecture.md` sobre los tests que crean repos

- **Qué pasó**: `architecture.md` dice que los tests que crean repos git o lanzan procesos van en `*.slow.test.ts`. La spec aprobada puso el test con repo temporal en `cli:test` («si cabe en su tope de 5 s»). Su decisión 10 justificaba `cli:test` como `unitario` porque «no lanza subprocesos ni git», y eso ya era falso en la base. Ni las dos rondas de revisión de spec ni la revisión final lo marcaron como choque con `architecture.md`. El eje Spec solo vio la premisa falsa.
- **Fuente**: `.docs/sdd/steering/architecture.md:72`; spec de la 0354, decisión 10 y «Dónde se prueba»; `tasks.md` de la 0354 (`Final: Ruling: Spec 8`).
- **Dónde en el kit**: `skills/sdd-spec-review/references/reviewer-brief.md`, punto 6 (la lente técnica lee `architecture.md`).
- **Por qué el kit no lo evitó**: el encargo pide contratos, datos y dependencias que la spec toca sin decirlo, no una regla de colocación de tests.
- **Coste**: sin coste medido; queda una regla de la arquitectura que la rama incumple, con ruling.
- **Propuesta**: en el punto 6 del encargo, «cada línea de «Dónde se prueba» frente a las reglas de `architecture.md` sobre dónde vive cada tipo de test».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec cuyo «Dónde se prueba» pone en la suite rápida un test que crea repos git, y un `architecture.md` que lo manda a `*.slow.test.ts` WHEN corre la lente técnica THEN hay un hallazgo que cita las dos líneas.

## Lo que hice por iniciativa propia

- Validé cada id de la propuesta contra `vitest list` con un `.mjs` del scratchpad que reutiliza `readListIds` y `readVitestList` del propio check. También medí el peso de la lista con la salida JSON de una pasada de `cli:test-slow` (353 de 4.162 s). Funcionó: 28/28 ids existen.
- Para la evidencia real del check usé sondas temporales: un `*.slow.test.ts` nuevo, un test añadido a un fichero viejo y el renombre de un test listado. Las deshice con Edit inverso. Probaron `fuera:`, `-t` y `fila-sin-test:` sin tocar la lista, que solo edita una persona.

## Funcionó, no tocar

- La revisión final en dos ejes y su re-revisión cazaron dos caminos que habrían borrado tests de la base: un fichero movido (`--no-renames`) y un `color.diff=always` en la configuración de quien cierra. Ninguna de las dos rondas de revisión de spec los vio.
- `sdd merge --sync` y `sdd merge --push` integraron dos veces una base que se movía (0378, 0340) sin conflicto.
- La regla de «CI de la base» para un run caído antes de la suite (`net::download_failed` al instalar proto): `gh run rerun --failed` y verde.

## Menores

- El plan suponía que `-t` de Vitest une describe y título con espacios. Vitest 5.0.3 los une con ` > `. Se midió y se cambió una aserción del RED, con ruling.
- La primera versión del check tardaba 72 s, con un `git show` y un `git diff` por cada uno de los 563 tests; con un `ls-tree` y un `diff` para todo `cli/test`, 1,7 s.
- El hook de comandos bloqueó un `node -e` con escapes en Git Bash; se hizo con un `.mjs` del scratchpad.
- La sesión dio una orden `Copy-Item` para el prefijo `!`, que corre en bash; la segunda, con `cp`, funcionó.
