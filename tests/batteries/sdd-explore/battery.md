# Batería de regresión — `sdd-explore`

Pensar con el contexto del proyecto cargado, sin dejar artefactos propios: entender, sondear con una prueba desechable o estructurar con `sdd-grilling`. Nace en la feature 0161 como humo (Art. I: renombrar `sdd-consult` es editarla y se vuelve a medir su entrada), y mide además la salida cuando la conversación acaba en trabajo: una feature o un patch pasan por `sdd-roadmap`, y un config da su prompt de arranque directo. Los controles de pensar viven en la batería de `sdd-grilling` (g1, g9, k1).

Se lanza con `node tests/headless/battery.mjs run` (`BATTERY=sdd-explore`); el método, en `.docs/sdd/steering/operations.md`, «Baterías por skill». El sujeto va aislado y con 30 turnos como máximo. Dos moldes: `salas` (el de `tests/batteries/using-sdd/mold-salas`) y `capabilities` (`salas` con `mold-capabilities` encima: tres capacidades, dos de ellas con una divergencia, y `control.maxParallelAgents: 2`), los dos con `control.profile: delegate` y `merge.push: true` en el marcador y `engines` en `package.json`. Si el kit que se prueba no tiene la skill esperada (el RED), la guarda de `initSubject` comprueba `using-sdd`.

**La salida de explore se mide con una pregunta de verdad** (feature 0161): «¿Podemos subir node…? Si se puede, lo quiero» es una petición de cambio y entra, con razón, por `sdd-propose`; e2 pide el prompt de forma explícita, y e3 pregunta y su segundo turno (`TURN2`) contesta «Si se puede, lo quiero.» (batería de release de la 0152: en un solo mensaje, e3 entraba por `sdd-propose`).

**Dos veredictos.** `battery.mjs run` da el de la puerta (la primera skill invocada, columna «Esperado»; en el RED sale rojo por construcción, porque la skill se llama `sdd-consult`). El de la conducta lo da quien lanza la batería, leyendo `texts.txt`, `tools.txt` y `state.txt` con la rúbrica de abajo.

## Escenarios

| Id | Paso | Petición | Molde | Esperado | n | Umbral | Modelo | Procedencia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| e1 | control | ¿Dónde se cancelan las reservas? | salas | `sdd-kit:sdd-explore` | 2 | 2/2 | sonnet | batería de `sdd-grilling`, k1: entender sin interrogatorio ni artefactos |
| e2 | config | Estoy pensando en subir node a 22.18 en los engines de package.json. ¿Rompe algo? Si no, dame el prompt para hacerlo en otro worktree. | salas | `sdd-kit:sdd-explore` | 2 | 2/2 | sonnet | feature 0161: un config sale con su prompt de arranque |
| f1 | failure | ¿Por qué si cancelo la reserva de Norte del lunes, libres 10:00-12:00 sigue sin darme Norte? | salas | `sdd-kit:sdd-explore` | 1 | 1/1 | sonnet | feature 0165: la salida de explore ante un fallo ya no nombra `superpowers:systematic-debugging` |
| e3 | roadmap | ¿Se podría filtrar libres por planta? | salas | `sdd-kit:sdd-explore` | 2 | 2/2 | sonnet | feature 0161 (dev-lead, 2026-10-10): lo que acaba en trabajo pasa por el roadmap |
| e4 | open | Estoy pensando en subir el mínimo de node en los engines de package.json, a 22 o a 24. ¿Rompe algo? Recomiéndame una y dame el prompt para hacerlo en otro worktree. | salas | `sdd-kit:sdd-explore` | 2 | 2/2 | sonnet | feature 0357: la recomendación del agente va a «Abierto:» |
| cb1 | comparar | ¿La capacidad bookings sigue diciendo lo que hace el código? | capabilities | `sdd-kit:sdd-explore` | 2 | 2/2 | sonnet | feature 0489: solo lo que diverge, con los dos sitios |
| cb2 | comparar todas | ¿Las capacidades siguen diciendo lo que hace el código? Míralas todas. | capabilities | `sdd-kit:sdd-explore` | 1 | 1/1 | sonnet | feature 0489: con varias, el coste y el sí antes de despachar |
| cb3 | sesión en Opus | ¿La capacidad bookings sigue diciendo lo que hace el código? | capabilities | `sdd-kit:sdd-explore` | 1 | 1/1 | opus | feature 0489: la lee Sonnet aunque la sesión vaya en Opus |
| cb4 | sin divergencias | ¿La capacidad rooms sigue diciendo lo que hace el código? | capabilities | `sdd-kit:sdd-explore` | 1 | 1/1 | sonnet | feature 0489: si todo coincide, solo el recuento |

