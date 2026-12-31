---
kit_version: 3.3.2
lane: feature
id: 20261230-195757-feature-1257-character-authorship
task: "1257"
mode: full
date: 2026-12-30
---

<!-- markdownlint-disable MD013 -->

# Ticket para el kit — feature 1257: un tope medido con datos que no se parecen a los reales llega aprobado a la spec

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-roadmap, sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, .NET y React con PostgreSQL y un motor de edición en JavaScript, repositorio grande, dos o tres personas
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 y claude-sonnet-5-6
- Coste en reloj: 5,26 h de esfuerzo real frente a 5 h estimadas de implementación (+5 %)
- Coste en tokens: 113.586.995 del hilo y 21.420.695 de 6 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un tope de la spec se da por medido aunque la medida use datos que no se parecen a los reales

- **Qué pasó**: la spec fijó «no más bytes que hoy» para una operación, y las medidas daban lo mismo antes y después. El banco no ponía usuario, así que lo nuevo no se escribía. Con un usuario de identificador corto salían 40 y 44 bytes más, y con identificadores de la longitud real, 128. El tope aprobado no se cumplía y hubo que enmendar la spec tras la revisión final.
- **Fuente**: `spec.md` de la feature, «Enmiendas»; el ledger del plan, líneas `Final:` de esa medida
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md`, «Coherence pass», que pide ejecutar cada cuenta que fija la spec
- **Por qué el kit no lo evitó**: pide ejecutar la cuenta o marcarla `sin medir`, pero no que la medida ejercite lo que cambia ni que sus datos tengan la forma de los reales
- **Coste**: una enmienda, una parada más del dev-lead y tres medidas de la misma cifra; en horas, sin respaldo
- **Propuesta**: que un tope de la spec diga con qué datos se midió y qué cifra sale al quitar lo nuevo; si las dos coinciden, la medida no prueba nada y va a ✋ como `sin medir`
- **Verificada**: sí — contrastado con `skills/sdd-spec-approval/SKILL.md`, «Coherence pass», que no nombra los datos de la medida
- **Criterio de aceptación**: GIVEN una spec con un tope de tamaño cuyo banco no usa el dato que la feature añade, WHEN corre la pasada de coherencia, THEN el tope sale marcado `sin medir` y el dev-lead lo ve antes de aprobar

### 2. Una pregunta hecha con trabajo todavía en marcha no se ve como parada

- **Qué pasó**: la decisión que dejó la revisión final se preguntó mientras seguían pendientes medidas y recorridos en segundo plano. El dev-lead no la contestó: escribió que no sabía si la sesión se había parado y pidió seguir. La misma pregunta, repetida sola y con todo acabado, tuvo respuesta en el turno siguiente.
- **Fuente**: los dos mensajes del dev-lead en la sesión
- **Dónde en el kit**: `skills/sdd-validate/references/validation-modes.md:5`, «A decision the final review left to the user is asked alone, in its own turn, before the validation»
- **Por qué el kit no lo evitó**: la regla existía y no se cumplió. Dice que vaya sola, pero no que antes acabe lo que está en segundo plano, ni que el mensaje diga que la sesión espera
- **Coste**: un turno del dev-lead y la decisión retrasada hasta acabar los recorridos; en horas, sin respaldo
- **Propuesta**: que la regla añada que se pregunta con lo que corre en segundo plano ya acabado, y que el mensaje empiece por si la sesión está parada
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final que deja una decisión y una medida en segundo plano, WHEN la sesión pregunta, THEN la medida ha acabado y la primera línea dice que la sesión espera esa respuesta

## Lo que hice por iniciativa propia

- Medir alternando la base y la rama en el mismo proceso, con la base repetida como control: con el equipo cargado, las pasadas sueltas variaban un 25 % y así el control se quedó en un 1,3 %.
- Turnarse con las demás sesiones del equipo para medir y para la gate.

## Funcionó, no tocar

- La re-revisión única con el modelo más capaz confirmó los arreglos y encontró un fallo que ya estaba en la base.
- La copia de los tests RED y el ledger, que aguantaron cinco compactaciones.

## Menores

- Si el proyecto integra la base antes de la gate, el cierre nunca se puede juntar en un commit, porque el rango lleva un merge: la guarda lo cubre, pero el paso 5 lo pide como norma — `skills/sdd-archive/SKILL.md` paso 5
