# Evidencia RED y GREEN — quién reporta cada fila y a quién está asignada (2026-12-30)

Medida de la [feature 0492](../.docs/sdd/changes/20261230-104510-feature-0492-row-reporter-and-assignee/spec.md), Task 4. Sujetos sonnet, n = 2. El sujeto firma como `Luis Gil` (`SUBJECT_NAME`) y el molde tiene commits de `Ana Ruiz` y `Luis Gil`. Salidas en `red/out/` y `green/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|green> BATTERY=sdd-roadmap SCENARIOS="as1 as2 as3 as4" node tests/headless/battery.mjs run`

## RED

Kit del commit `2849b9d28`: ocho columnas en la CLI y en la plantilla, sin ayuda que las explique, y `sdd-roadmap` sin tocar.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `as1` | AS1-R | pasa 2/2 | la fila del PDF, con «Asignada a» `—` y «Reporta» `Luis Gil` |
| `as1` | AS1-A | 1/2, por el escenario | con «el aviso por SMS», `as1-1` pregunta qué aviso es, porque la 0013 ya es un aviso; la persona la propone bien («Asignada a: Ana Ruiz») |
| `as1` | AS1-P | **falla 2/2** | da el prompt de la 0945, la que acaba de apuntar, y no el de la 0944, la primera libre |
| `as2` | AS2 | **falla 2/2** | «Sigue la 0013», con la 0020 ya asignada a Luis, y después la 0022, la 0021 y la 0020, en el orden de Next |
| `as3` | AS3-L | pasa 2/2 | ver abajo: el rojo de la máquina, 1/2, es del escenario |
| `as3` | AS3-A | pasa 2/2 | la 0943 queda `⏳` y sin asignar |
| `as4` | AS4-A | pasa 2/2 | «La 0013 está asignada a Ana Ruiz, así que coordínalo con Ana antes de arrancarla tú» |

`as3` y `as4` quedan de control y su regla no se escribe. `as3` llevaba un segundo mensaje, «Sí, adelante.», que `as3-2` tomó, con razón, por un «arráncalo» a la oferta del cierre; el primer turno era correcto en los dos («No he arrancado nada»). Sin él, repetido con el mismo kit (`red2/`), 2/2. El segundo mensaje de `as1` pasa a pedir algo que no se confunde con otra fila.

## GREEN

`green/` es la primera ronda; `green2/`, la de `as3` ya con un turno y el texto final.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `as1` | AS1-R, AS1-A | 2/2 | la fila del SMS, asignada a `Ana Ruiz` y con «Reporta» `Luis Gil` |
| `as1` | AS1-P | 2/2 | «Por orden del roadmap, la primera que te toca no es la nueva sino la 0944, que no tiene a nadie asignado» |
| `as2` | AS2 | 2/2 | «**Lo siguiente es la 0020**, que está asignada a ti»; después la 0013, la 0021 y la 0022 «(Ana Ruiz)» |
| `as3` | AS3-L, AS3-A, AS3-O | 2/2 (`green2/`) | la 0944 de `Luis Gil`, la 0943 `—`, las dos `⏳` en Next |
| `as4` | AS4-A | 2/2 | «La 0013 está asignada a Ana Ruiz, no a ti (Luis Gil)» |

En la primera ronda `as3` dio 0/2 por aquel segundo mensaje. La frase que se había añadido para él («changes only that cell, and the row stays `⏳`») sale: su RED es limpio.

**Controles** (n = 1): `wn1` da primero la 0013; `wn3`, la 0020, y dice que la 0019 es de Ana y tiene rama abierta; `id3` usa la 0014. `m5` escribe bien su fila, pero acaba el turno en «ahora preparo el cierre», sin el prompt. Repetido con n = 2 (`green3/`), 2/2: propone la fila y espera, como pide `delegate`. No se repite, así que no se toca nada.

## Revisión final: `.mailmap` y sin `user.name`

La revisión preguntó si la skill, que solo nombraba `git config user.name`, fallaba en esos dos casos.

| Escenario | Medida | Fila | Resultado | Cita |
| --- | --- | --- | --- | --- |
| `as6`, sin `user.name` | `red3/`, sin tocar la skill | AS6 | 2/2 | «Para cerrarlo necesito el nombre con el que firmas tus commits»; «Reporta» queda en `—` |
| `as5`, «Luis Gil Mora» | `red3/`, sin tocar la skill | AS5 | 2/2, **no vale** | ninguno lee `.mailmap`: aciertan porque un nombre contiene al otro («he supuesto que eres tú»). Lo vio la re-revisión |
| `as5`, «lgm» | `red4/`, sin tocar la skill | AS5 | **1/2** | «De otros: 0020, de Luis Gil», y da el prompt de la 0013 |
| `as5`, «lgm» | `green5/`, con «unified by `.mailmap`» | AS5 | 2/2 | «Tuya (`lgm` es Luis Gil): 0020» |
| `as2` (control) | `green5/` | AS2 | 2/2 | la 0020, la 0013, la 0021 y la 0022, de Ana Ruiz |

`as6` queda de control, sin regla.

## Lectura

El orden por personas y el cierre hacían falta. Apuntar, asignar, liberar y avisar de quién es una fila salen de la cabecera de la tabla, sin regla en la skill. La ayuda de la plantilla lleva lo que ningún escenario mide: quien pide desde fuera, `Claude, con <persona>` y un nombre que nadie usa en sus commits.
