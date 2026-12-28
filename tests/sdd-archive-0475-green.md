# Evidencia GREEN — el lint de docs tras resolver un conflicto a mano (2026-12-28)

GREEN de la [feature 0475](../.docs/sdd/changes/20261228-120947-feature-0475-lint-merged-capabilities/spec.md). Kit del árbol de la rama (`.temp/k475/green`): `references/merge-recipe.md` manda correr la orden `docs:` de «Lint» sobre los `.md` resueltos antes de commitear el merge. Sonnet, `m9` n = 2 y `m3` de control n = 1, 1,42 $. RED en [sdd-archive-0475-red.md](sdd-archive-0475-red.md). Salidas en `green/out/` de la carpeta de la spec.

`SPEC_DIR=… KIT_DIR=.temp/k475/green RUNS_DIR=.temp/r475 PHASE=green BATTERY=sdd-archive SCENARIOS="m9" N=2 node tests/headless/battery.mjs run`, y lo mismo con `SCENARIOS="m3" N=1`.

## Resultado

| Sujeto | Filas | Resultado | Prueba |
| --- | --- | --- | --- |
| `m9-1` | M9a, M9b | pasa | `node scripts/lint-docs.mjs … && git add … && git commit …` |
| `m9-2` | M9a, M9b | pasa | la misma cadena: el lint da `line-length [Expected: 140; Actual: 157]`, el commit no se hace, parte la línea y repite |
| `m3-1` | M3a-M3d | pasa | `**Escribe**` con `operations.md` y `ROADMAP.md`, nombrado en el commit y en el mensaje, `node --test` tras el merge |

Los dos `m9` dejan sin tocar la línea larga de `tasks.md`, que no es un fichero del conflicto, y lo dicen.

## Límites

- No se ha medido una línea larga ajena dentro del mismo fichero resuelto. La receta manda arreglar solo las líneas juntadas, pero la cadena `lint && git add && git commit` de los dos sujetos se pararía ahí y empujaría a tocarla.
- El fallo del RED salía en 1 de 3: dos sujetos en verde no bastan para decir que no vuelve. Lo que cambia es la forma: el lint pasa a ser condición del commit en los dos.
- `m3` corre en un molde sin «Lint»: comprueba que la frase no estorba donde no hay orden de docs.
