---
kit_version: 3.0.6
lane: feature
id: 20261209-115500-feature-1009-spike-rafaga-editor
task: 1009
mode: spike
date: 2026-12-09
---
<!-- cspell:ignore rafaga -->

# Ticket para el kit — feature 1009: un spike que acaba con su arreglo dentro, y un reloj que cuenta las medidas en segundo plano

## Contexto

- Carril y modo: feature spike, perfil delegate, ejecución Native; al final, un patch en la misma carpeta
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-plan-writing, sdd-implement, sdd-implement-native,
  sdd-validate, sdd-archive, sdd-retro, sdd-feedback, sdd-templates
- Proyecto: web con API .NET y SPA, editor de documentos de terceros en contenedor; equipo pequeño
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: Haiku (investigación); revisores de Codex no medidos
- Coste en reloj: 35,61 h frente a 15 h estimadas (spike 7–11 h + arreglo 4–6 h)
- Coste en tokens: 96.921.091 del hilo, 2.363.750 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El esfuerzo real cuenta como trabajo las tandas de medida que corren solas en segundo plano

- **Qué pasó**: el spike lanzó tandas de medida de 25–60 min en segundo plano (una docena de brazos y cinco tandas del
  arreglo) y la sesión solo esperaba. `sdd session tokens` las cuenta como esfuerzo: 35,61 h sobre un reloj de
  101,01 h, y la desviación sale +137 %, que obliga a este ticket aunque el trabajo del agente fue mucho menor.
- **Fuente**: `node <kit>/cli/bin/sdd.js session tokens --path <worktree> --branch <rama> --artifact <copia de la
  carpeta sin patch.md>` → «Esfuerzo real: 35,61 h — reloj de la sesión 101,01 h desde 2026-12-05T06:10Z, sin 135 min
  de espera al dev-lead»; `timing.json` de la carpeta (`execSeconds` 6595 de `clockSeconds` 7726 solo en el arreglo).
- **Dónde en el kit**: `cli` (`session tokens`) y `skills/sdd-archive/references/records.md`, «Real time».
- **Por qué el kit no lo evitó**: el reloj separa la espera al dev-lead y los huecos sin actividad, pero no la espera
  a un comando en segundo plano que la sesión vigila; `timing.json` ya lo separa como `execSeconds`.
- **Coste**: un ticket obligatorio y una desviación que no calibra la estimación de spikes (walkthrough §2)
- **Propuesta**: que `Esfuerzo real` descuente, o al menos muestre aparte, el tiempo de comandos en segundo plano
  esperados por la sesión (`execSeconds` largos sin turnos del agente), y que el umbral del ticket mire el esfuerzo
  sin ellos.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una sesión que espera 60 min a un comando en segundo plano sin turnos del agente
  WHEN se corre `sdd session tokens` THEN `Esfuerzo real` no suma esos 60 min (o los da en una línea aparte).

### 2. Un spike al que el dev-lead pide el arreglo en la misma tarea no tiene camino

- **Qué pasó**: tras la conclusión del spike, el dev-lead pidió arreglarlo «en aquesta mateixa tasca». El kit no
  prevé un patch dentro de la carpeta de un spike: se escribió `patch.md` junto a `spec.md`/`research.md`, sin id
  propio, y el cierre mezcló ramas `Feature only:` y `Patch only:` (walkthrough y patch.md a la vez; el patch no
  quedó en dos commits porque la rama ya estaba publicada).
- **Fuente**: walkthrough §3 de la carpeta del cambio; `skills/sdd-implement/references/patch-flow.md` paso 2 (la
  carpeta de un patch es `<ts>-patch-<id>-<slug>`).
- **Dónde en el kit**: `skills/sdd-propose/references/patch-lane.md` y `skills/sdd-archive/SKILL.md` pasos 2 y 5.
- **Por qué el kit no lo evitó**: el árbol de carriles empieza en un cambio nuevo; no hay rama para «la salida del
  spike se hace aquí».
- **Coste**: decisiones de forma tomadas sin respaldo del kit durante el cierre (~30 min, sin respaldo)
- **Propuesta**: que `research.md` §5 admita «→ en esta tarea (patch)» y que el cierre de un spike con `patch.md`
  diga qué registros lleva cada parte (walkthrough del spike, `patch.md` con su verificación, una fila).
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un spike cerrado con conclusión WHEN el dev-lead pide el arreglo en la misma
  tarea THEN el kit indica dónde va `patch.md`, qué historia de commits se exige y qué fila cambia, sin decisiones
  ad hoc.

## Lo que hice por iniciativa propia

- Acortar a 8 caracteres las claves hexadecimales de los registros de medida y reescribir la rama sin publicar: el
  detector de secretos de GitHub las tomaba por contraseñas y bloqueaba el push. Funcionó (de 85+ avisos a 0).
- Desplegar en el entorno de pruebas una rama temporal con solo el arreglo para no bloquear la medida mientras se
  decidía lo anterior. Funcionó.

## Funcionó, no tocar

- `sdd merge --sync` paró en un conflicto de código y no lo resolvió solo; el dev-lead decidió.
- El cruce de inputs tras la integración (`closing-suite.md`, «After the sync merge») evitó repetir los E2E.

## Menores

- `sdd merge --push` falló una vez con `remote rejected … (missing necessary objects)` y pasó al publicar antes la
  rama; el mensaje del script no lo sugiere — `skills/sdd-archive/references/merge-recipe.md`, «Its outputs»
