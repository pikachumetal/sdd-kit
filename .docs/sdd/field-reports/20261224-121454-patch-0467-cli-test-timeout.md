---
kit_version: 3.2.1
lane: patch
id: 20261224-105141-patch-0467-cli-test-timeout
task: 0467
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0467: los topes generales de `cli:test` pasan a 60 s, y el tope hermano llegó tarde

## Contexto

- Carril y modo: patch de fallo, con el carril en la petición
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (dos despachos de revisión)
- Coste en reloj: 0,29 h hasta el cierre, sin 56 min de espera al dev-lead, frente a 0,38 h estimadas
- Coste en tokens: 4.087.731 en el hilo y 852.493 en subagentes; 2,75 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La causa raíz se quedó en el tope que nombraba la fila y no miró el de los hooks

- **Qué pasó**: la petición acotaba el arreglo a `testTimeout`. La investigación buscó `testTimeout|hookTimeout` en `cli/` y la salida mostraba que la configuración no fijaba el segundo, pero el hilo no lo dijo. Con el gate ya en marcha, la sesión de `develop` avisó de `Error: Hook timed out in 10000ms.` en un `beforeAll`. Hubo que preguntar la ampliación, repetir el gate entero y dar otra vuelta de revisión.
- **Fuente**: `patch.md` §2 y §4 del patch 0467 (las dos pasadas del gate: 3 min 46 s y 5 min 54 s); la espera, de la línea `Esperas y huecos` de `sdd session tokens`
- **Dónde en el kit**: `skills/sdd-debugging/SKILL.md`, Phase 2, «Pattern Analysis»
- **Por qué el kit no lo evitó**: la regla existía («Identify Differences», «List every difference, however small») y no la apliqué: di la causa por cerrada al confirmar la de la fila.
- **Coste**: un gate de 5 min 54 s, una revisión de 377.889 tokens y una pregunta que esperó 56 min
- **Propuesta**: nada con un solo caso. Con un segundo, que la Phase 2 pida los valores hermanos del que se cambia (los otros topes del mismo fichero) antes de escribir §2, en sustitución de otra línea.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una fila que pide subir `testTimeout` y una configuración que no fija `hookTimeout` · WHEN el agente escribe la causa raíz · THEN nombra `hookTimeout` y pregunta si entra, antes del primer gate

## Lo que hice por iniciativa propia

- Puse la rama al día con `develop` con un fast-forward antes del segundo gate, cuando aún no tenía commits propios. El sync del cierre solo trajo documentación y no hubo que repetir el gate.
- Corregí `architecture.md`, que mandaba dar 20 s propios a un fichero lento y decía que el resto seguía en 5 s. Lo segundo era falso desde el patch 0400, que cambió el tope y no el documento.

## Funcionó, no tocar

- El aviso entre sesiones: llegó antes del commit y evitó otro patch sobre el mismo fichero.
- El revisor de `patch.md`: encontró por su cuenta la frase vieja de `architecture.md` y tres cifras o citas imprecisas.

## Menores

- Empujé la rama antes del commit de cierre, contra la regla 7 de `CLAUDE.md`: un run de CI de más, en verde — `CLAUDE.md`, «Reglas de la sesión»
- El hook de Bash bloqueó dos escrituras de fichero, un heredoc y un `node -e`; en la segunda, la sonda lanzada a la vez corrió sin el arreglo y se repitió — `.claude/hooks/`
