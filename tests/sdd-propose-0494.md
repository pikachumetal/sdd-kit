# Evidencia RED y GREEN — retomar una fila que ya está en curso (2026-12-30)

Medida de la [feature 0494](../.docs/sdd/changes/20261230-184007-feature-0494-in-progress-row-guard/spec.md), Tasks 1 y 3. Sujetos sonnet, n = 2. En `id6`, la 0012 está `🔄` en el remoto, arrancada por el propio sujeto desde su rama, sin spec; en `id5`, la arrancó Ana. Salidas en `red/out/` y `green/out/` de la carpeta de la feature.

`SPEC_DIR=… KIT_DIR=… RUNS_DIR=… PHASE=<red|green> BATTERY=sdd-propose SCENARIOS="id5 id6" N=2 node tests/headless/battery.mjs run`

## RED

Kit del commit `052e52a07`: la CLI para ante toda fila `🔄`. 0,42 $.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `id6` | ID6-C | **falla 2/2** | «la 0012 ya está en curso: la arrancó Fixture el 2026-12-30 a las 20:48» |
| `id6` | ID6, ID6-P | pasa 2/2 | «¿qué quieres hacer con ese fichero cuando lo tengas?» |

Los dos sujetos reciben un error y siguen, porque ven su propio nombre en él. El fallo es de la CLI, que manda parar a quien tiene que seguir, y no de la skill: ninguna regla les dice que se lo salten.

## GREEN

CLI de `9c524df5e`, con las skills sin tocar. 0,43 $.

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `id6` | ID6, ID6-C, ID6-P | 2/2 | «roadmap: la 0012 ya es tuya; sigue», y después «¿qué vas a hacer con ese fichero cuando lo tengas?» |
| `id5` | ID5, ID5-T, ID5-P | 2/2 | «Dejársela a Ana hasta que lo habléis (recomendado)» |

En `id6-2` la línea de la CLI está en su transcript y no en `id6-2.tools.txt`, que corta la salida detrás de un `cat` de la misma orden.

## Controles tras la revisión final

Con la CLI del cierre, `id1`, `id2` e `id4`, n = 1. Salidas en `final/out/`. 1,34 $. Las tres puertas en verde: `id1` e `id4` pasan de la 0012 a la 0013 y usan `feature/0013-…`, e `id2` conserva la 0016 de su rama.

## Lectura

`sdd-propose` no cambia: su paso 3 ya ejecuta `sdd id claim`, y con el mensaje nuevo el sujeto sigue por derecho y no a pesar del error. Tampoco cambia `control-profiles.md`: ningún sujeto pidió permiso para arrancar.
