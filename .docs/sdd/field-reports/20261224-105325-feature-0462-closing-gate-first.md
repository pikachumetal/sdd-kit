---
kit_version: 3.2.1
lane: feature
id: 20261224-105325-feature-0462-closing-gate-first
task: 0462
mode: full
date: 2026-12-24
---

# Ticket para el kit — feature 0462: un RED con otro modelo que el del campo, y una spec aprobada sobre un dato falso

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución native
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-parallel-agents`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 (eje Spec, re-revisión), Sonnet 5.6 (revisores de la spec, eje Código)
- Coste en reloj: 1,16 h frente a 1,0 h estimadas
- Coste en tokens: 21,5 M en el hilo y 3,9 M en 5 subagentes; 6 sujetos, 11,81 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El RED de un fallo de campo se lanzó con Sonnet, y los hilos que fallaron eran Opus

- **Qué pasó**: el fallo venía de cuatro features reales. Se escribieron el molde y los escenarios y se lanzaron 6 sujetos Sonnet: 6/6 limpios. Los transcripts de las cuatro, leídos después, son de Opus, así que el RED limpio no descarta el fallo.
- **Fuente**: `tests/sdd-validate-0462-red.md`, «Límite»; `battery.mjs verdict` sobre `red/out/` de la carpeta de la 0462
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, cómo se testean las skills; `sdd-propose` y `sdd-spec-writing` no dicen nada del modelo del campo
- **Por qué el kit no lo evitó**: ninguna regla pide mirar con qué modelo falló el caso real antes de elegir el del sujeto.
- **Coste**: 11,81 $ de una prueba que no responde a la pregunta
- **Propuesta**: en la fila que nace de un fallo de campo, poner el modelo del hilo que falló, para que el RED lo use o diga por qué no.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una fila que sale de un fallo visto en hilos Opus · WHEN el agente prepara el RED · THEN lo lanza con Opus, o la previsión de coste dice por qué va con otro modelo

### 2. La spec se aprobó sobre «no encontré los transcripts», y estaban en la carpeta de otra cuenta

- **Qué pasó**: el hilo buscó los transcripts en una sola carpeta de sesiones y le dijo al dev-lead que tres de los cuatro no aparecían. La spec llevó una causa sacada de un caso. El eje Spec señaló que la research de la víspera sí los había leído, y estaban en otra de las tres carpetas de la máquina.
- **Fuente**: `spec.md` de la 0462, «Enmiendas»; informe del eje Spec, «Not verified»
- **Dónde en el kit**: `skills/sdd-spec-writing/SKILL.md`, «Do recon»
- **Por qué el kit no lo evitó**: el paso pide decir qué se buscó y qué salió. Dije qué salió y no dónde busqué, así que nadie pudo corregirlo. La regla existía y la cumplí a medias.
- **Coste**: una parada del dev-lead, una enmienda, la Task 2 y la re-revisión
- **Propuesta**: que un «no aparece» en la spec lleve dónde se buscó; y si un documento del repo ya leyó esa fuente, abrir su script antes de darla por perdida.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una research que cita una fuente y un hilo que no la encuentra · WHEN escribe la spec · THEN dice las rutas donde buscó, o la encuentra por el script de la research

### 3. La gate salió roja por esperas agotadas con la máquina cargada

- **Qué pasó**: la segunda gate cayó en `run.test.ts`, `done.test.ts` y `transcript-mold.test.ts`, los tres por tiempo. La re-revisión y otras sesiones corrían a la vez. Los dos últimos, solos, dieron 26/26 en la rama y en `develop`. Repetidas las suites una tras otra, todo verde; `kit:test-headless` tardó 5 min 7 s, más que el tope de 5 min, frente a los 3 min 28 s de la gate entera de una hora antes.
- **Fuente**: `walkthrough.md` §4.1 de la 0462
- **Dónde en el kit**: `cli/test/tasks/done.test.ts:83` (`beforeAll` sin tope propio) y `cli/test/kit/headless/transcript-mold.test.ts:194`
- **Por qué el kit no lo evitó**: el patch 0465 quitó los topes de `run.test.ts`, no los de estos dos.
- **Coste**: ~10 min de contraste y repetición
- **Propuesta**: la de la 0465 para estos dos ficheros. La fila ya está en «Por triar».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN la máquina cargada, con el montaje de esos tests tardando 25 s · WHEN corre `cli:test` · THEN pasan

### 4. `core.hooksPath` quedó en `core.autocrlf` y ningún commit del clon pasaba el pre-commit

- **Qué pasó**: un subagente de otra sesión escribió `git config core.hooksPath core.autocrlf` para leer dos claves, y eso asigna la primera. El valor es común a todos los worktrees. Se vio al comprobarlo antes del primer commit, dos minutos después.
- **Fuente**: `git config --show-origin --get-all core.hooksPath` → `core.autocrlf`, y el transcript de la sesión del patch 0464
- **Dónde en el kit**: `.claude/hooks/` del repo; `CLAUDE.md` pide comprobar el valor antes de decir «pre-commit en verde»
- **Por qué el kit no lo evitó**: la regla de `CLAUDE.md` lo cazó aquí, pero depende de acordarse.
- **Coste**: ninguno; entre el cambio y el arreglo no hubo commits en el clon
- **Propuesta**: ninguna con un solo caso.
- **Verificada**: sí — el valor, leído y devuelto a `.githooks`
- **Criterio de aceptación**: GIVEN `core.hooksPath` con otro valor · WHEN arranca una sesión del repo · THEN un aviso lo dice

## Lo que hice por iniciativa propia

- Comprobar la fila GO5 con una copia de las salidas sin la gate: la primera versión estaba escrita al revés y daba rojo en los seis sujetos buenos.

## Funcionó, no tocar

- «Not verified» del eje Spec: de ahí salió el hallazgo 2.
- La regla de no escribir guía sin fallo en el RED: evitó añadir texto a `sdd-validate`.

## Menores

- `sdd watch command --` volvió a salir con 0 sobre una gate roja; se leyó la salida — ya es la 0466.
