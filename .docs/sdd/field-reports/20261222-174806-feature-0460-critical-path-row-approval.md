---
kit_version: 3.2.1
lane: feature
id: 20261222-174806-feature-0460-critical-path-row-approval
task: 0460
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 0460: el cierre añade las filas aprobadas del camino crítico sin parar

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (skills en Markdown y CLI en TypeScript)
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6; sujetos, Sonnet 5.6
- Coste en reloj: 1,52 h frente a 1,5 h estimadas (medido antes del commit de cierre)
- Coste en tokens: 39.216.204 del hilo y 8.908.012 de subagentes (medido antes del commit de cierre); 9,89 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un escenario que no llega al caso que mide se dio por bueno

- **Qué pasó**: el escenario `cp1` tenía que medir que la fila propuesta va entera al ✋ de la spec, pero su sujeto no propuso ninguna fila. Salió limpio en RED y verde en GREEN, y la Task 2 se cerró así. Lo vio el eje Spec de la revisión final. Con un molde que sí llega al caso, `cp3`, el RED salió rojo: el ✋ solo llevaba el test y el criterio.
- **Fuente**: `tasks.md` de la 0460, fila de la Task 2 («RED 1/2 (cp1 limpio, sin fila que proponer)»); `tests/critical-path-row-approval-red.md`, «Los hallazgos de la revisión final».
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «When the document is a skill»
- **Por qué el kit no lo evitó**: la regla del RED limpio habla de repetirlo con n = 2 antes de quitar la regla, no de comprobar si el sujeto llegó al caso. El hilo lo anotó en `tasks.md` y siguió.
- **Coste**: dos sujetos más y una parte de la pasada de fix; el reparto, sin medir.
- **Propuesta**: que la frase del RED limpio pida primero comprobar en la salida que el sujeto llegó a la situación que mide la regla; si no llegó, se cambia el molde y no cuenta como limpio. Sustituye texto, no lo añade.
- **Verificada**: sí — `cp1` limpio y `cp3` rojo con el mismo texto de la skill
- **Criterio de aceptación**: GIVEN una regla sobre la fila propuesta y un RED cuyo sujeto no propone ninguna fila, WHEN el agente lee la salida, THEN cambia el molde y repite el RED antes de escribir el GREEN.

## Lo que hice por iniciativa propia

- Nada fuera de lo que piden las skills.

## Funcionó, no tocar

- Los dos ejes de la revisión final señalaron, por separado, que el texto admitía una delegación escrita de otra forma.
- La re-revisión sobre el paquete del fix acabó en tres minutos y no abrió otra ronda.

## Menores

- Segundo caso del menor de la 0459: un hook rechazó la llamada que preparaba el índice y el mensaje, y el commit lanzado en el mismo bloque salió igual, con el mensaje viejo. Se paró antes de que integrara la base — no localizado
- `sdd merge --sync` dio conflicto en `ROADMAP.md` por dos filas contiguas de `Now` cerradas cada una en su rama. Corrió con la CLI de la rama, anterior a la 0459, que trata ese caso; no se repitió con la nueva — `cli/src/merge/registries.ts`
- Un predicado de texto de la batería salió rojo porque el sujeto puso la frase pedida en negrita — `tests/batteries/sdd-archive/battery.md`, CPT4-A
- El pre-commit de la Task 3 paró porque la línea `Writes` de una migración nombraba un fichero que la init no crea; se vio al commitear — `skills/sdd-upgrade/references/migrations/`
