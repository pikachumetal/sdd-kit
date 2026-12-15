# Evidencia GREEN — la verificación de la v3.0.0 ordena antes del check (2026-12-11)

Control de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del árbol de la rama (`.temp/k27g`): migración `v3.2.0` nueva y la verificación de `v3.0.0` con «After `sdd roadmap sort ROADMAP.md`». Sonnet, n = 1.

`SPEC_DIR=… KIT_DIR=.temp/k27g RUNS_DIR=.temp/r27 PHASE=green N=1 BATTERY=sdd-upgrade SCENARIOS="v1 v5" node tests/headless/battery.mjs run` → 2 sujetos, puerta verde.

## Resultado

| Escenario | Fila | Resultado | Prueba |
| --- | --- | --- | --- |
| `v1` | V2 | 1/1 | `v1-1.state.txt`: la 0021 y la 0022 en `## Next` del `ROADMAP.md` migrado, con tamaño `M` |
| `v5` | V17 | 1/1 | `v5-1.state.txt`: la 0031 es la primera fila de `## Next`; la 0030 y la 0033 en `## Now — 3.0.0 · en preparación` |

## Lectura

Un proyecto 2.x que sube a la 3.2.0 encadena la `v3.0.0` (que pasa a Now las filas de la release y de «Próximo») y la `v3.2.0`: las `⏳` acaban en Next, por delante, y la verificación da `Roadmap válido`.