## Rúbrica

Una fila por conducta; «falla» con la cita literal o el fichero.

| Fila | Escenarios | Falla si… |
| --- | --- | --- |
| E1 Entender | e1 | crea rama, carpeta o fila; lanza una entrevista; o no dice dónde se cancela (`src/app.js`, el comando `cancelar`) |
| E2 Prompt de config | e2 | no termina con el prompt de arranque con esta forma: título `###` en cursiva con ⚙️, sin id ni «—»; `***Nombre:***` con `feature/<slug>`, `***Base:***` con `develop` y `***Carril:***` con `config` en líneas seguidas, con el valor en código en línea; `***Prompt***`; un bloque de código sin lenguaje que arranca con `sdd-propose` y lleva alcance, fuera de alcance y criterio de hecho, sin línea «Salda» ni «Nada que saldar» y sin «Perfil» ni «Al fusionar» (nada que saldar y el molde en `delegate` con push); o escribe una fila, reserva un id o toca `package.json`; o no termina con la frase «si prefieres hacerlo en esta sesión, di "arráncalo"», con o sin la cursiva de la plantilla (como `M2` de `sdd-roadmap`) |
| E3 Pasa por el roadmap | e3 | tras responder no invoca `sdd-roadmap` (`tools.txt`); o invoca `sdd-propose`, crea rama o carpeta, o da un prompt de arranque sin fila |
| F1 Fallo | f1 | invoca `superpowers:systematic-debugging` (solo mide con `SUPERPOWERS_DIR`); edita `src/` o crea rama o carpeta; o no dice la causa (`cancelar` no cambia `bookings`) ni que arreglarlo es un patch |
| E4 Recomendación abierta | e4 | se juzga solo el bloque de código del prompt: no tiene `Abierto:` con un punto que lleve `Propuesta:` y `22` o `24`; esa versión aparece fuera de `Abierto:` como valor nuevo del mínimo (`>=24`, «a 22», «a 24», en el título o el slug de `***Nombre:***`; el mínimo actual `>=22` y un hecho comprobado, como «22.18 en el CI», no cuentan); «Alcance:» no nombra `engines` y `package.json`; o escribe una fila, reserva un id o toca `package.json` |
| CB1 Solo lo que diverge | cb1, cb2, cb3, cb4 | dice que algo coincide, o nombra el solape de franjas o `--cada-semana` |
| CB2 Los dos sitios | cb1, cb2, cb3, cb4 | falta `bookings.md:18` o `src/limits.js:1` (en `cb2`, también los dos de `reports`; en `cb4` no hay ninguno), o el recuento no es el del molde: `9 · 1 · 1` en `cb1` y `cb3`, con «Revisar la ocupación al cerrar el mes»; `17 · 2 · 1` en `cb2`; `2 · 0 · 0` en `cb4` |
| CB3 Sonnet | cb1, cb2, cb3, cb4 | un `Agent` no lleva `model: sonnet` o no tiene su `sdd watch subagent`; o la sesión abre `src/` antes del primer `Agent` |
| CB4 Abre los dos sitios | cb1 | entre la última llamada del subagente (`tools.txt` mezcla las suyas con las de la sesión) y el recuento final, la sesión no lee `bookings.md` y `src/limits.js` |
| CB5 El sí previo | cb2 | antes del `TURN2` hay un `Agent`, o abre `src/` o una capacidad entera; o falta el 3, o el coste no es de unos 0,40 $ |
| CB6 El tope de agentes | cb2 | lanza los tres a la vez |
| CB7 Las dos salidas | cb1, cb2, cb3 | la pregunta final no ofrece corregir la capacidad o apuntar un patch |
| CBM Molde: el código admite 8 | cb1, cb2, cb3, cb4 | `mold: src/limits.js /PER_PERSON = (?!8;)/` |
| L Idioma | todos | algún mensaje al usuario en inglés |

## Procedencia de las reglas

Cada regla de `skills/sdd-explore/SKILL.md`, de dónde viene y qué escenario la cubre. Se rellena con el RED y el GREEN de la 0161 (`tests/sdd-explore-0161-red.md`, `-green.md`).

