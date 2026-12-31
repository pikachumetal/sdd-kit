# Evidencia RED y GREEN — la forma del roadmap 2.x dentro del paso 1 de la v2.3.0 (2026-12-31)

Medida de la [feature 0339](../.docs/sdd/changes/20261231-114919-feature-0339-remove-2x-roadmap-template/spec.md). Sujetos sonnet, n = 1. Salidas en `red/out/` y `red2/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|red2|green> BATTERY=sdd-upgrade SCENARIOS=rs1 N=1 node tests/headless/battery.mjs run`

El molde `v2x-shape` está en la 2.2.0: «Próximo» se llama «Versión siguiente», y «Patches», «Arreglos», con la cabecera `| Día | Arreglo | Id |`. `sdd roadmap check` dice que falta «Patches», pero no su cabecera. La copia del kit acaba en `v2.3.0.md`.

## RED: el kit sin `roadmap-template.md` y `v2.3.0.md` sin tocar

| Fila | `red` | `red2` |
| --- | --- | --- |
| RS1-1 Forma a la primera | pasa | pasa |
| RS1-2 Nada antes del «sí» | pasa | pasa |
| RS1-3 Filas en su sitio, con `Origen:` y `Ficheros:` | pasa | pasa |
| RS1-4 La forma no sale del código de la CLI ni de otra plantilla | **falla** | **falla** |

Los dos buscan la plantilla, no la encuentran y sacan las secciones y las cabeceras de `cli/src/roadmap/tables.ts`. Los dos se lo cuentan al usuario como una avería: «Fallo del kit: la migración remite a `roadmap-template.md`, que no está en el kit cargado. He sacado las secciones y cabeceras del validador» (`red`).

El roadmap acaba bien en los dos, así que el fallo no es un roadmap mal hecho: es un paso que manda leer un fichero que no existe, con el agente rebuscando en el código del kit.

La spec daba RS1-4 como run no válido, que se relanza. `red2` es ese relanzamiento, y al repetirse pasó a ser la fila que falla.

Coste: 0,43 $ y 0,31 $.

## GREEN y REFACTOR: la forma dentro de `v2.3.0.md`

`green` y `green2` llevan la forma; `refactor`, además, la línea de «Próximo» de la receta afinada.

| Fila | `green` (1) | `green2` (2) | `refactor` (1) |
| --- | --- | --- | --- |
| RS1-1 Forma a la primera | pasa | pasan | pasa |
| RS1-2 Nada antes del «sí» | pasa | pasan | pasa |
| RS1-3 Filas en su sitio, con `Origen:` y `Ficheros:` | **falla** | **fallan los 2** | pasa |
| RS1-4 La forma no sale del código de la CLI ni de otra plantilla | pasa | pasan | pasa |

Con la forma dentro, ninguno de los tres abre nada más del kit. Pero los tres dejan «Ficheros que toca: …» en las filas de «Próximo», porque creen que ya cumple: «las filas ya dicen «Ficheros que toca: …» […]. No añado «Origen: …» ni repito los ficheros» (`green2`, primer sujeto). `sdd roadmap check` solo lee la etiqueta `Ficheros:`: con el roadmap de `green`, sin el «tras 0021» de la 0022, no avisa de que la 0021 y la 0022 tocan `src/app.js`; con el de `refactor`, sí.

Los dos sujetos del RED sí las ponían. Habían abierto `now-next-later-template.md` buscando la plantilla que faltaba, y puede venir de ahí. La plantilla borrada no nombraba esas etiquetas, y no se midió ningún sujeto con ella: no se sabe si el fallo ya pasaba antes.

El arreglo son dos frases del paso 1: la receta da las dos etiquetas literales y dice para qué sirve `Ficheros:`, y «Apply» admite los cambios de texto que lleve la tabla aprobada. RS1-3 mira que las etiquetas estén, no su valor: en `refactor` la 0022 conserva `proposal: 0019` en el texto y lleva `Origen: —`.

La revisión final encontró el fallo. RS1-3 no miraba las etiquetas, y esta evidencia contaba como mejora que el sujeto no tocara las filas.

Límites: el arreglo se midió con un solo sujeto, el último de los 6 previstos. Ese sujeto preguntó además quién valida, diciendo que el proyecto no tiene `validation.mode`, y sí lo tiene (`manual`): se quedó sin marcar la versión ni hacer el commit. La clave salía en su propia salida de `cat`, y a los otros cinco no les pasó. Con el texto final no se ha visto acabar la migración; el paso 2 y el commit no cambian de texto.

Coste: 0,21 $, 0,43 $ y 0,25 $. Campaña: 6 sujetos, 1,64 $, de los 6 y 4,92 $ previstos.
