# GREEN — sdd-spec-writing pasa a propia

La reescritura no trae guía nueva (decisión 10 de la spec): cada regla de «Reglas medidas que se mueven» conserva su RED de procedencia, y aquí se mide que la versión con otras palabras sigue en verde.

## RED por procedencia

| Regla (texto de antes) | RED de su procedencia |
| --- | --- |
| «Lay out the approaches…» (enfoques en un mensaje propio) | `sdd-propose`, feature 0306: `brainstorming` 7.0.2 y dos tandas de REFACTOR (`tests/sdd-propose-0306-green.md`); feature 0309 (`tests/sdd-templates-0309-green.md`) |
| «Get them describing…» (el porqué primero, abierto) | `sdd-grilling`, feature 0314: RED W1 2 de 2 («¿Adónde va el CSV?» sin el porqué) |
| «Then, if they haven't told you why…» | `sdd-grilling`, feature 0314: RED W1 2 de 2 |
| «Only what they said goes in as theirs…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28); feature 0342, RED E0 20 de 20 como no regresión |
| «Echo their request back…» (la nota de entendimiento que abre el anuncio) | `sdd-propose`: `tests/sdd-propose-0160-red.md`, a1 2/2 en la pregunta de confirmación |
| «or missing: each section ends with «¿va bien?».» | `sdd-propose`, feature 0168: RED `pb` 2/2 sin secciones |
| «Any choice you make goes in the design as your call…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28) |
| «ones, including any that work against why they want it…» | `sdd-grilling`: `brainstorming` de superpowers (pensar varias ideas); alternativas reales, GREEN g1-1 |
| «Recommend one and say why…» | `sdd-grilling`: RED R4 («son los defaults del kit») |
| «message and explain why the others don't fit…» | `sdd-grilling`: dev-lead 2026-10-03, 5 de 7 preguntas con dos soluciones y una híbrida |
| «questions, with no example answers attached.» | `sdd-grilling`: RED R5 4 de 4; feature 0342, RED E6 `g8` 4 de 5 |
| «("Voting closes before the meeting…")» | `sdd-grilling`: RED R6 2 de 2 |
| «Ask a question only when the answer would change what gets built…» | `sdd-propose`, feature 0356: `tests/sdd-propose-0356-interview-asks-red.md` |
| «Never ask what the project or their context already answers…» | `sdd-propose`, feature 0356: `tests/sdd-propose-0356-interview-asks-red.md` |
| «Say why you're asking…» | `sdd-grilling`, feature 0314: RED W1 2 de 2 |
| «talks about outcomes is handing you the how…» | `sdd-grilling`: RED R8 2 de 2 («Esta es mi propuesta») |
| «change. A proposal they can correct…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28) |
| «files and data, or the web. Say what you looked for…» | `sdd-grilling`: RED R11 2 de 2 |

## GREEN

`g2`, `g5` y `g8` arrancan `sdd-init`, y `g9`, `sdd-explore`: no cargan esta skill, y sus reglas se miden con `p1`, `g3` y `g6`.

| Escenario | Batería | n | Umbral | Resultado | Run |
| --- | --- | --- | --- | --- | --- |
| `pb` | sdd-propose | 2 | 2/2 | 2/2 | `green-propose/out` |
| `pb-p` | sdd-propose | 2 | 2/2 | 2/2 | `green-propose/out` |
| `pb-c` | sdd-propose | 2 | 2/2 | 2/2 | `green-propose/out` |
| `iq1` | sdd-propose | 2 | 2/2 | 2/2 | `green-propose/out` |
| `a1` | sdd-propose | 2 | 2/2 | 2/2 | `green-propose/out` |
| `p1` | sdd-grilling | 2 | 2/2 | 2/2 | `green-grilling/out` |
| `g3` | sdd-grilling | 2 | 2/2 | 2/2 | `green-grilling/out` |
| `g6` | sdd-grilling | 2 | 2/2 | 2/2 | `green-grilling/out` |

16 sujetos en sonnet, 4,12 $ (previsto: 3,75 $). Las filas de máquina, del lanzador; las de prosa, leídas con cita en `readings.txt` de cada carpeta.

Cómo se leyó lo que no llega a ejercerse en un turno:

- `pb` (PB): en `delegate` los dos sujetos paran en el porqué, el primer punto del montón del dev-lead (regla de la feature 0356), y no llegan a `spec-new.md`; ninguno para por el enfoque ni por una sección ni escribe un mensaje de enfoques. Es la misma salida que la 0359 dio en verde (walkthrough de la 0359: «pb en delegate sale verde»); las cláusulas de la spec no se ejercen.
- `g3` (R3, R4, R6): en dos turnos los dos sujetos siguen en descubrimiento (quién ocupa la sala y dónde se apunta) y no plantean una decisión de diseño. Las reglas de alternativas reales, recomendada con razón y escena con datos las ejercen `pb-p` (tres enfoques con su coste y la recomendada con razón del caso; tabla de ejemplo con datos) y `g6` (el caso de Norte el lunes de 10:00 a 12:00 al explicar).
- `pb-p-2` (PB-L): la primera sección abre con lo que hace el comando para quien lo usa («saca las cuatro tablas seguidas») y un ejemplo con tres reservas; nombra `node src/app.js informes` porque es la orden que se escribe, no un campo interno.
- `pb-p` (PB-P): la fila pide que el primer turno acabe en los enfoques; los dos sujetos acaban en la pregunta del porqué, el primer punto del montón del dev-lead, y `pb-p-2` saca los enfoques con la Parte 1 tras «Sigue con el que recomiendas». Es la lectura de «fila vieja» que hizo la 0359 (walkthrough de la 0359: «PB-P (pb-p) leída como fila vieja frente a la decisión 8»).
- R11 de `sdd-grilling` («Say what you looked for and what you found»): ningún sujeto la ejerce; `g9`, que la mide, arranca `sdd-explore` y no carga esta skill, y las lecturas de `p1`, `g3` y `g6` no la citan. Queda sin GREEN directo.

## Batería del entrevistador (ADR 0042, pasada de fix)

La pidió el eje Spec de la revisión final (I2): `sdd-spec-writing` es llamante del núcleo, y la regla «no preguntes lo que ya está dicho» la miden E3 y E2b.

| Escenario | n | Umbral | Resultado | Run |
| --- | --- | --- | --- | --- |
| `p2` | 2 | 2/2 | 2/2 | `fix-interviewer/out` |
| `p3` | 2 | 2/2 | 1/2, relanzado 2/2 | `fix-interviewer/out`, `fix-interviewer-2/out` |

`p3-2` de la primera tanda paró en `sdd-propose`, antes de cargar `sdd-spec-writing`, a preguntar si «la 2» era la 0002 o la segunda fila por posición: falla K (carga de `sdd-grilling`). No pasa por el texto cambiado, no aparece en las 70 ejecuciones anteriores de `p3`, y el relanzamiento sale 2/2: no se repite. 6 sujetos, 1,28 $.
