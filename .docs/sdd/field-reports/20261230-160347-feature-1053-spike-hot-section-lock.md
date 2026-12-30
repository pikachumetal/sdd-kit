---
kit_version: 3.3.2
lane: feature
id: 20261230-160347-feature-1053-spike-hot-section-lock
task: "1053"
mode: spike
date: 2026-12-30
---

<!-- markdownlint-disable MD013 -->

# Ticket para el kit — feature 1053: un spike se presenta sin sus conclusiones y mide sin controles

## Contexto

- Carril y modo: feature spike
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, .NET y React con PostgreSQL, repositorio grande, dos o tres personas
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6
- Coste en reloj: 2,07 h de esfuerzo real frente a 12 h estimadas (−83 %)
- Coste en tokens: 50.882.389 del hilo y 2.212.446 de dos despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La evidencia de un spike no pide un control que pueda fallar

- **Qué pasó**: la revisión final dio 5 Important, casi todos de medidas que salían en verde sin probar nada. Un caso daba 5/5 porque la acción nunca tenía efecto, tampoco sin el cambio que se medía. Una comprobación de avisos no podía fallar. La pieza que hacía cumplir el objetivo no se había medido quitándola.
- **Fuente**: `tasks.md` de la feature, línea `Revisión final:`; el ledger del plan, rulings `Final:`
- **Dónde en el kit**: `skills/sdd-templates/templates/plan-template.md:147`, el bloque «Evidencia», y `skills/sdd-validate/SKILL.md`, «A failure goes back», que lista lo que no vale como fila de un spike
- **Por qué el kit no lo evitó**: «Evidencia» pide objetivo, salida en bruto, guion y fila, pero no qué resultado saldría si la respuesta fuera la contraria. En código eso lo da el RED, y un spike no lo tiene
- **Coste**: una task más con cinco casos nuevos, volver a arrancar el entorno y una re-revisión; en horas, sin respaldo
- **Propuesta**: que «Evidencia» lleve un campo «Control», con la misma medida sin la pieza que se prueba y lo que tiene que salir en rojo, y que `sdd-validate` trate como fila que no se sostiene la que no lo tenga
- **Verificada**: sí — contrastado con `skills/sdd-templates/templates/plan-template.md:147`
- **Criterio de aceptación**: GIVEN un spike que mide si una protección evita un borrado, WHEN se escribe su plan, THEN cada task con ese tipo de medida nombra el control sin protección, y WHEN el control no sale en rojo, THEN la fila queda «no medido»

### 2. El mensaje de validación de un spike no lleva el razonamiento

- **Qué pasó**: el mensaje siguió la plantilla, con el párrafo inicial, las tablas de medidas, el coste y las tareas propuestas. El dev-lead no pudo validar y pidió que le explicaran las conclusiones. Hizo falta otro mensaje, con qué se concluye y por qué, y con ese validó.
- **Fuente**: el mensaje del dev-lead en la sesión, posterior al de validación
- **Dónde en el kit**: `skills/sdd-templates/templates/validation-template.md`, que no tiene forma para un spike, y `skills/sdd-validate/SKILL.md`, «Order»
- **Por qué el kit no lo evitó**: la plantilla está pensada para un cambio con guion. En un spike lo que se valida es una respuesta, y ninguna sección pide las conclusiones encadenadas ni la recomendación con su porqué
- **Coste**: una vuelta más del dev-lead
- **Propuesta**: una sección «Conclusiones», solo en spike y antes de las tablas: cada una en llano, con el caso que la prueba y lo que implica, y al final la recomendación y lo que más la debilita
- **Verificada**: sí — contrastado con `skills/sdd-templates/templates/validation-template.md`, que no nombra el modo spike
- **Criterio de aceptación**: GIVEN un spike con sus objetivos medidos, WHEN se presenta la validación, THEN el mensaje dice las conclusiones y por qué se llega a ellas antes de la primera tabla

### 3. Ninguna regla dice dónde vive el prototipo de un spike

- **Qué pasó**: la spec aprobada ponía el prototipo en una rama local que no se fusiona, y el plan pedía que cada cifra saliera de un guion de la carpeta. El guion no funciona sin el prototipo, así que las dos no se podían cumplir a la vez. Se resolvió con un ruling y una pregunta al dev-lead en la validación.
- **Fuente**: spec y plan de la feature; el ruling `Final:` del ledger
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md:55`, «Forma spike»
- **Por qué el kit no lo evitó**: la forma spike no menciona el prototipo, y `sdd-spec-approval` salta el spike en su pasada de coherencia
- **Coste**: un hallazgo de la revisión, un ruling y una decisión más para el dev-lead
- **Propuesta**: que la forma spike diga que lo que hace falta para repetir una medida va con la evidencia, y que solo el cambio de prueba sobre código de producto va en una rama que no se fusiona
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un spike cuyo guion inyecta un prototipo, WHEN se escribe la spec, THEN dice en qué carpeta vive y no contradice la regla de que cada cifra se pueda repetir

## Lo que hice por iniciativa propia

- Leer el informe a medias de otro spike en marcha sobre la misma pieza y pedirle un caso conjunto antes de cerrar. Funcionó: decidió el orden entre las dos tareas y el caso se probó el mismo día.

## Funcionó, no tocar

- La revisión final del eje Spec: encontró los falsos verdes que el hilo no vio en sus propias medidas.
- El ledger tras dos compactaciones: se siguió sin repetir ninguna medida.

## Menores

- Tras cada compactación, `sdd task done` pide un ruling que elija entre Native y SDD, y un spike va siempre en Native — `cli`, verbo `task done`
- `sdd session tokens` avisa de `timing.json fuera del margen` sin decir qué hacer — `cli`, verbo `session tokens`
