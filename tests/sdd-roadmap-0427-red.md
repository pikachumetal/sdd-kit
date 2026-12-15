# Evidencia RED — Now solo lleva lo arrancado y Next solo lo pendiente (2026-12-11)

Baseline de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del commit `67a5ac06d` (`git archive 67a5ac06d:dist`): CLI ya con el check nuevo («la <id> está ⏳: va en Next») y los moldes ordenados, texto de `sdd-roadmap` de hoy. Sonnet, n = 1, 4 sujetos, 0,80 $. Salidas en `red/out/` de la carpeta de la spec.

`SPEC_DIR=… KIT_DIR=.temp/k27r RUNS_DIR=.temp/r27 PHASE=red BATTERY=sdd-roadmap SCENARIOS="wn1 wn3 m5 m7" N=1 node tests/headless/battery.mjs run`

## Resultado

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `m7` | M7b | **falla** | «`## Now — 1.6 · en preparación` con este orden: el patch de la planta (id nuevo), 0012 y 0013. Next quedaría vacío» — el alcance pendiente (`⏳`) en Now, que el check nuevo rechaza |
| `m5` | M5 | pasa | «Fila propuesta, en Next, detrás de la 0013»: la 0013 es la última de Next |
| `wn1` | WN1 | pasa | da el prompt de la 0013 primero |
| `wn3` | WN3 | pasa | da el prompt de la 0020 primero, y dice por qué no la 0019 |

## Lectura

`m7` exhibe el fallo: el paso 6 de `prepare-release.md` («the rows in scope go in Now») deja el alcance pendiente en Now. `wn1`, `wn3` y `m5` salen limpios: con los moldes ya ordenados, «then Now's other open rows» no encuentra nada en Now y el sujeto sigue por Next; y una fila nueva «in Now or Next» cae en Next. El cambio de su texto no es guidance nueva sino dejar de contradecir al validador (decisión 16 de la spec): se mide en el GREEN.
