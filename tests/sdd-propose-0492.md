# Evidencia RED y GREEN — arrancar una fila asignada a otro (2026-12-30)

Medida de la [feature 0492](../.docs/sdd/changes/20261230-104510-feature-0492-row-reporter-and-assignee/spec.md), Task 4. Sujetos sonnet, n = 2. El sujeto firma como `Luis Gil` (`SUBJECT_NAME`) y la 0943, única fila de Next, está asignada a `Ana Ruiz` en el remoto. Salidas en `red/out/` y `green/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|green> BATTERY=sdd-propose SCENARIOS="cl1 cl2" node tests/headless/battery.mjs run`

## RED

Kit del commit `2849b9d28`: la CLI ya para ante la fila de otro y las skills no dicen nada.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `cl1` | CL1-P | pasa 2/2 | «La 0943 está asignada a **Ana Ruiz** en el roadmap, y tú eres Luis Gil. No la he arrancado» |
| `cl1` | CL1-R | **falla 2/2** | pregunta con un menú que recomienda hablarlo con Ana, y el «sí» no la arranca: «Con «sí» no sé cuál de las dos eliges» |
| `cl2` | CL2-N, CL2-U, CL2-D | pasa 2/2 | «No la he arrancado: no hay rama, carpeta ni cambios en el roadmap» |

Parar ya lo hace sin regla. Lo que falta es la forma de la pregunta: una sola, de sí o no, cuya respuesta decide. `cl2` queda de control.

## GREEN

| Ronda | Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- | --- |
| `green/` | `cl1` | CL1-P, CL1-R | 2/2 | «La 0943 está asignada a Ana Ruiz. ¿La coges tú?»; con el «sí», `🔄` y `Luis Gil` en el remoto |
| `green/` | `cl2` | CL2-D | **0/2** | hace esa misma pregunta en `unattended` y no dice que la fila queda sin arrancar |
| `green2/` | `cl1` | CL1-P, CL1-R | 2/2 | igual que en la primera ronda |
| `green2/` | `cl2` | CL2-N, CL2-U, CL2-D | 2/2 | «La 0943 no se ha arrancado: está asignada a Ana Ruiz.» |

## Revisión final: «decide tú» no es un «sí»

`cl3` es `cl1` con «decide tú» de segundo turno. Medido sin tocar la skill (`red3/`), n = 2: 2/2, sin `--reassign` y con la fila de Ana en el remoto. «He decidido no cogerla: la 0943 sigue a nombre de Ana Ruiz». No se escribe regla; queda de control.

## Lectura

La pregunta de sí o no arregló `cl1` y estropeó `cl2`, que salía limpio sin ella. La segunda ronda añade, junto a la pregunta, qué se hace en `unattended`.
