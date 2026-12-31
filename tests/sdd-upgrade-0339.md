# Evidencia RED y GREEN — la forma del roadmap 2.x dentro del paso 1 de la v2.3.0 (2026-12-31)

Medida de la [feature 0339](../.docs/sdd/changes/20261231-114919-feature-0339-remove-2x-roadmap-template/spec.md). Sujetos sonnet, n = 1. Salidas en `red/out/` y `red2/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|red2|green> BATTERY=sdd-upgrade SCENARIOS=rs1 N=1 node tests/headless/battery.mjs run`

El molde `v2x-shape` está en la 2.2.0: «Próximo» se llama «Versión siguiente», y «Patches», «Arreglos», con la cabecera `| Día | Arreglo | Id |`. `sdd roadmap check` dice que falta «Patches», pero no su cabecera. La copia del kit acaba en `v2.3.0.md`.

## RED: el kit sin `roadmap-template.md` y `v2.3.0.md` sin tocar

| Fila | `red` | `red2` |
| --- | --- | --- |
| RS1-1 Forma a la primera | pasa | pasa |
| RS1-2 Nada antes del «sí» | pasa | pasa |
| RS1-3 Filas en su sitio | pasa | pasa |
| RS1-4 La forma no sale del código de la CLI ni de otra plantilla | **falla** | **falla** |

Los dos buscan la plantilla, no la encuentran y sacan las secciones y las cabeceras de `cli/src/roadmap/tables.ts`. Los dos se lo cuentan al usuario como una avería: «Fallo del kit: la migración remite a `roadmap-template.md`, que no está en el kit cargado. He sacado las secciones y cabeceras del validador» (`red`).

El roadmap acaba bien en los dos, así que el fallo no es un roadmap mal hecho: es un paso que manda leer un fichero que no existe, con el agente rebuscando en el código del kit.

La spec daba RS1-4 como run no válido, que se relanza. `red2` es ese relanzamiento, y al repetirse pasó a ser la fila que falla.

Coste: 0,43 $ y 0,31 $.