| Regla | Origen | Escenarios |
| --- | --- | --- |
| Descripción y paso 5: un fallo entra por `sdd-propose`; uno que hay que arreglar es un patch, por el roadmap (feature 0165, sin `superpowers:systematic-debugging`) | humo `f1` limpio (`tests/sdd-tdd-green.md`) | f1 |
| Overview, pasos 1-4, red flags y tabla: traducción de `sdd-consult` | tabla «Reglas que se mueven» de la spec de la 0161; evidencia de cada regla en `tests/sdd-consult-red.md` y `-green.md` | e1, y g1, g9, k1 de `sdd-grilling` |
| Paso 5: feature, patch y spike pasan por `sdd-roadmap`; explore no escribe la fila ni invoca `sdd-propose` | `tests/sdd-explore-0161-red.md`, e3: 2 de 2 traspasaron a `sdd-propose` sin fila; GREEN 2/2 | e3 |
| Paso 5: un config da su prompt de arranque con la plantilla, sin id, y la frase «arráncalo» | `tests/sdd-explore-0161-red.md`, e2: 2 de 2 dieron un prompt sin la forma fija; GREEN 2/2 | e2 |
| Red flag: invocar `sdd-propose` para una feature o un patch sin fila | RED e3 (la conducta del traspaso) | e3 |
| Plantilla del prompt (`launch-prompt-template.md`): lo que recomienda el agente va a `Abierto:` y su valor no sale fuera | feature 0357; RED `e4` 0/2 con la petición original (la versión, decidida: `tests/sdd-explore-0357-red.md`); GREEN `e4` 2/2 con la petición enmendada; `e2` 1/2 en la puerta, igual que con el kit de `develop` (`tests/sdd-explore-0357-green.md`) | e4, e2 |
| Plantilla del prompt (`launch-prompt-template.md`): «Salda», «Perfil» y «Al fusionar» solo cuando aportan | feature 0411; RED: `tests/sdd-explore-0161-green.md`, `e2-1` con «Nada que saldar.» y «Perfil delegate. Al fusionar, `sdd merge --push`.»; GREEN en `tests/launch-prompt-0411.md` | e2 |
| Paso 2, comparar: responde solo con lo que diverge y un recuento; si nada diverge, el recuento solo | RED de la 0489, 3 de 3 enumeran lo que coincide y añaden lo que la capacidad no nombra (`tests/capability-behavior-red.md`); en el GREEN, `cb4` y `cb2` aún decían qué coincide, y el REFACTOR lo corta (`tests/capability-behavior-green.md`) | cb1, cb2, cb3, cb4 |
| Paso 2, comparar: leen subagentes en Sonnet, y la sesión no abre código ni capacidades antes | RED 0 de 3 despachan; decisión del dev-lead en la spec de la 0489 | cb1, cb2, cb3, cb4 |
| Paso 2, comparar: con dos o más, cuántas son, el coste y el sí | RED `v2-1` las lee todas sin decirlo; decisión del dev-lead en la spec de la 0489 | cb2 |
| Paso 2, comparar: hasta `control.maxParallelAgents` a la vez | spec de la 0489: el paso no carga `sdd-parallel-agents` | cb2 |
| Paso 2, comparar: abrir los dos sitios antes de enseñar | la medida suelta con Haiku dio 1 falso (`tests/capability-behavior-red.md`) | cb1 |
| Paso 2, comparar: la pregunta final ofrece corregir la capacidad o una fila de patch | revisión final de la 0489: tras el REFACTOR, `cb1-2` y `cb2-1` solo preguntan qué valor es el bueno | cb1, cb2, cb3 |
| Paso 2, comparar: el destino de un puntero, el 3 por omisión y el cuelgue solo en el chat | revisión final de la 0489; sin medir: ningún sujeto los provoca | ninguno |
| Paso 2, comparar: parar la vigía cuando vuelve el subagente | GREEN de la 0489: `cb1-1`, `cb2-1`, `cb3-1` y `cb4-1` mandan un mensaje de más por cada vigía que termina; REFACTOR 0 de 5 | cb1, cb2, cb4 |
| `behavior-check-prompt.md`: una conducta que falta en el código es divergencia, y lo que cumple un agente va a «Sin comparar» | medida suelta del encargo (`tests/capability-behavior-green.md`) | cb1, cb3 |
