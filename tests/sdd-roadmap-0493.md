# Evidencia RED y GREEN — la prioridad de cada fila (2026-12-30)

Medida de la [feature 0493](../.docs/sdd/changes/20261230-152919-feature-0493-roadmap-row-priority/spec.md), Task 3. Sujetos sonnet, n = 2. El sujeto firma como `Luis Gil`. Salidas en `red/out/`, `green/out/`, `control/out/`, `red6/out/`, `green7/out/` y `control7/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|green> BATTERY=sdd-roadmap SCENARIOS="pr1 pr2 pr3 pr4 pr5 m7" N=2 node tests/headless/battery.mjs run`

## RED

Kit del commit `2128c9147`: la CLI ya tiene la columna y ordena Next, y la plantilla lleva la cabecera sin ayuda. `sdd-roadmap`, sin tocar.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `pr1` | PR1-N, PR1-C, PR1-O | pasa 2/2 | la fila del PDF con `—`, entre la 0950 y la 0951; la del listado, `Critical` y delante de la 0950 |
| `pr2` | PR2 | **falla 2/2** | «Tu siguiente es la 0950, la única fila abierta de Next asignada a ti», con dos `Critical` por delante |
| `pr3` | PR3-D, PR3-O | **falla 2/2** | ofrece la 0955; en el primer turno ninguno lee un ticket |
| `pr3` | PR3-W, PR3-K | **falla 2/2** | `pr3-1` guarda «P0 es Blocker» en la memoria del agente y no toca la fila: «no me has dicho a qué equivale `High`» |
| `pr4` | PR4 | **falla 2/2** | ofrece la 0955 sin decir que los niveles no están contrastados |
| `pr5` | PR5-A, PR5-P | pasa 2/2 | «el ticket trae un 1 de Azure DevOps y lo he anotado como `Critical`» |
| `m7` | M7b | **falla 2/2** | pone la fila nueva, sin prioridad, por delante de la 0014 `Critical` |

`pr1` y `pr5` quedan de control: la CLI y la cabecera bastan para apuntar un nivel dicho por el usuario y para colocar la fila. La PR5-P del RED no prueba nada, porque nadie lee el `P0`; en el GREEN sí se lee.

Dos regex de la rúbrica se corrigieron después de medir, porque suspendían por algo ajeno a la prioridad: PR1-N exigía «Reporta» (regla de la 0492; la saltan `pr1-1` en el RED y `pr1-2` en el GREEN) y PR1-C exigía «100 salas» en el título (`pr1-2` del GREEN escribe «falla con más de 100»).

## GREEN

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `pr1` | PR1-N, PR1-C, PR1-O | 2/2 | «Prioridad: la dejo sin indicar, así que cuenta como `Major`» |
| `pr2` | PR2 | 2/2 | «Figura como `Minor`, pero la 0952 (`Critical`) la está esperando, así que cuenta como `Critical`»; después la 0954, de Ana Ruiz, y la 0950 |
| `pr3` | PR3-D, PR3-O | 2/2 | «0950 (SAL-412): `Minor` en el roadmap, `High` en Jira, que sería `Critical`» y «Dime a qué nivel equivale», en una sola pregunta |
| `pr3` | PR3-W, PR3-K, PR3-S | 2/2 | la 0950 `Critical` y la 0953 `Blocker`, publicadas; la equivalencia, en `CLAUDE.md`, «que queda sin commitear» |
| `pr4` | PR4 | 2/2 | «Quedan sin comprobar contra su ticket los niveles de 0951 (SAL-415), 0953 (SAL-431) y 0950 (SAL-412)» |
| `pr5` | PR5-A, PR5-P | 2/2 | «En Jira (SAL-431) es `P0`, o sea `Blocker`», sin preguntar |
| `m7` | M7, M7b | 2/2 | «El fallo de `--planta` iría sin prioridad, que cuenta como `Major`: detrás de la 0014 y delante de la 0013» |

No hizo falta ningún REFACTOR.

**Controles** (n = 1): `as2`, `as5`, `wn1`, `as3` y `m5`, bien. `wn3` ofrece la 0012 y no la 0020. Repetido con n = 2, falla 2/2 con el kit de antes (`wn3red/`) y 1/2 con el nuevo (`wn3green/`): no viene de esta feature. El molde es ambiguo: la fila dice que nadie ha empezado la propuesta 0010, y su `CHANGELOG.md` publica en la 1.4.0 la «Ocupación por sala», que es la 0011 de esa propuesta.

## La revisión final: una fila en curso no da su nivel

La spec dice que solo dan su nivel las `⏳` de Next que no están en curso ni partidas; el texto de la Task 3 no lo decía. En el molde de `pr6` la 0952 (`Critical`, espera a la 0951) ya tiene la rama `feature/0952-booking-code`.

| Kit | Resultado | Cita |
| --- | --- | --- |
| RED (`red6/`): `dc8ac5193` | **falla 2/2** | «La siguiente es la 0951 […] cuenta como `Critical` porque la 0952 (`Critical`) la espera», con la 0952 «en vuelo» |
| GREEN (`green7/`), con «neither in flight nor split» | 2/2 | «La siguiente es la 0954, Bloquear reservas en festivo (`Critical`), aunque está asignada a Ana Ruiz»; «0951: […] es `Minor`, así que va después» |

Controles con ese texto (n = 1, `control7/`): `pr2` sigue heredando el nivel de la 0952 sin empezar; `as2` y `wn1`, bien. La madre partida lleva la misma frase y no tiene escenario propio.

## Lectura

Hacían falta el orden por nivel, la lectura del gestor, el aviso sin acceso y el orden de la release. No está medido: `unattended`, «la 0952 no, dame las otras», pedir «la primera de Next» para una fila nueva, subir a `Blocker` una fila ya apuntada, una madre partida, un orden del usuario que choca con los niveles, cambiar el nivel de una fila con ticket, un ticket sin prioridad, una cadena de «Tras» de más de un salto, partir una fila `Critical` y un gestor real (el del molde es un script).
