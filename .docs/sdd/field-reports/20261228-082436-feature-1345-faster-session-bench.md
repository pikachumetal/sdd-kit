---
kit_version: 3.3.0
lane: feature
id: 20261228-082436-feature-1345-faster-session-bench
task: 1345
mode: full
date: 2026-12-28
---

# Ticket para el kit — feature 1345: la medida de aceptación se repite porque va antes de la revisión y de la base

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-roadmap, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-plan-writing, sdd-parallel-agents, sdd-implement, sdd-implement-native, sdd-tdd, sdd-verify, sdd-validate,
  sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con frontend, API y un editor de terceros; varias personas y varias sesiones a la vez
- Kit: la sesión cargó el 3.2.1 y el proyecto pasó al 3.3.0 antes del cierre. Las rutas de abajo son del 3.3.0
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 6,78 h frente a 1,5 h estimadas (+352 %)
- Coste en tokens: hilo 44.850.428; subagentes 4.318.659 en 7 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una medida larga que es criterio de aceptación corre antes de la revisión final y de integrar la base

- **Qué pasó**: el criterio de hecho eran cinco pasadas seguidas de una medida de unos 7 min. El plan la puso en la última
  task. La serie salió bien, y después la integración de la base y los arreglos de la revisión cambiaron lo medido, así que
  hubo que repetirla sobre otro commit.
- **Fuente**: el registro del plan, línea «las 5 pasadas se repiten sobre» el commit de los arreglos; la tabla de series de la
  evidencia de la feature: 496, 483, 490, 437 y 416 s en la serie buena que se descartó
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order», y `skills/sdd-templates/templates/plan-template.md`,
  «Verificación lenta»
- **Por qué el kit no lo evitó**: «Order» fija gate, guion, revisión y validación, y no dice dónde va una medida larga que se
  invalida con cualquier cambio del código. «Verificación lenta» es de una task, así que corre antes de la revisión.
- **Coste**: 38,7 min de la serie descartada, sumando sus cinco pasadas
- **Propuesta**: que una medida de aceptación de más de 10 min corra en la task una sola vez, como prueba de que funciona, y
  completa solo después de integrar la base y cerrar la revisión final con sus arreglos
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec cuyo criterio de hecho es una medida repetida de más de 10 min, WHEN el agente
  escribe el plan, THEN la task lleva una pasada, y la serie completa va en «Validación final», detrás de la revisión y sus
  arreglos

### 2. La estimación no cuenta las repeticiones de una verificación larga

- **Qué pasó**: la base de la estimación decía «~45 min de pasadas», una sola serie, y nombraba como incertidumbre que un
  recuento variase. Se lanzaron cinco series, entre rojos y repeticiones: 9.862 s, 2,7 h. La implementación entera estaba
  estimada en 1,5 h.
- **Fuente**: el plan de la feature, «Estimación y esfuerzo»; la tabla de series de su evidencia, sumada
- **Dónde en el kit**: `skills/sdd-templates/templates/plan-template.md`, «Estimación y esfuerzo»
- **Por qué el kit no lo evitó**: «Base de la estimación» pide tasks, complejidad e incertidumbres, y no el tiempo de máquina
  ni cuántas veces se espera repetir. La incertidumbre se escribió sin horas.
- **Coste**: unas 2 h de las 5,28 de desvío, si se restan los 45 min previstos; el resto, sin repartir
- **Propuesta**: una línea «Verificación larga: <duración de una serie> × <series previstas, dos como mínimo>» en el bloque, sumada a la
  estimación, cuando un criterio pide más de 10 min de máquina
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un plan con una verificación de 40 min que puede salir en rojo, WHEN el agente estima, THEN
  el bloque lleva la duración y las repeticiones previstas, y la estimación las incluye

## Lo que hice por iniciativa propia

- Comparar cada pasada con la de referencia con un script guardado en la evidencia, en vez de a ojo. Funcionó: un rojo de 1
  entre 28 se vio al momento.
- Parar una serie recién lanzada para arreglar antes los menores de la revisión y medir el código final. Funcionó, y es la
  propuesta del hallazgo 1.

## Funcionó, no tocar

- «A red suite»: el contraste en un worktree limpio de la base mostró los mismos 99 rojos y evitó buscarlos en la rama.
- Parar antes de fusionar sobre un rojo que no es de la rama: la decisión la tomó el dev-lead, con las cifras delante.
- El registro del plan: tras compactar el contexto, la sesión siguió sin rehacer ninguna task.

## Menores

- Con `review.minors: fix`, el commit que arregla los menores de la última revisión se cierra como `sin revisar` —
  `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`»
