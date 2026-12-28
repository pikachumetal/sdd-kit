---
kit_version: 3.1.0
lane: feature
id: 20261211-121500-feature-1084-chart-part-selection-kept
task: 1084
mode: lite
date: 2026-12-11
---

# Ticket para el kit — feature 1084: la sonda del guion no hizo la prueba del dev-lead y la validación salió en rojo

## Contexto

- Carril y modo: feature lite, subida desde patch
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-implement,
  sdd-implement-native, sdd-tdd, sdd-debugging, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-agent-writing,
  sdd-roadmap (interrumpida por el usuario)
- Proyecto: aplicación web con editor de documentos embebido y plugins de sistema, backend .NET, varias personas
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 y Opus 5.5
- Coste en reloj: 10,61 h frente a 3 h estimadas (+254 %)
- Coste en tokens: hilo 118.329.364; subagentes 6.437.135 en 6 despachos; 44,09 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El guion recorrido por la sonda no reproducía la prueba de dos personas del dev-lead

- **Qué pasó**: la sonda que recorrió el guion abría la segunda persona como otra página del mismo usuario y elegía las
  etiquetas de una serie. El dev-lead validó con dos usuarios en dos navegadores eligiendo la serie entera, y la serie
  se soltaba: la reposición devolvía `series` sin el campo que la acompaña. La sonda pasaba 7/7 sobre el mismo código.
- **Fuente**: `tasks.md` de la feature, línea «Validación del dev-lead, 2026-12-11»; commit del arreglo 99b818816.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` paso 2 y `skills/sdd-validate/references/dev-validation.md`.
- **Por qué el kit no lo evitó**: el paso 2 pide recorrer el guion «as the person will walk it», pero no dice que un
  guion de varias personas use identidades distintas ni que la sonda haga la misma variante del gesto que el
  enunciado o el dev-lead nombran; el agente lo resolvió con la variante más fácil.
- **Coste**: un rojo en la validación, un turno de arreglo y una re-revisión (`tasks.md`, tarea 2); horas sin respaldo.
- **Propuesta**: en el paso 2, una línea: «un guion de varias personas se recorre con una identidad por persona, y
  cada paso con la misma parte y el mismo gesto que nombran el enunciado o el dev-lead».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un guion con dos personas en coedición WHEN el agente escribe la sonda del paso 2
  THEN abre una identidad por persona y su paso de elegir usa la parte que nombra el enunciado.

### 2. La sesión de revisión agotó su tope tras la gate y el guion, y la revisión final se hizo en el hilo

- **Qué pasó**: `sdd review session` terminó con exit 1 a los 120 min, después de la gate y del recorrido del guion;
  los pasos 3 en adelante los hizo el hilo.
- **Fuente**: `tasks.md` de la feature, línea «Final: revisión en el hilo — la sesión de revisión pasó de 120 min tras
  la gate y el guion».
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Before step 1» (review session).
- **Por qué el kit no lo evitó**: la gate del proyecto ronda una hora; con el guion, el tope deja la revisión fuera.
- **Coste**: dos horas de sesión sin resultado de revisión (`tasks.md`).
- **Propuesta**: que el tope de la sesión cuente desde el paso 3, o que la sesión arranque la revisión en paralelo a
  la gate.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una gate de 60 min WHEN corre la sesión de revisión THEN la revisión de ejes
  devuelve sus informes.

### 3. El merge de sincronización dejó una importación a una carpeta que la base había renombrado

- **Qué pasó**: la base renombró dos carpetas de plugins con versión; la fusión automática resolvió los ficheros y uno
  quedó importando la carpeta vieja. La regla del cierre no pedía pasar nada; lo cazó una sonda del agente.
- **Fuente**: commit 1a1bfcdc1 («importa de … v28 tras integrar dev»).
- **Dónde en el kit**: `skills/sdd-archive/references/closing-suite.md`, «After the sync merge».
- **Por qué el kit no lo evitó**: decide qué correr por las tareas de la gate en los dos diffs; un renombrado de
  carpeta importada no lo detecta.
- **Coste**: un commit y una comprobación en el editor (unos 15 min).
- **Propuesta**: si la base renombra o borra rutas que la rama importa (`git diff --name-status -M` contra los imports
  de la rama), correr los tests de la rama.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una base que renombra `a-v1/` a `a-v2/` y una rama que importa `a-v1/x.js` WHEN el
  cierre integra la base THEN pide correr los tests de la rama.

## Lo que hice por iniciativa propia

- Medí en el navegador del dev-lead con fragmentos de consola que vigilan el campo que se pierde (setter con pila);
  dio la causa en dos rondas.

## Funcionó, no tocar

- El ledger con los rulings sobrevivió a dos compactaciones.

## Menores

- Un `rm "$S/$f"` lo bloqueó la comprobación del harness; con rutas literales pasó.
