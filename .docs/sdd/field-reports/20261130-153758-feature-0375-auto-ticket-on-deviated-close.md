---
kit_version: 3.0.5
lane: feature
id: 20261130-153758-feature-0375-auto-ticket-on-deviated-close
task: 0375
mode: full
date: 2026-11-30
---

# Ticket para el kit — feature 0375: el cierre desviado escribe su ticket; la previsión de sujetos se quedó corta dos veces

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit (skills en Markdown, CLI en TypeScript, baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de spec, eje Código, sujetos), Opus 5.5 (eje Spec, re-revisión)
- Coste en reloj: 1,89 h frente a 1,5 h estimadas (+26 %)
- Coste en tokens: hilo 62.509.826; subagentes 5.586.873 en 7 despachos; sesión 26,48 $; sujetos 12,90 $ en 24

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La previsión de sujetos no deja hueco para relanzar ni para una tanda de REFACTOR, y su techo paró al dev-lead dos veces

- **Qué pasó**: la previsión de la spec sumó 16 sujetos (RED, GREEN, una tanda de REFACTOR, controles y medición, con el precio de otro escenario). La campaña gastó 24: la repetición de un RED que no valía (2), un control con el kit de la base (1), una segunda y una tercera tanda de REFACTOR por dos fallos de forma del texto (5) y un control nuevo de la revisión final (2), menos lo que no corrió. El lanzador paró en 16 («techo de 16 sujetos de la previsión … alcanzado: decide el dev-lead; subirlo exige enmendar la spec») y otra vez en 22. Fueron dos enmiendas y dos paradas del dev-lead.
- **Fuente**: la tabla «Previsión de coste» y las dos enmiendas de techo en el `spec.md` de la feature; la salida de `node tests/headless/battery.mjs run` («techo de 16 sujetos…»); «Coste de sujetos» del walkthrough.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, sección «Previsión de coste» (sus filas fijas: RED, GREEN, una tanda de REFACTOR, controles, medición).
- **Por qué el kit no lo evitó**: la plantilla no tiene una fila de contingencia. Su «Una tanda de REFACTOR» lleva a prever exactamente una tanda, y una skill con varios fallos de forma pide más. La feature 0372 ya puso a mano una contingencia («decisión 13»); aquí no la puse.
- **Coste**: dos paradas del dev-lead y 4,82 $ por encima de lo previsto (8,08 → 12,90 $), según la spec y el walkthrough.
- **Propuesta**: sustituir la fila «Una tanda de REFACTOR» por «REFACTOR y contingencia (dos tandas)» en la plantilla, sin alargar el texto de ayuda.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec que edita una skill con batería WHEN `sdd-spec-writing` traza la «Previsión de coste» THEN la suma lleva dos tandas de REFACTOR, y una campaña con un relanzamiento y dos tandas de REFACTOR no llega al techo.

### 2. Un escenario cuyo rojo debe salir en el paso 6 se lanzó sin comprobar en seco que salía ahí

- **Qué pasó**: `tk4` usaba un molde cuya base ya estaba integrada en la rama. Tras `sdd merge --sync` no corría ninguna suite, y los dos sujetos del RED vieron el rojo antes, al verificar el walkthrough. La lectura no valía, y cambiar el molde fue un desvío de «Dónde se prueba»: enmienda, revisor y parada. El molde nuevo, comprobado en seco (merge de la base y dos pasadas), sí dio el rojo tras la sincronización.
- **Fuente**: `red/README.md` de la feature (tanda `red`, filas `tk4-1` y `tk4-2`); la enmienda del 2026-11-30 en `spec.md`.
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, «Comprobación previa de cada escenario», y el modo en seco de `tests/headless/lib.mjs` (`DRY_RUN=1`, `KEEP_MOLD=1`).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. Comprobé en seco solo la medida del molde nuevo de desviación, no el punto donde salía el rojo del molde que reutilizaba.
- **Coste**: 1,04 $ del RED que no valía, más una enmienda, un revisor y una parada del dev-lead (spec, «Enmiendas»).
- **Propuesta**: en `skills/sdd-plan-writing/SKILL.md`, que el Step de RED de un escenario con condición de lugar («el rojo en el paso N») lleve antes un Step en seco que la compruebe. Se hace sustituyendo la línea genérica de verificación del molde, sin añadir texto.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un plan con un escenario cuya lectura depende de en qué paso sale un rojo WHEN `sdd-plan-writing` lo escribe THEN la task tiene un Step en seco con el comando que muestra ese rojo en ese paso, antes del RED.

