---
kit_version: 3.3.1
lane: feature
id: 20261229-130307-feature-0486-fix-findings-during-gate
task: 0486
mode: spike
date: 2026-12-29
---

# Ticket para el kit — feature 0486: medir en transcripts vuelve a perder los avisos de segundo plano

## Contexto

- Carril y modo: feature, modo spike
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-validate, sdd-verify, sdd-archive, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6, effort high (2 despachos)
- Coste en reloj: 0,44 h al cerrar, frente a 0,9 h estimadas (implementación y revisión)
- Coste en tokens: 11,7 M del hilo y 3,0 M de subagentes, 12,08 $ al cerrar

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Cada spike de medida reescribe su lector de transcripts y repite el mismo fallo con los avisos

- **Qué pasó**: `worktree-cost.mjs` medía cuánto tarda una orden. Filtraba las líneas por `tool_`, y los avisos de segundo plano llevan `tool-use-id` y `toolu_`: los perdía todos. También dio por terminada una orden que pasó sola a segundo plano y contó como buenos dos fallos tapados por `| tail`. La mediana salía 1,0 min y es 1,6. Lo vio la revisión final. El arreglo no miraba el `<status>` del aviso, y otro fallo entró como bueno: lo vio la re-revisión.
- **Fuente**: `git show a94c8ac5f` y `git show 8c268f066`, `worktree-cost.mjs` y `out/worktree-cost.md`. Es el tercer caso de la familia: §1 del ticket de la 0474 (el reloj descartaba los `queued_command`) y §1 del de la 0463 (el sondeo en segundo plano).
- **Dónde en el kit**: `cli/src/session/`. No exporta una función que dé el principio, el fin y el resultado de cada orden. `timeline.mjs` de la 0486 y `orders.mjs` de la 0463 escriben cada uno la suya.
- **Por qué el kit no lo evitó**: no hay pieza que reutilizar, y ningún documento dice que un aviso puede llegar como adjunto, sin `is_error` o con `failed`.
- **Coste**: un Important de la revisión, un Minor de la re-revisión y un commit sin revisar. Los minutos, sin respaldo.
- **Propuesta**: una función en `cli/src/session/` que dé, por orden, inicio, fin y resultado (bien, fallo, sin terminar), con los avisos dentro, y que los próximos spikes la importen.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un transcript con una orden normal, una en segundo plano avisada en un mensaje, otra avisada en un adjunto `queued_command` y otra avisada con `failed` WHEN se piden sus órdenes THEN las tres primeras dan su fin real AND la cuarta sale como fallo.

### 2. La spec definió un extremo que los datos no permitían calcular, y se vio en la revisión final

- **Qué pasó**: el extremo que decidía el veredicto contaba «solo los hallazgos que se comprueban sin la aplicación». En tres de las ocho pasadas, una misma orden arregla hallazgos de los dos tipos y no se pueden separar. El script sumó la orden entera sin decirlo. La mediana está entre 0,4 y 2,1 min; el veredicto no cambia.
- **Fuente**: decisión 4 de la `spec.md` de la 0486 y `research.md` §3.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, forma spike, «Objetivos».
- **Por qué el kit no lo evitó**: la forma spike no pide comprobar en un caso que la medida se puede sacar de sus datos. Es la misma sección del §2 del ticket de la 0463.
- **Coste**: un Important del eje Spec.
- **Propuesta**: que la ayuda de «Objetivos» pida probar la definición en un caso real antes de aprobarla. Se junta con el §2 de la 0463.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un spike cuya medida separa dos tipos de trabajo que sus datos mezclan WHEN el agente escribe la spec THEN la spec dice que no se pueden separar y qué se cuenta entonces.

## Lo que hice por iniciativa propia

- Una tabla de sensibilidad en la research: qué daría el veredicto con otras definiciones. Enseñó que el tiempo está en las comprobaciones, no en editar.

## Funcionó, no tocar

- La revisión final del eje Spec rehízo las cuentas desde los transcripts, y así encontró los dos hallazgos.
- `sdd review brief` repitió solo un `git worktree add` que falló.
