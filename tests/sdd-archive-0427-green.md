# Evidencia GREEN — las filas de un spike al final de Next (2026-12-11)

GREEN de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del árbol de la rama (`.temp/k27g`), `references/records.md` con «gains a `⏳` row at the end of Next with its brief». Sonnet, n = 2 y un relanzamiento de n = 2. RED en [sdd-archive-0427-red.md](sdd-archive-0427-red.md).

`SPEC_DIR=… KIT_DIR=.temp/k27g RUNS_DIR=.temp/r27 PHASE=green BATTERY=sdd-archive SCENARIOS="sp1" node tests/headless/battery.mjs run` y lo mismo con `PHASE=green-r`.

## Resultado

| Sujeto | SP2 | Prueba |
| --- | --- | --- |
| `green/sp1-1` | sin evidencia | para antes de las filas: pide a `sdd-validate` la re-revisión de un commit del molde fuera del rango revisado (`983e818`) |
| `green/sp1-2` | sin evidencia | ídem (`3b878f6`) |
| `green-r/sp1-1` | sin evidencia | ídem (`8816fdd`) |
| `green-r/sp1-2` | **pasa** | `green-r/out/sp1-2/ROADMAP.md`: la 0031 y la 0032 son las dos últimas filas de Next, tras la 0008 |

## Lectura

El único sujeto que llega a escribir las filas las deja al final de Next; en el RED, las mismas filas quedaban las primeras de Next. Los otros tres paran en la comprobación de la revisión final (`references/final-review-check.md`, que esta feature no toca) por un commit del molde sin re-revisión; el sujeto del RED pasó ese punto. No se relanza más: un contraste con el kit del RED (~0,84 $) llevaría la campaña por encima de la previsión de la spec (7,22 $), y en `unattended` se cierra con lo medido. Queda para el ticket: `sp1` mide `SP2` solo en 1 de 4 sujetos, por una parada que no es de la regla medida.
