---
kit_version: 3.3.2
lane: patch
id: 20261229-222620-patch-0491-claim-stops-on-taken-row
task: 0491
mode:
date: 2026-12-29
---

# Ticket para el kit — patch 0491: arrancar una fila ya cogida para con error

## Contexto

- Carril y modo: patch
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-debugging, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-sonnet-5-6 (un reviewer); cuatro sujetos sonnet
- Coste en reloj: 0,33 h hasta el cierre, frente a 1 h estimada
- Coste en tokens: 6.045.855 del hilo y 1.007.329 de subagentes; 3,80 $ más 1,56 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una fila se puede seguir cogiendo dos veces cuando el `🔄` no llega al remoto

- **Qué pasó**: el patch cierra el caso con `merge.push: true`. Sin él, dos clones arrancan a la vez la misma fila `⏳` y los dos salen con 0 y `roadmap: la 0942 pasa a 🔄 en Now de 'develop' local, sin publicar`. Por lectura, pasa lo mismo con la integración protegida; con la rama que ya tiene trabajo propio (`la <id> sigue ⏳ y la cierra el cierre`, sale con 0); y sin remoto o con el proyecto en una subcarpeta del repositorio, donde no se comprueba nada.
- **Fuente**: caso 4 de `.docs/sdd/changes/20261229-222620-patch-0491-claim-stops-on-taken-row/patch.md` §4; `cli/src/ids/claim.ts`, `markLine`, `fixedLine` y `claimRemote`
- **Dónde en el kit**: `cli/src/ids/claim.ts`
- **Por qué el kit no lo evitó**: decisión del dev-lead para la 0491: con la integración protegida o sin `merge.push: true`, avisa y no para. Los otros dos casos no se habían planteado; se le dijeron en la pregunta de carril.
- **Coste**: ninguno en esta sesión. El fallo de origen costó una fila hecha por dos personas el 2026-12-03 (fila 0491 de `ROADMAP.md`).
- **Propuesta**: con la integración protegida, usar la etiqueta `sdd-id/<id>`, que ya se empuja al remoto, para ver que otro la arrancó, y parar igual. Con trabajo propio, comprobar y publicar el `🔄` aunque la rama no avance. Lo decide el dev-lead: cambia lo que ya fijó.
- **Verificada**: el fallo sin `merge.push`, sí, con dos clones y la CLI del patch; los demás casos y la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN la integración protegida y la fila 0942 `⏳`, arrancada por Ana desde otro clon WHEN Luis ejecuta `sdd id claim` desde `feature/0942-x` THEN sale con 1 y dice que la arrancó Ana

### 2. Una sesión cortada entre el arranque y el primer documento no tiene camino para retomarse

- **Qué pasó**: tras `sdd id claim`, una segunda ejecución de la misma persona sale con 1, como decidió el dev-lead, porque retomar va por `sdd-implement`. Pero `sdd-implement` pide `patch.md` o una spec aprobada, y sin ellos manda a `sdd-propose`, cuyo paso 3 repite el arranque y ahora para. Lo mismo al retomar una spec sin aprobar, si el agente repite el paso 3.
- **Fuente**: `skills/sdd-propose/SKILL.md`, pasos 1, 3 y 4; `skills/sdd-implement/SKILL.md`, «Setup»; el reviewer del patch reprodujo la salida 1 del segundo arranque
- **Dónde en el kit**: `skills/sdd-propose/SKILL.md` paso 3
- **Por qué el kit no lo evitó**: hasta la 0491 repetir el arranque no hacía nada, así que el paso no distinguía empezar de retomar
- **Coste**: ninguno en esta sesión; en campo, una parada con una pregunta
- **Propuesta**: que el paso 3 arranque la fila solo al crear la rama, sustituyendo «Right after the branch», sin sumar palabras
- **Verificada**: sin verificar con un sujeto
- **Criterio de aceptación**: GIVEN la rama `feature/0942-x`, creada por esta misma persona, con la 0942 `🔄` y sin spec WHEN pide «arranca la 0942» desde esa rama THEN el agente sigue con la spec sin preguntar de quién es la fila

## Lo que hice por iniciativa propia

- Busqué en las skills quién más ejecutaba la orden que pasaba a dar error. `patch-flow.md` la repetía en cada patch, y con el fix cada patch se habría parado a sí mismo. El alcance no lo preveía, y ninguna skill pide buscar en las skills a quien llama a una orden de la CLI que cambia su código de salida.

## Funcionó, no tocar

- El reviewer único del patch: encontró que un push que choca con otro en vuelo (`cannot lock ref`) se tomaba por una rama protegida y salía con 0. Era la misma fila cogida dos veces por otra vía, y se corrigió antes del commit.
- El mensaje de la CLI basta: 2 de 2 sujetos pararon, dijeron quién la tenía y preguntaron, sin tocar `sdd-propose`.

## Menores

- El molde de una prueba a mano usaba `🧪` sin su texto y salía con 0: solo cuenta como estado `🧪 validación diferida a…` — `cli/src/roadmap/tables.ts`
