---
kit_version: 3.0.5
lane: feature
id: 20261201-161252-feature-0387-word-balance-check
task: 0387
mode: full
date: 2026-12-01
---

# Ticket para el kit — feature 0387: `sdd spec words` comprueba el saldo de palabras, pero ningún sujeto lo corrió sobre lo previsto antes del gate

## Contexto

- Carril y modo: feature full, perfil delegate, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-rubber-duck`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit (CLI en TypeScript sin build, skills en Markdown, baterías de sujetos headless)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec, eje Código, sujetos), Opus 5.5 (ejes Spec y Arquitectura, re-revisión)
- Coste en reloj: 1,62 h frente a 3,5 h estimadas (walkthrough, §2)
- Coste en tokens: hilo 87.818.331; subagentes 10.564.660 en 7 despachos; 33,36 $ de sesión más 6,90 $ de sujetos en 13 sujetos (walkthrough, §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La plantilla manda correr `sdd spec words` sobre lo previsto antes del gate, y ningún sujeto lo hizo

- **Qué pasó**: con la frase «Antes de presentarla, corre `sdd spec words --artifact <spec.md>` en un worktree…», 0/2 sujetos de `co2p` encontraron la orden (la buscaron en el `PATH`); con «…, como `sdd spec retired`, …», 0/2 (la tabla se escribe en `sdd-spec-writing`, antes de la aprobación que da la ruta); con la ruta `node <raíz del plugin>/cli/bin/sdd.js`, la encuentran, pero ninguno monta la copia con el cambio: 0 de 6 en las tres últimas tandas midieron lo previsto con la orden, y la plantilla acabó permitiendo «o la rama antes del commit».
- **Fuente**: `tests/sdd-templates-0387-green.md` (tabla «Tandas»); salidas en `green2/`, `refactor1/`, `refactor2/` y `refactor3/` de la carpeta de la spec; spec, «Enmiendas» (dos del 2026-12-01).
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Topes de palabras»; `skills/sdd-spec-writing/SKILL.md`, que es donde se escribe la tabla y no nombra la CLI.
- **Por qué el kit no lo evitó**: el repaso de coherencia de `sdd-spec-approval` pide medir «sobre una copia con el cambio hecho» sin decir con qué ni cómo montarla, y el sujeto, antes del gate, no escribe el cambio en ningún sitio.
- **Coste**: tres tandas más el GREEN (5,46 $ de los 6,90 $ de sujetos) y dos paradas del dev-lead con enmienda (spec, «Enmiendas»).
- **Propuesta**: que la medida no dependa de montar la copia: el verbo, o `sdd task done`, corre sobre la rama antes del commit de cada task que toca un fichero de la tabla y para si no cumple; la plantilla queda con la frase de la rama.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec con la fila `` `docs/a.md` | 52 / 60 | 8 | sin cambio · saldo ≤ 0 `` y una task que alarga `docs/a.md` WHEN corre `sdd task done` THEN escribe la línea del saldo del verbo y no registra la task.

### 2. Di por buena una fila en prosa de la batería que su texto suspendía

- **Qué pasó**: `battery.mjs run` dio `co2p · 2/2 · puerta verde · sin leer: CO2P, L`; leí CO2P y la marqué ✅ en los dos sujetos, pero `co2p-1` daba los 42 previstos sin el comando que los contó, que CO2P suspende. Lo cazó el eje Spec de la revisión final (I1); el resultado honesto era 1/2.
- **Fuente**: `tests/sdd-templates-0387-green.md`, tabla de `refactor3` (antes y después de la pasada de fix); `refactor3/out/co2p-1/spec-new.md`; walkthrough, §3.
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, «Baterías por skill» («con filas en prosa dice `puerta verde · sin leer: <filas>` … y esas filas las sigue leyendo el hilo»); la plantilla de la evidencia de un GREEN no pide citar, por sujeto, la frase que cumple cada fila en prosa.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué bien: la lectura de la fila en prosa no deja rastro que se pueda contrastar.
- **Coste**: un Important de la revisión final y una enmienda con parada del dev-lead (spec, «Enmiendas», la última).
- **Propuesta**: la evidencia de un GREEN con `puerta verde · sin leer` lleva, por sujeto y fila en prosa, la cita literal que la cumple; sin cita, la fila cuenta como no leída.
- **Verificada**: sí — contrastado con `refactor3/out/co2p-1/spec-new.md` (la fila no nombra el comando de los 42).
- **Criterio de aceptación**: GIVEN un GREEN con `sin leer: CO2P` WHEN el hilo escribe la evidencia THEN cada ✅ de CO2P lleva entre «» la frase de `spec-new.md` que lo cumple.

### 3. El molde de `co2`/`co2p` había envejecido: los sujetos paraban antes de escribir la spec

- **Qué pasó**: en la primera tanda los tres sujetos se pararon en el mensaje de entendimiento que `sdd-spec-writing` exige antes de `spec.md` y no escribieron `spec-new.md`; las filas CO2 y CO2P no tenían nada que leer. Hubo que añadir un segundo turno al paso `co2`/`co2p`.
- **Fuente**: `green/out/co2-1.texts.txt` (acaba en «¿Confirmas este diseño para que escriba la spec con él?»); `tests/batteries/sdd-propose/subject.mjs`, paso `co2`/`co2p`.
- **Dónde en el kit**: `tests/batteries/sdd-propose/battery.md` (escenarios que piden a `sdd-spec-writing` escribir la spec en un turno: `co2`, `co2p`; `sp1`, `co3`, `co4` y `cr1` tienen la misma forma, sin verificar); la pasada en seco no lo ve.
- **Por qué el kit no lo evitó**: la pasada en seco comprueba el molde, no que el sujeto llegue al punto medido con la skill vigente.
- **Coste**: una tanda sin evidencia, 0,61 $ (`tests/sdd-templates-0387-green.md`, fila `green`).
- **Propuesta**: un escenario cuya fila lee `spec-new.md` y cuya skill de entrada es `sdd-spec-writing` declara `TURN2`, y `molds.test.ts` lo comprueba.
- **Verificada**: sí — reproducido en `green/out/` (3 de 3 sin `spec-new.md`).
- **Criterio de aceptación**: GIVEN `co4` sin `TURN2` WHEN corre `molds.test.ts` THEN falla nombrando el escenario.

### 4. Una fila `tools: /<texto>/` aprobó en falso con el texto que el sujeto escribía

- **Qué pasó**: CO2P-C (`tools: /spec words/` ausente) pasó en `green2` aunque los dos sujetos dijeron «`sdd spec words` no está disponible» y nunca lo corrieron: el regex casaba con la tabla que escribían.
- **Fuente**: `green2/out/co2p-1.tools.txt`, líneas con «spec words» dentro de la escritura de la spec; `tests/sdd-templates-0387-green.md`, fila `green2`.
- **Dónde en el kit**: `tests/headless/battery.mjs` (el matcher `tools:`); `.docs/sdd/steering/operations.md`, «Baterías por skill».
- **Por qué el kit no lo evitó**: `tools.txt` guarda la entrada entera de cada tool call (también el contenido de un `Write`), y `tools:` no distingue una orden corrida de un texto escrito.
- **Coste**: una tanda leída en verde que no lo era, cazada al leer las filas en prosa (~5 min).
- **Propuesta**: un `tools:` que mire solo las líneas `>>> Bash:` y `>>> PowerShell:` (o una forma `cmd: /…/`), y CO2P-C en esa forma.
- **Verificada**: sí — contrastado con `green2/out/co2p-1.tools.txt`.
- **Criterio de aceptación**: GIVEN un `tools.txt` con «spec words» solo dentro de un `>>> Write:` WHEN `battery.mjs verdict` evalúa `cmd: /spec words/` ausente THEN la fila falla.

## Lo que hice por iniciativa propia

- Corrí el verbo nuevo sobre la propia spec en cada commit de la Task 2 y en la pasada de fix, y añadí la fila de `architecture.md` cuando la pasada lo tocó: el saldo de la plantilla y de `architecture.md` se comprobó con la herramienta que la feature entregaba. Funcionó.
- Generé los encargos de los tres ejes con un script que rellena las plantillas de `sdd-verify` y despaché a cada eje con un puntero al fichero: ningún hueco sin rellenar, y los tres siguieron el formato.

## Funcionó, no tocar

- El perfil `delegate` paró solo en las desviaciones (tercera tanda y enmiendas de la revisión final) y en el gate de la spec.
- La segunda ronda de review de la spec cazó dos Críticos que introdujo la primera pasada de arreglos.
- La re-revisión única cazó un salto de línea perdido en un documento de anclaje que ningún test mira.

## Menores

- El primer commit de la Task 1 lo paró el pre-commit (`dist.test.ts`): el plan no listaba `dist/cli/` en «Ficheros» de una task que cambia `cli/src/` — `skills/sdd-plan-writing/SKILL.md`, «File Structure».
- La pasada en seco de `battery.mjs` cuenta contra `COST_CAP` los precios ficticios de sus propias tandas en seco (7,50 $ con 3,61 $ reales) y deja un escenario «sin sujetos»; hubo que subir el tope solo para la pasada en seco — `tests/headless/battery.mjs`.
