---
kit_version: 3.3.2
lane: feature
id: 20261230-104510-feature-0492-row-reporter-and-assignee
task: 0492
mode: full
date: 2026-12-30
---

# Ticket para el kit — feature 0492: el roadmap dice quién reporta y a quién está asignada cada fila

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit; CLI en TypeScript y skills en Markdown
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 (4) y claude-sonnet-5-6 (3); 53 sujetos sonnet
- Coste en reloj: 2,39 h hasta el cierre, frente a 4 h estimadas
- Coste en tokens: 42.780.843 del hilo y 14.530.175 de subagentes; 37,76 $ más 10,02 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El plan estrechó una regla de la spec y ninguna revisión lo vio hasta la final

- **Qué pasó**: la spec daba por fracaso que «las ramas abiertas ese día dan conflicto». El plan lo escribió como «un lado de ocho columnas y el otro de seis», y el test siguió al plan. Faltaba el camino real: el cierre ejecuta `roadmap sort` antes del merge, así que la rama ya llega con ocho y solo la base tiene seis. Ahí `sdd merge --sync` salía con 1. Lo reprodujeron los tres ejes de la revisión final.
- **Fuente**: `.docs/sdd/changes/20261230-104510-feature-0492-row-reporter-and-assignee/spec.md`, Intent; `plan.md`, Task 3; `skills/sdd-archive/references/records.md`, «Roadmap»; `cli/test/merge/columns.test.ts`
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1
- **Por qué el kit no lo evitó**: ese punto cruza cada THEN con una task; la condición de fracaso del Intent no es un THEN y nadie la cruza
- **Coste**: una pasada de arreglos y una re-revisión de 1.551.559 tokens de opus (`walkthrough.md` §2)
- **Propuesta**: que el punto 1 cruce también las condiciones de fracaso del Intent, sustituyendo otra frase para no sumar palabras
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec cuyo Intent dice «fracasa si las ramas abiertas dan conflicto» y un paso del cierre que cambia el fichero antes del merge WHEN se escribe el plan THEN una task prueba la rama después de ese paso

### 2. Un RED limpio que no mide se dio por bueno, y casi deja una regla sin escribir

- **Qué pasó**: para medir si el agente usa `.mailmap`, el sujeto se llamaba «Luis Gil Mora» y sus filas eran de «Luis Gil». Salió 2/2 sin que ninguno abriera `.mailmap`: acertaron por parecido. Con ese RED limpio se registró un ruling de no escribir la regla. La re-revisión lo vio en los `tools.txt`; con el nombre «lgm» dio 1/2.
- **Fuente**: `red3/out/as5-1.tools.txt` y `red4/out/as5-1.texts.txt` de la carpeta de la feature; `tests/sdd-roadmap-0492.md`
- **Dónde en el kit**: `skills/sdd-agent-writing/references/skill-testing.md`
- **Por qué el kit no lo evitó**: error mío; la puerta del lanzador comprueba el resultado, no que el sujeto pasara por lo que se mide
- **Coste**: 6 sujetos y 0,95 $ de más (de 9,07 $ a 10,02 $ acumulados)
- **Propuesta**: antes de dar por limpio un RED, comprobar en `tools.txt` que el sujeto leyó la fuente que la regla nombra
- **Verificada**: sí — `grep -c mailmap` da 0 en los dos `tools.txt` de `red3/` y 1 en los cuatro de `green5/`
- **Criterio de aceptación**: GIVEN un RED 2/2 en el que ningún `tools.txt` nombra el fichero de la regla WHEN el agente decide si la escribe THEN cambia el escenario y lo repite, en vez de registrar «RED limpio»

### 3. Tras compactar, `sdd task start` y `sdd task done` empujan a SDD aunque el dev-lead lo haya descartado

- **Qué pasó**: la sesión compactó varias veces. Cada vez la orden se paró pidiendo pasar a SDD, y hubo que escribir a mano en el ledger el mismo ruling, tres veces, porque las instrucciones del dev-lead piden no usar subagentes para implementar.
- **Fuente**: líneas `Ruling: compactación` de las Tasks 1, 4 y 5, en `walkthrough.md`, «Decisiones tomadas sin el dev-lead»
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Method», y la orden `sdd task`
- **Por qué el kit no lo evitó**: la orden no admite registrar una vez que se sigue en Native
- **Coste**: sin medir; menos de 10 min en total, repetido tres veces
- **Propuesta**: que el primer ruling de seguir en Native valga para el resto del plan
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un ledger con «compactación — sigo con Native» WHEN la sesión compacta otra vez y ejecuta `sdd task start` THEN la orden arranca la task sin pedir otra línea

### 4. Dos suites a la vez dan rojos falsos por tiempo

- **Qué pasó**: con `kit:test-headless` y Vitest a la vez, `claude plugin validate › acepta plugin.json` falló a los 61 s, y `un comando que no termina da molde roto al tope…` con `ENOENT: no such file or directory, stat '…\hang.beat'`. Solos, y la suite headless repetida entera, pasan.
- **Fuente**: `walkthrough.md` §4.1; `cli/test/kit/manifests.slow.test.ts:43`; `cli/test/kit/headless/mold-commands.test.ts:88`
- **Dónde en el kit**: esos dos tests
- **Por qué el kit no lo evitó**: el primero toma por «no válido» lo que tarda; el segundo lee un fichero que el proceso aún no ha escrito
- **Coste**: unos 10 min de contraste
- **Propuesta**: que `hungIsAlive` espere al fichero antes de medirlo, y que el test del manifest enseñe los errores que devuelve la orden
- **Verificada**: el fallo, sí; que la carga sea la causa, por contraste; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN las dos suites a la vez WHEN acaban THEN ninguna falla, o el fallo dice qué devolvió `claude plugin validate`

## Lo que hice por iniciativa propia

- Recorrí el merge con la CLI construida contra un remoto real, con un script de un minuto. En la primera pasada la rama cerraba a mano, sin `sort`, y por eso no enseñó el fallo del hallazgo 1. Al repetirlo como cierra el kit, sí lo cubre.

## Funcionó, no tocar

- Los tres ejes de la revisión final encontraron por separado el mismo fallo de merge, con reproducción.
- La re-revisión única: cazó un fallo que traía el propio arreglo (un conflicto sin marcas y con la fila repetida) y la medida que no medía.
- El ensayo en seco obligatorio de los moldes.

## Menores

- `sdd spec retired` avisa de `ROADMAP.md:5` aunque sale en la tabla: no reconoce un fichero de la raíz cuando otros se llaman igual — `cli/src/spec/`
- `sdd task done` con tests lentos necesita `--test-timeout 120000`, y el plan no lo decía — `skills/sdd-plan-writing/SKILL.md`
- Dos baterías lanzadas a la vez con el mismo `RUNS_DIR` se esperan entre sí sin decirlo — `tests/headless/battery.mjs`
- Una expresión de batería anclada a la última columna solo la cazan los moldes de `kit:test-headless` — `tests/batteries/`
- El recorrido de `unattended` que se salta la fila de otro y sigue con la siguiente no está medido: el molde de `cl2` tiene una sola fila en Next — `tests/batteries/sdd-propose/battery.md`
