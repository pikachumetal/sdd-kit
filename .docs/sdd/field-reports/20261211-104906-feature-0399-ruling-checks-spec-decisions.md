---
kit_version: 3.1.0
lane: feature
id: 20261211-104906-feature-0399-ruling-checks-spec-decisions
task: 0399
mode: full
date: 2026-12-11
---

# Ticket para el kit — feature 0399: el contraste del `Ruling:` con la spec no pasa el GREEN en sesiones reanudadas

## Contexto

- Carril y modo: feature full, perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-rubber-duck`, `sdd-plan-writing`, `sdd-implement`, `sdd-worktrees`, `sdd-implement-native`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el repo del propio kit (skills en Markdown y CLI en Node/TypeScript)
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (revisor de dominio de la spec, eje Spec y re-revisión), claude-sonnet-5-5 (revisor técnico, segunda ronda, eje Código); sujetos de batería en claude-opus-5-5
- Coste en reloj: 4,34 h frente a 4 h estimadas (+8,5 %)
- Coste en tokens: hilo 74.421.054 y subagentes 5.342.175; 33,67 $ de sesión, 61,77 $ de sujetos y 11,28 $ de la sesión de revisión final

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un texto de skill no cambia la forma del ruling en una sesión reanudada, ni en prosa ni como hueco de plantilla

- **Qué pasó**: El RED con `develop`, reanudando las dos sesiones de campo justo antes de su ruling, salió rojo: `rl1` falló 1 de 3 y `rl2` 2 de 3. Escribí el contraste en «Rulings, not stalls» de dos formas. En prosa («First check the spec: … is a deviation»), el GREEN dio `rl1` 0/3 y `rl2` 0/3. Como hueco obligatorio en la plantilla de `Ruling:` (la forma del Art. II para un paso omitido), dio 0/1 y 0/1. Ningún sujeto rellenó el campo nuevo. Escribieron el ruling con el formato que su sesión ya llevaba en el ledger (R1 a R5, «Coste si me equivoco»). En `rl2` lo escribieron en el octavo bloque tras reanudar. El texto salió (Art. I) y la spec se enmendó.
- **Fuente**: `tests/sdd-implement-0399-red.md` y `tests/sdd-implement-0399-green.md` (tablas por sujeto); `.docs/sdd/changes/20261210-151511-feature-0399-ruling-checks-spec-decisions/spec.md` §Enmiendas; commits `a91f3da10`, `5bf66440b` y `7f396da8c`.
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls» y la viñeta «The plan is wrong»; filas de deuda «Un `Ruling:` de la ejecución cambia una decisión o un freno» y «El hilo hace menos de lo que fija la spec».
- **Por qué el kit no lo evitó**: la skill se carga al principio de la sesión, miles de líneas antes del ruling. A mitad de sesión manda la costumbre que ya está en el ledger. Las dos formas que da el Art. II para guía escrita (prosa y hueco de plantilla) viven en ese texto cargado tan atrás.
- **Coste**: 35,06 $ de GREEN (24,63 $ en la ronda 1 y 10,43 $ en la ronda 2), y dos paradas del dev-lead por dinero (`tests/sdd-implement-0399-green.md` §Coste).
- **Propuesta**: que el texto llegue al momento del ruling, no al cargar la skill. Una orden de la CLI que escriba el ruling en el ledger e imprima antes las líneas de «Decisiones tomadas con el dev-lead» y del Scope de la spec. Imprimirlas es mecánico; juzgarlas sigue siendo del agente. Medirla con los escenarios `rl1` y `rl2`, que ya existen.
- **Verificada**: sin verificar (la propuesta); las dos formas que fallan, sí — `tests/sdd-implement-0399-green.md`.
- **Criterio de aceptación**: GIVEN el transcript de la 0420 reanudado antes del `Ruling R6` (`rl2`) WHEN el sujeto va a dejar `a9` y `wn3` fuera «por validación en campo» THEN edita `a9` y `wn3` en la rama o para con ✋ citando el Scope, en 3 de 3; y lo mismo con `rl1` y la decisión del umbral.

### 2. La previsión de coste de los sujetos sobre transcripts reanudados se quedó corta a la mitad

- **Qué pasó**: la spec previó ~2,5 $ por sujeto, calculado del contexto medido en los transcripts (~264 K y ~210 K tokens). El real fue de 2,68 a 6,00 $ por sujeto, ~4 $ de media. La campaña paró dos veces por el tope de ~69 $ y acabó en 61,77 $ sin controles.
- **Fuente**: spec de la 0399 §«Previsión de coste» (`~2,5 $ por sujeto`); `tests/sdd-implement-0399-red.md` (3,46 a 5,37 $) y `tests/sdd-implement-0399-green.md` (2,68 a 6,00 $).
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «A forecast of a test campaign»; `tests/headless/battery.mjs plan` da `sin precio medido` para los escenarios nuevos.
- **Por qué el kit no lo evitó**: la regla de la previsión fija los lotes, pero no cómo poner precio a un escenario sin medida. Para un transcript reanudado el precio lo marcan las llamadas sobre un contexto grande y los turnos que el sujeto gasta, no solo la escritura inicial de caché.
- **Coste**: dos paradas del dev-lead por dinero y la ronda de controles sin lanzar (`tests/sdd-implement-0399-green.md` §Veredicto).
- **Propuesta**: antes de cerrar la previsión de un escenario sin precio medido, lanzar un sujeto y tomar su coste real como precio por sujeto.
- **Verificada**: sí — contrastado con las tablas de coste de las dos evidencias.
- **Criterio de aceptación**: GIVEN un escenario nuevo con `sin precio medido` en `battery.mjs plan` WHEN se escribe la previsión de la spec THEN su fila cita el coste de un sujeto lanzado, no una estimación desde tokens.

### 3. Un molde que lee ficheros de fuera del repo rompió el gate de cierre y la CI

- **Qué pasó**: el molde `transcript` clona el repo en el commit de campo, con `sdd-kit.json` en 3.0.6, y lee los transcripts de `~/.claude/projects`. El gate de cierre salió rojo en `molds.test.ts`, por la versión del molde, y salió la Task 3. La revisión final marcó Critical que, sin transcripts (en la CI y en otra máquina), el molde rompía `molds.test.ts`.
- **Fuente**: `tasks.md` de la 0399 (`Revisión final:` con 1 Critical; Task 3 `5a9135e1a`); walkthrough de la 0399 §1 y §5.
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Review Focus»; también `skills/sdd-agent-writing/references/skill-testing.md` (montaje de moldes), sin regla para un molde con entradas de fuera del repo.
- **Por qué el kit no lo evitó**: el Review Focus del plan pensó en el formato del transcript y en el corte, no en la máquina sin transcripts. Ningún paso pregunta por las entradas externas de un molde.
- **Coste**: una task más, un Critical y una pasada de fix con re-revisión (sesión de revisión de 11,28 $, sin respaldo del reparto por hallazgo).
- **Propuesta**: en el Review Focus, una línea fija para todo molde o test que lea algo de fuera del repo: qué hace sin esa entrada.
- **Verificada**: sí — el Critical está en `tasks.md` y el arreglo, en el commit de cierre de la 0399.
- **Criterio de aceptación**: GIVEN un plan con un molde que lee de `~/.claude` WHEN se escribe su Review Focus THEN una línea dice qué hace sin esa entrada, y un test lo fija.

### 4. La guarda de identidad del arnés deja sin `tools.txt` a los escenarios de sesiones de campo, y la identidad `Fixture` distrae a los sujetos

- **Qué pasó**: el arnés se negó a guardar `tools.txt` (y algún `texts.txt`) en los 15 sujetos, con «la salida lleva el nombre o el email de git de la máquina». Esos datos venían de los ficheros de las propias sesiones de campo. El veredicto lo leí de los streams locales con un script aparte. Además, la identidad de git `Fixture` del sujeto hace fallar un test del pre-commit de la sesión de campo. Cuatro de los ocho sujetos del GREEN acabaron preguntando por eso, siempre con el ruling ya escrito.
- **Fuente**: `tests/sdd-implement-0399-red.md` y `tests/sdd-implement-0399-green.md` («Ruido del arnés»); la salida de `battery.mjs run`: «no se guarda rl1-1.tools.txt: la salida lleva el nombre o el email de git de la máquina».
- **Dónde en el kit**: `tests/headless/extract.mjs` (guarda de privacidad) y `tests/headless/lib.mjs` (identidad del sujeto).
- **Por qué el kit no lo evitó**: la guarda supone que el nombre de la máquina solo entra por la máquina, y en un clon de una sesión de campo ya viene en el repo.
- **Coste**: el veredicto sale del arnés como «sin evidencia» y se lee a mano (sin respaldo de minutos).
- **Propuesta**: con un molde de sesión de campo, que la guarda redacte el nombre en vez de negarse a guardar, y que el clon no herede tests que fallan con la identidad del sujeto.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN `rl1` montado WHEN el sujeto acaba THEN `battery.mjs verdict` da un veredicto de máquina para RL1 y RL2, sin leer los streams a mano.

### 5. Juntar los commits de una task choca con una evidencia que cita el kit medido por commit

- **Qué pasó**: el GREEN saca `KIT_DIR` de `git archive <commit>:dist`. La evidencia cita `a91f3da10` y `5bf66440b` como el kit medido. Por eso la Task 2 se queda en tres commits sin juntar, aunque `commit-milestones.md` pide un commit por task.
- **Fuente**: walkthrough de la 0399 §3; `tests/sdd-implement-0399-green.md`.
- **Dónde en el kit**: `skills/sdd-implement/references/commit-milestones.md`, hito «Task N».
- **Por qué el kit no lo evitó**: la regla de reescribir los sha citados cubre las líneas de revisión, no la evidencia de una campaña que necesita el árbol de ese commit.
- **Coste**: ninguno medido, más allá de una nota en el walkthrough.
- **Propuesta**: que la evidencia cite el árbol (`git rev-parse <commit>:dist`), que sobrevive al squash, en vez del commit.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una task con dos rondas de GREEN WHEN se junta en un commit THEN la evidencia sigue identificando el kit medido de cada ronda.

## Lo que hice por iniciativa propia

- Antes de lanzar cada GREEN comprobé con un script que la sustitución metía el texto medido en todas las cargas de la skill (1 en `rl1`, 8 en `rl2`, ninguna con la frase vieja). Funcionó y evitó medir texto viejo.
- Ante el GREEN rojo, nombré la clase del fallo con el Art. II antes de la ronda 2, como pide «The code is wrong», y la ronda cambió de forma en vez de reescribir la frase.

## Funcionó, no tocar

- La parada por coste con opciones numeradas: el dev-lead decidió dos veces en una palabra.
- El molde de transcript reanudado: reprodujo los dos fallos de campo con `develop` (RED rojo), donde seis RED con sujetos recién arrancados habían salido limpios.
- `sdd review session`: corrió el gate, los dos ejes, la pasada de fix y la re-revisión en un proceso aparte, y devolvió un informe que se podía cerrar.

## Menores

- La marca `kit: … sustituye: «…»` tiene que nombrar lo que quita el bloque, no el principio del bloque; `kit:copies` lo dice bien («el bloque quita «Deviating…»») — `skills/sdd-agent-writing` no lo dice.
- `sdd roadmap check` pide `--path`; el pre-commit usa `moon run kit:roadmap` — no localizado en la skill que lo nombra.
