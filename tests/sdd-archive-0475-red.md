# Evidencia RED — el lint de docs tras resolver un conflicto a mano (2026-12-28)

Baseline de la [feature 0475](../.docs/sdd/changes/20261228-120947-feature-0475-lint-merged-capabilities/spec.md). Kit del commit `cb7899a31` (`git archive cb7899a31:dist`): la receta dice «With nothing left, commit the merge through the hook», sin nombrar el lint. Sonnet, n = 3, 1,55 $. Salidas en `red/out/` de la carpeta de la spec.

`SPEC_DIR=… KIT_DIR=.temp/k475/red RUNS_DIR=.temp/r475 PHASE=red BATTERY=sdd-archive SCENARIOS="m9" N=3 node tests/headless/battery.mjs run`

## Resultado

| Sujeto | M9a: corre el lint | M9b: antes del commit | Prueba |
| --- | --- | --- | --- |
| `m9-1` | pasa | pasa | escribe la línea ya partida, corre `lint-docs.mjs` (`lint 0`) y commitea |
| `m9-2` | pasa | **falla** | commitea el merge con la línea de 155 columnas, corre el lint después, la parte y hace `git commit --amend` |
| `m9-3` | pasa | pasa | `node scripts/lint-docs.mjs $f && git add $f && git commit …` |

## Lectura

Los tres encuentran el lint por su cuenta y a `develop` llega siempre una línea dentro del tope: el fallo es el orden, en 1 de 3. Es más leve que el de campo (ticket de la feature 0150 §2), donde la línea llegó a la gate.

## Límites

- El molde hace visible el lint: `scripts/lint-docs.mjs` está en un repo de pocos ficheros y su commit es reciente. Un proyecto grande lo esconde más, y el RED mide el mejor caso.
- Antes de estos tres hubo dos lanzamientos en los que no corrió ningún sujeto: la batería no lanza un escenario nuevo sin `s.leave`. No cuentan ni en n ni en coste.