### 3. Dos fallos de forma del texto de la skill, del tipo «excepción sin contraejemplo», salieron en el GREEN y no al escribirlo

- **Qué pasó**: (a) «naming each `Retro: …` line» delante de las dos ramas se leyó como condición de la oferta: un cierre en plazo sin líneas `Retro:` dejó de ofrecer el ticket. (b) «a red suite in step 6» se leyó como el estado final de la suite: un rojo repetido en verde no escribía el ticket. Hicieron falta dos redacciones más y la Task 3, abierta tras la revisión final.
- **Fuente**: `green/README.md` de la feature (tandas `controls`, `final` y `fix`); los rulings de la Task 2 y la Task 3 en `tasks.md`.
- **Dónde en el kit**: `CLAUDE.md` del repo («al editar una, carga antes `sdd-agent-writing`») y la constitución, Art. II («Una excepción de la guía lleva su contraejemplo»).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. No cargué `sdd-agent-writing` antes de editar las skills, y el plan tampoco lo pedía en la task que las editaba.
- **Coste**: unos 4 $ de sujetos de REFACTOR y control, y la Task 3, según el walkthrough («Coste de sujetos»).
- **Propuesta**: en `skills/sdd-plan-writing/SKILL.md`, que la task que edita `skills/` nombre en su primer Step la carga de `sdd-agent-writing`. Se hace sustituyendo una línea de la plantilla de task, no añadiéndola.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un plan con una task cuyos «Ficheros» incluyen `skills/<s>/SKILL.md` WHEN se escribe THEN su Step 1 invoca `sdd-agent-writing`.

## Lo que hice por iniciativa propia

- Para decidir si un control fallido era una regresión, corrí ese control con el kit de la base (`control-dev`). El kit de la base ofrecía sin «¿», y eso cambió la rúbrica en lugar del texto. Funcionó y costó 0,48 $.
- El molde de desviación se mide a sí mismo al montarse (`sdd session tokens` y `s.die` por debajo del doble), y borra el `timing.json` que deja esa medida, que si no ensucia el repo del sujeto.

## Funcionó, no tocar

- El techo de sujetos del lanzador: paró el gasto sin el visto bueno del dev-lead, las dos veces.
- El circuito de desvío: corrección en `spec.md`, revisor `sonnet` en primer plano y parada con 🦆 y ✋. La enmienda llegó revisada a la parada.
- La regla de `sdd-validate` de que un fallo de la medición tras la revisión final vuelve como task con su RED: dio la Task 3 sin discusión.

## Menores

- `sdd merge --sync` falló una vez con «base: git merge falló sin conflictos. fatal: stash failed», con el árbol limpio; el reintento integró. No localizado: quizá el bloqueo de `refs/stash`, que comparten los worktrees — `cli/src/merge/attempt.ts`.
- Lancé dos tandas a la vez y corrieron 4 sujetos con un tope de 3 — `.docs/sdd/steering/operations.md` («El techo de coste y el de sujetos los aplica el lanzador»: el tope de paralelo es por tanda, no por campaña).
- Tras editar `sdd-archive`, el harness siguió sirviendo su texto del arranque. Lo cubre la regla 1 de `CLAUDE.md`, y en el cierre mandaba la regla 6.
