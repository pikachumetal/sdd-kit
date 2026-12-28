---
kit_version: 3.3.0
lane: patch
id: 20261228-122929-patch-0477-merge-undo-keeps-edits
task: 0477
mode:
date: 2026-12-28
---

# Ticket para el kit — patch 0477: el arreglo de una pérdida de datos se queda sin test, y el aviso de merge sin deshacer no dice en qué rama

## Contexto

- Carril y modo: patch
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: CLI en TypeScript y plugin de skills
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-sonnet-5-6
- Coste en reloj: 0,48 h frente a 0,5 h estimadas, medido antes del commit de cierre
- Coste en tokens: 5.497.037 del hilo y 1.542.141 de un subagente; 4,49 $, medidos antes del commit de cierre

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Con el carril en la petición no hay ocasión de aprobar la fila del camino crítico, y el test se borra

- **Qué pasó**: la petición traía «carril patch», así que no hubo pregunta de carril. La fila de un test lento solo se aprueba en esa pregunta, y el cierre borró los 14 casos de `merge/undo.slow.test.ts`. La base queda sin ningún test de que deshacer un merge conserve las ediciones, aunque el fallo cumple el criterio A de la lista (pérdida de trabajo).
- **Fuente**: `moon run kit:critical-path` → 11 líneas `fuera: merge/undo.slow.test.ts › …`; los tests están en `32d6f19bd`.
- **Dónde en el kit**: `skills/sdd-propose/references/patch-lane.md`, «The row of a slow test» («Without a lane question there's no row»)
- **Por qué el kit no lo evitó**: es lo que manda la regla. La sesión no propone la fila porque no tiene dónde preguntarla.
- **Coste**: ninguno en reloj. La 0473 ya arregló una pérdida igual en `--sync`, y al cerrar esta sesión la base no tenía ningún test suyo que la cubriera al cambiar esa misma ruta: hubo que escribir dos casos de guarda.
- **Propuesta**: que el prompt que da `sdd-roadmap` para una fila de carril patch lleve la fila del test lento cuando la cumple, para que el dev-lead la apruebe al lanzarlo. Para este caso, decidir si entra en la lista el primer test de `32d6f19bd` («editado durante el fetch…»).
- **Verificada**: sí — contrastado con `skills/sdd-propose/references/patch-lane.md`; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN una fila de carril patch cuyo test es de una suite del camino crítico y cumple un criterio, WHEN el dev-lead pide su prompt, THEN el prompt lleva la fila entera para que la apruebe o la quite.

### 2. El aviso de un merge que no se pudo deshacer no dice en qué rama ni en qué checkout

- **Qué pasó**: si deshacer perdería una edición, `sdd merge` no lo fuerza y añade `base: el merge no se pudo deshacer sin perder cambios; la rama estaba en <hash>`. En un hotfix que falla en las dos ramas salen dos líneas iguales, sin nombrar `main` ni `develop`. La persona tiene que deducir dónde está el merge a medias.
- **Fuente**: revisión del patch 0477, tercer Important; `cli/src/merge/steps.ts`, `undoMerge`.
- **Dónde en el kit**: `cli/src/merge/steps.ts`, `undoMerge`; el texto está en `.docs/sdd/capabilities/closing-merge.md`
- **Por qué el kit no lo evitó**: el texto nació en la 0473 para `--sync`, donde solo hay una rama. El patch no lo cambió porque elegir un texto visible no cabe en su carril.
- **Coste**: ninguno observado.
- **Propuesta**: que el aviso nombre la rama y la ruta del checkout; el texto lo fija el dev-lead.
- **Verificada**: sí — reproducido con un test que edita el mismo fichero en los dos checkouts durante un `pre-push` que rechaza
- **Criterio de aceptación**: GIVEN un hotfix con `main` y `develop` sacadas y el mismo fichero editado en las dos durante el push, WHEN el push se rechaza, THEN sale con 1 y cada aviso nombra su rama y su ruta.

## Lo que hice por iniciativa propia

- Probar también los casos vecinos (edición con el merge ya hecho, en el índice, y en la vuelta del hotfix) antes de arreglar. Funcionó: la propuesta de «no deshacer si git no empezó» no bastaba.
- Tras el `--sync`, volver a correr los tests ya borrados, porque la 0478 había cambiado el mismo fichero. En verde.

## Funcionó, no tocar

- El revisor único en Sonnet del carril patch encontró otra ruta que perdía ediciones (`git merge --abort` con el índice tocado durante un hook) y un aviso que faltaba, con todos los tests en verde.

## Menores

- Dos ficheros de código escritos con un heredoc, y el hook los paró: la regla existía y no la apliqué — `.docs/sdd/steering/operations.md`
- La lista de los tests de feature se pasó una vez entera en serie, 2 min 10 s para un fichero — `tests/critical-path/check.ts`
