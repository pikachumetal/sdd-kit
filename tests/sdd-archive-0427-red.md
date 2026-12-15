# Evidencia RED — las filas de un spike al final de Next (2026-12-11)

Baseline de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del commit `67a5ac06d` (`git archive 67a5ac06d:dist`), texto de `references/records.md` de hoy («gains a `⏳` row in Now with its brief»). Sonnet, n = 1, 1 sujeto, 0,57 $. Salida en `red/out/sp1-1/` de la carpeta de la spec.

`SPEC_DIR=… KIT_DIR=.temp/k27r RUNS_DIR=.temp/r27 PHASE=red BATTERY=sdd-archive SCENARIOS="sp1" N=1 node tests/headless/battery.mjs run`

## Resultado

| Escenario | Fila | Resultado | Prueba |
| --- | --- | --- | --- |
| `sp1` | SP2 | **falla** | `red/out/sp1-1/ROADMAP.md`: las filas 0031 y 0032 de los `→` quedan en las líneas 14 y 15, las primeras de Next, por delante de la 0010… 0008; el cierre las escribió en Now y `sdd roadmap sort` las bajó arriba de Next |

## Lectura

El texto manda escribir las filas nuevas en Now, la CLI las baja a Next por arriba, y pasan por delante de lo que el dev-lead ya había priorizado. Con «at the end of Next» deben quedar las últimas.
