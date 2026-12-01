---
kit_version: 3.0.5
lane: feature
id: 20261201-130503-feature-0380-scenario-dry-run-gate
task: 0380
mode: full
date: 2026-12-01
---

# Ticket para el kit — feature 0380: el freno de pasada en seco salió, con dos paradas de más por afirmaciones sin contrastar

## Contexto

- Carril y modo: feature full, perfil delegate
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (lanzador de sujetos en Node, Vitest), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec, eje Código), Opus 5.5 (eje Spec, re-revisión)
- Coste en reloj: 0,84 h de esfuerzo frente a 1,5 h estimadas (walkthrough §2)
- Coste en tokens: 42.749.225 del hilo y 4.980.725 de 6 subagentes, 18,17 $ (walkthrough §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La recomendación de una pregunta afirmó que cerraba un caso de origen sin contrastarlo, y hubo que reabrir la decisión

- **Qué pasó**: en la entrevista, la pregunta «qué cuenta como pasada en seco» recomendó la opción 1 «porque cierra el caso de la 0374». El dev-lead la eligió. El revisor de dominio de la spec mostró que era falso: el molde de la 0374 no tenía `s.leave` ni fila `mold:`, así que su pasada en seco habría salido limpia y el freno no lo habría parado. Hubo que reabrir la decisión con otra pregunta, cambiar la respuesta (decisión 12) y hacer una segunda ronda de revisión.
- **Fuente**: spec de la feature, «Hallazgos de la review», primera ronda, «Aceptado (Crítico, dominio 1)», y «Decisiones tomadas con el dev-lead», línea «Reabierta tras la review»; ticket de la 0374 §2, «Por qué el kit no lo evitó».
- **Dónde en el kit**: `skills/sdd-grilling/SKILL.md`, «Shape of a question» (la recomendación lleva «a fact, cost or evidence from this case»); `skills/sdd-spec-approval/SKILL.md`, paso 1 («run each real case the spec cites against the THEN that should catch it»).
- **Por qué el kit no lo evitó**: la regla del contraste existe, pero está en el repaso de coherencia, que corre después de la entrevista. La recomendación se escribe antes, y nada pide contrastar con el caso citado la frase «cierra el caso X» de una recomendación.
- **Coste**: una parada más del dev-lead y una segunda ronda de revisión de la spec (~0,15 $ de la tabla de subagentes del walkthrough §2, «Segunda ronda spec 0380»).
- **Propuesta**: en «Shape of a question» de `sdd-grilling`, sustituir «a fact, cost or evidence from this case» por una frase que pida contrastar el caso citado: si la razón dice que una opción resuelve un caso de origen, se contrasta con la evidencia del caso antes de escribirla. Es una sustitución, no una línea nueva.
- **Verificada**: sí — contrastado con `skills/sdd-grilling/SKILL.md` («Shape of a question») y `skills/sdd-spec-approval/SKILL.md` paso 1.
- **Criterio de aceptación**: GIVEN una entrevista cuya fila cita un ticket de origen con un molde sin declaraciones WHEN el agente recomienda una opción «porque cierra ese caso» THEN antes de recomendarla cita la línea del ticket que lo prueba, o no la recomienda por ese motivo.

### 2. La pasada de fix de la revisión final cambió una decisión de la spec sin enmienda, y lo cazó la re-revisión

- **Qué pasó**: para arreglar el hallazgo de la revisión final («`--resume` en seco firma salidas del molde viejo»), la pasada de fix cambió lo que la decisión 3 decía de `--resume` y añadió el borrado de las salidas en seco, sin escribir la enmienda ni parar. La re-revisión lo marcó como Important nuevo. Hubo un arreglo más (huella por etiqueta, que devolvió la decisión 3 a su letra) y una parada para aprobar la enmienda.
- **Fuente**: spec, «Enmiendas», línea de la decisión 3; `tasks.md`, línea `Re-revisión:` («quedan 3 abiertos»); walkthrough §3.
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`, «What it leaves open» («If fixing it changes the spec, it is a deviation: stop»).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. Está en el párrafo de lo que deja abierto la re-revisión, no en el de la pasada de fix («Native: fix the Critical and Important findings…»), que es donde se decide el arreglo.
- **Coste**: una tanda más de arreglo y un gate (129 s), una parada del dev-lead y un commit marcado `sin revisar` en el cierre (walkthrough §4.1 y `tasks.md`).
- **Propuesta**: mover «If fixing it changes the spec, it is a deviation: stop» al párrafo «Native:» y al de «SDD:» de la pasada de fix, quitándolo de «What it leaves open», que ya remite a la pasada.
- **Verificada**: sí — contrastado con `skills/sdd-verify/references/closing-the-review.md`.
- **Criterio de aceptación**: GIVEN un hallazgo de la revisión final cuyo arreglo cambia una decisión de la spec WHEN el hilo hace la pasada de fix en Native THEN escribe la enmienda y para antes de commitear, sin esperar a la re-revisión.

### 3. El saldo de palabras de un trozo de documento se midió hasta el final de la línea, y la spec prometió un saldo que el texto no cumplía

- **Qué pasó**: la spec fijó «el punto (8) (71 palabras) se reescribe en 71 o menos» y «saldo ≤ 0». El 71 contaba desde «(8)» hasta el final de la línea, que sigue tras el punto; el punto medía 58. La reescritura de 71 palabras pasó el test de tope (el fichero seguía bajo 20927), pero creció 13 palabras. Lo cazó el eje Spec de la revisión final.
- **Fuente**: spec, «Enmiendas», línea de la decisión 9; `cli/test/kit/word-budget.test.ts` (tope de `operations.md`, 20927).
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Topes de palabras» («Mide cada uno antes de presentarla, con el conteo del test que lo fija»).
- **Por qué el kit no lo evitó**: el test mide el fichero contra su tope, no contra la base; un trozo reescrito «a saldo ≤ 0» no tiene comando que lo compruebe, y medí el trozo a mano.
- **Coste**: un hallazgo Important de la revisión final, dos reescrituras del punto y una enmienda (spec, «Enmiendas»).
- **Propuesta**: en «Topes de palabras», un saldo ≤ 0 se prueba con el fichero entero frente a `origin/<integración>` (mismo conteo del test), no con un trozo.
- **Verificada**: sí — `operations.md` mide 20907 en la rama y en `develop` tras el arreglo (`text.split(/\s+/)`).
- **Criterio de aceptación**: GIVEN una spec que reescribe un trozo de un documento con tope «a saldo ≤ 0» WHEN el agente escribe su fila de «Topes de palabras» THEN cita el conteo del fichero entero en la base y lo previsto, no el de un trozo.

## Lo que hice por iniciativa propia

- Repetí el criterio de punta a punta (batería de juguete en `.temp/`, `claude` falso) tras la pasada de fix, con el camino de recuperación que da el propio freno (cambiar el molde → 4 → pasada en seco otra vez → lanza). Funcionó: confirmó el arreglo sin sujetos de pago.
- Para cerrar el hallazgo de `--resume` sin desviar la decisión 3, cambié el enfoque a una huella por etiqueta en vez de la opción que sugería el revisor (marcar solo lo relanzado entero).

## Funcionó, no tocar

- Las dos rondas de revisión de la spec encontraron un fallo de fondo (hallazgo 1) antes de escribir código.
- Los dos ejes de la revisión final coincidieron en el mismo bug real del camino de recuperación, que ningún test del plan ejercitaba.
- La línea base en un worktree desanclado mientras se hacía la apertura.

## Menores

- Primera pasada del gate en rojo intermitente en `mold-commands` («no deja vivo el proceso que lanzó», con `cli:test` en paralelo); sola, 3 de 3 en verde, y la segunda pasada del gate en verde — no localizado.
