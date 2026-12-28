---
kit_version: 3.3.0
lane: feature
id: 20261228-113524-feature-0473-sync-with-unrelated-changes
task: 0473
mode: lite
date: 2026-12-28
---

# Ticket para el kit — feature 0473: los dos revisores en paralelo se borraron los experimentos, y el merge del cierre deshace con `--hard` aunque no haya empezado

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-parallel-agents`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: CLI en TypeScript y plugin de skills
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6, claude-sonnet-5-6 y claude-haiku-5-5
- Coste en reloj: 1,14 h frente a 1,2 h estimadas, spec incluida (-5 %)
- Coste en tokens: 15.298.909 del hilo y 4.293.992 de subagentes; 12,70 $, medidos antes del commit de cierre

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Dos revisores en paralelo comparten scratchpad, y uno borró los repos de prueba del otro

- **Qué pasó**: el eje Código limpió con `rm -rf ./exp` una carpeta del scratchpad de la sesión que también usaba el eje Spec. Al eje Spec le desaparecieron varios repos temporales a mitad de las pruebas y, en uno, git pasó a resolver al worktree real de la feature. Comprobó que no había cambiado nada y repitió ese caso con `GIT_CEILING_DIRECTORIES`.
- **Fuente**: los informes de los dos ejes, apartados «Incidencia mía» e «Incidencia de las pruebas»; después, `git status --short` y `git log -1` en el worktree, sin cambios.
- **Dónde en el kit**: `skills/sdd-verify/references/code-reviewer-prompt.md` y `spec-reviewer-prompt.md`, «Read-Only Review»; los encargos los escribe `sdd review brief`
- **Por qué el kit no lo evitó**: la regla protege el checkout, pero no dice dónde experimenta cada revisor. El scratchpad cuelga del worktree, así que un repo de prueba borrado deja a git subiendo hasta el repo de verdad.
- **Coste**: las pruebas repetidas del eje Spec, sin medir. El riesgo es mayor que el coste: una orden de escritura habría caído en la rama.
- **Propuesta**: que cada encargo nombre una carpeta de pruebas propia, `<scratchpad>/review-<eje>-<sha>`, y pida `GIT_CEILING_DIRECTORIES` al crear repos dentro.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final con dos ejes, WHEN `sdd review brief` escribe los encargos, THEN cada uno nombra una carpeta de pruebas distinta y prohíbe borrar fuera de ella.

### 2. El merge del cierre deshace con `reset --hard` aunque git no haya empezado el merge

- **Qué pasó**: la re-revisión reprodujo la pérdida en `mergeAndClean`, donde la metió la pasada de arreglos de la 0473: alguien edita un fichero en el checkout de `develop` durante el fetch, git se niega a empezar y el `--hard` borra la edición. Ahí quedó arreglado. Los `catch` de `cli/src/merge/run.ts` hacen el mismo `--hard` desde antes.
- **Fuente**: el informe de la re-revisión de la 0473, «New Breakage in the Fix Diff» y «Out-of-Scope Observations»; `cli/src/merge/run.ts`.
- **Dónde en el kit**: `cli/src/merge/run.ts`, los tres `catch` que deshacen el merge
- **Por qué el kit no lo evitó**: la comprobación de «destino limpio» corre antes del fetch, y al deshacer nadie mira si hay algo que deshacer. La spec de la 0473 dejaba fuera el merge al destino.
- **Coste**: ninguno observado en `run.ts`; la ventana es lo que duran el fetch y el merge.
- **Propuesta**: deshacer solo si `HEAD` cambió o hay `MERGE_HEAD`.
- **Verificada**: sin verificar en `run.ts`, solo leído; en `mergeAndClean`, sí, con un test que fallaba antes del arreglo
- **Criterio de aceptación**: GIVEN `develop` sacada y un fichero que la rama cambia, editado sin commitear después de la comprobación, WHEN `sdd merge` falla porque git no empieza, THEN sale con 1 y la edición sigue ahí.

### 3. La limpieza de filas repetidas no lee el registro de la rama destino en un proyecto en una subcarpeta

- **Qué pasó**: `linesAt` pide `git show <rev>:CHANGELOG.md`, que git resuelve desde la raíz del repo y no desde el proyecto. En una subcarpeta lee otro fichero o ninguno, así que una fila que ya estaba repetida en `develop` se trataría como nueva y se quitaría.
- **Fuente**: `cli/src/merge/cleanup.ts`, `linesAt`; en un repo con `f.md` y `sub/f.md`, `git show HEAD:f.md` desde `sub` devuelve el de la raíz.
- **Dónde en el kit**: `cli/src/merge/cleanup.ts`, `linesAt`
- **Por qué el kit no lo evitó**: los tests de la limpieza usan el proyecto en la raíz.
- **Coste**: ninguno observado.
- **Propuesta**: `git show <rev>:./<fichero>`.
- **Verificada**: la resolución de la ruta, sí; que se quite la fila, sin verificar
- **Criterio de aceptación**: GIVEN un proyecto en `sub/` cuyo `CHANGELOG.md` ya tiene una fila repetida en `develop`, WHEN corre `sdd merge --sync`, THEN la fila no se toca.

## Lo que hice por iniciativa propia

- Recorrer los casos del arreglo con la CLI construida, con un script único sobre repos desechables. Funcionó.

## Funcionó, no tocar

- La re-revisión única con opus encontró una pérdida de datos que había metido la pasada de arreglos, con toda la suite en verde.
- Los dos ejes, por separado, reprodujeron el mismo fallo del proyecto en una subcarpeta.
