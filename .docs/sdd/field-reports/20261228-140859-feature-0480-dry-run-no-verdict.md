---
kit_version: 3.3.0
lane: feature
id: 20261228-140859-feature-0480-dry-run-no-verdict
task: 0480
mode: lite
date: 2026-12-28
---

# Ticket para el kit — feature 0480: una pregunta de método de «Abierto» que el dev-lead no puede contestar

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro
- Proyecto: el propio kit (CLI en TypeScript y skills en Markdown), una persona
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 0,57 h frente a 1 h estimada
- Coste en tokens: 11,7 M el hilo y 3,9 M los subagentes; 10,26 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La entrevista lleva al dev-lead un punto de método de «Abierto», y no puede contestarlo

- **Qué pasó**: el prompt de lanzamiento dejaba dos puntos en `Abierto:`: qué dice el final en seco y qué hace el techo de coste en seco. El segundo es interno de una herramienta. El hilo lo preguntó con sus opciones y el dev-lead contestó «esto e sy amuy tecnmico del kit s eme escapa»; se le explicó en llano y contestó «decide tu, porqu eno tengo nada claro que queremos arreglar o mejorar,». La decisión acabó siendo del hilo, como habría sido sin preguntar.
- **Fuente**: los mensajes del dev-lead en la sesión; la decisión delegada, en `spec.md` de la 0480, «Decisiones tomadas con el dev-lead»; la regla, en `skills/sdd-spec-writing/SKILL.md`, «Take Stock First»: «Every point under «Abierto» of a launch prompt goes to the dev-lead's pile, a method one too».
- **Dónde en el kit**: `skills/sdd-spec-writing/SKILL.md`, «Take Stock First», y `skills/sdd-templates/templates/launch-prompt-template.md`, la regla de qué va a `Abierto:` («En la duda, `Abierto:`»).
- **Por qué el kit no lo evitó**: lo pide. El prompt manda a `Abierto:` toda duda, y la entrevista manda al dev-lead todo lo de `Abierto:`, también lo de método y en perfil `delegate`.
- **Coste**: dos turnos del dev-lead; las cuatro esperas de la sesión suman 9 min y no se han repartido entre sus motivos
- **Propuesta**: al escribir el prompt, un punto que no cambia lo que ve quien usa el producto no va a `Abierto:`, sino al alcance, como decisión de quien lo implementa. La regla de la entrevista no cambia: nació de casos en que el agente se saltaba puntos que sí eran del dev-lead.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una fila cuyo único punto dudoso es interno de una herramienta WHEN `sdd-roadmap` escribe su prompt de lanzamiento THEN el punto no sale en `Abierto:` AND un punto que cambia lo que ve el usuario sigue saliendo ahí

## Lo que hice por iniciativa propia

- Pasar primero a tanda real los tests que usaban `DRY_RUN=1` de atajo, y correrlos contra el código viejo antes de tocarlo: 229 de 230 en verde probaron que la tanda real no cambiaba.
- Repetir el ensayo real sobre el árbol final, porque la pasada de fix llegó después del primero.

## Funcionó, no tocar

- La revisión final con dos ejes: los dos vieron, cada uno por su lado, que la precedencia de los códigos de salida no tenía test.
- `sdd merge --sync` integró una feature que tocaba la misma carpeta sin conflicto.

## Menores

- `sdd review brief` falló una vez con `git worktree add: error: unable to create file … No such file or directory` y `Could not reset index file`, mientras corría otro `git worktree add`; repetido a mano, pasó. El reintento solo reconoce `unable to stat just-written file` — `cli/src/review/prepare.ts`
- El texto «su sujeto no acabó, mira su error más arriba» manda a un error que no existe si el molde se saltó o la tanda se paró — `tests/headless/battery.mjs`
