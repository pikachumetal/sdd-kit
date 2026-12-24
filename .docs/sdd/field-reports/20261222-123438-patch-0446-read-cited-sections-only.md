---
kit_version: 3.2.1
lane: patch
id: 20261222-123438-patch-0446-read-cited-sections-only
task: 0446
mode:
date: 2026-12-22
---

# Ticket para el kit — patch 0446: la cabecera nueva de las lecturas sale sin efecto probado

## Contexto

- Carril y modo: patch
- Skills del kit usadas: sdd-propose, sdd-worktrees, sdd-implement, sdd-debugging (cargada de más), sdd-validate, sdd-archive, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: Sonnet 5.6
- Modelos de los subagentes: un revisor Sonnet, effort medium
- Coste en reloj: 0,49 h frente a 0,4 h estimadas
- Coste en tokens: 13.326.109 del hilo y 533.635 del revisor; 2,06 $ en 8 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un sujeto fresco no reproduce la lectura entera que sí pasa en campo

- **Qué pasó**: el escenario `ls1` con la plantilla anterior salió limpio 5 de 5: leyó solo las secciones citadas. En campo, las sesiones de la 0405 y la 0441, cuyo prompt citaba secciones de una research ajena, la leyeron entera con `Read`. La cabecera nueva entra con un GREEN que solo es control. Tampoco está comprobado que la cabecera cambie la conducta en una sesión larga.
- **Fuente**: `patch.md` §2 y §4 de la 0446 (ids de sesión y líneas) y sus salidas en `out/`.
- **Dónde en el kit**: `skills/sdd-templates/templates/launch-prompt-template.md`, bloque «Antes de diseñar, lee solo estas secciones:»; `tests/batteries/sdd-propose/`, `ls1`.
- **Por qué el kit no lo evitó**: `operations.md` ya avisa de que un baseline limpio no reproduce fallos de sesiones largas. No hay forma barata de medirlos.
- **Coste**: 2,06 $ en sujetos que no distinguen la plantilla anterior de la nueva.
- **Propuesta**: comprobar en el próximo arranque cuyo prompt cite secciones de otra feature qué `Read` hace el hilo sobre ese fichero. Si lo lee entero, la cabecera no basta.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un arranque real con la cabecera nueva y una sección citada de otra feature, WHEN el hilo lee ese artefacto, THEN sus `Read` llevan `offset` y `limit`.

## Lo que hice por iniciativa propia

- Antes de cerrar con el RED limpio, busqué en los transcripts de campo cómo se habían leído los artefactos citados. Cambió la decisión: la propuesta del prompt era no tocar la plantilla.

## Menores

- `sdd merge --sync` dejó `ROADMAP.md` en conflicto con filas que cada lado cambiaba por separado; la base además había intercambiado dos filas. La receta dice que une los registros por id — `skills/sdd-archive/references/merge-recipe.md`, «Integrated base».
- Las primeras filas de rúbrica de `ls1` pasaban en vacío (una) y daban falso positivo (otra); las cazó el revisor del patch — `tests/batteries/sdd-propose/battery.md`.
- Cargué `sdd-debugging` en una petición cerrada, que `patch-flow.md` excluye — `skills/sdd-implement/references/patch-flow.md` paso 1.
- Medí el primer RED con n = 2, el del criterio del prompt, cuando un frente con caso de campo pide n = 3 — `operations.md`, «Una primera tanda limpia».
- Escribí `Validación: agente` en `patch.md` con `validation.mode: field`; la plantilla solo ofrece `dev-lead` o `agente` — `skills/sdd-templates/templates/patch-template.md`.
- El hook rechazó dos órdenes que escribían ficheros con heredoc y `node -e` — no localizado.
