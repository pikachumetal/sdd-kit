---
kit_version: 3.3.2
lane: feature
id: 20261230-184007-feature-0494-in-progress-row-guard
task: 0494
mode: full
date: 2026-12-30
---

# Ticket para el kit — feature 0494: una regla que reconoce algo por el nombre de la rama no se cruzó con la que la renombra

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 y claude-sonnet-5-6; nueve sujetos sonnet
- Coste en reloj: 1,31 h hasta los registros del cierre, frente a 2 h estimadas de implementación
- Coste en tokens: 28.259.722 del hilo y 7.644.395 de subagentes; 24,63 $ más 2,60 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Dos rondas de revisión de la spec no vieron que un requisito nuevo chocaba con otro de la misma capacidad

- **Qué pasó**: la spec añadía «quien arrancó una fila la retoma en su rama», que compara el nombre de la rama. La misma capacidad ya decía que `sdd id claim` renombra la rama cuando el id cambia de número. Los 29 hallazgos de la revisión de la spec no nombran ese cruce, y los tests del plan tampoco. Lo vieron por separado dos ejes de la revisión final: tras renumerar, el segundo `sdd id claim` salía con 1, `la 0204 ya está en curso: la arrancó Ana el 2026-12-30 a las 21:18`.
- **Fuente**: `review.md` y `walkthrough.md` de la feature; los informes de los ejes Spec y Código de la revisión final; el rojo, reproducido con `claim-resume-renumbered.slow.test.ts` quitando el arreglo.
- **Dónde en el kit**: `skills/sdd-spec-review/references/reviewer-brief.md`, los puntos del revisor de dominio; y `skills/sdd-spec-approval/SKILL.md` §1, que busca el literal que cambia, no el dato que un requisito nuevo lee.
- **Por qué el kit no lo evitó**: el repaso de coherencia solo cruza lo que la spec cambia o retira. Un `ADDED` que se apoya en un dato que otro requisito modifica no aparece en ninguna búsqueda.
- **Coste**: la pasada de arreglos (el fallo de la renumeración fue uno de sus ocho hallazgos) y la re-revisión, 1.443.293 tokens de Opus. El reparto por hallazgo, sin medir.
- **Propuesta**: en el repaso de coherencia, por cada `ADDED` que reconoce algo por un dato guardado (una rama, un id, un nombre), buscar en las capacidades qué requisito cambia ese dato y escribir el escenario del cruce. Sustituye palabras de ese paso, no las suma.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una capacidad que dice «al renumerar, la rama se renombra» y una spec con un `ADDED` que reconoce a la persona por el nombre de su rama WHEN un agente hace el repaso de coherencia THEN la spec lleva un AND sobre la rama renombrada, o la decisión de no cubrirlo.

## Lo que hice por iniciativa propia

- Correr los tests nuevos de la pasada de arreglos también con el arreglo quitado: el primer RED de uno de ellos fallaba por el molde, no por el fallo. Funcionó: sin el arreglo fallan los tres que lo prueban.

## Funcionó, no tocar

- Los tres ejes de la revisión final: el fallo de la renumeración salió en dos y el de `roadmap check` con un id mal escrito, solo en Arquitectura.
- El lanzador de sujetos se niega a correr sin su pasada en seco.
- El tope de palabras de `PRODUCT.md` paró un commit y obligó a acortar la frase.

## Menores

- `<etiqueta>.tools.txt` corta la salida de una orden que encadena un `cat` y un verbo del kit, y la línea que mide la fila solo queda en el `.jsonl`, que no se commitea — `tests/headless/`
- `kit:test-headless` tardó 10 min 27 s con la misma suite de otro worktree a la vez; `operations.md` §Testing dice ~60 s — `.docs/sdd/steering/operations.md`
- Un test nacido en la revisión final que un eje recomienda conservar se borra al cerrar, porque el camino crítico solo admite filas aprobadas en la spec; aquí queda uno unitario — `skills/sdd-archive/references/closing-suite.md`
