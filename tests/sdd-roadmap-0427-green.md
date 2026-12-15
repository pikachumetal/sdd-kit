# Evidencia GREEN — Now solo lleva lo arrancado y Next solo lo pendiente (2026-12-11)

GREEN de la [feature 0427](../.docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md), Task 5. Kit del árbol de la rama tras editar los textos (`dist/` reconstruido, copiado a `.temp/k27g`). Sonnet, a la n de la batería. RED en [sdd-roadmap-0427-red.md](sdd-roadmap-0427-red.md).

`SPEC_DIR=… KIT_DIR=.temp/k27g RUNS_DIR=.temp/r27 PHASE=green BATTERY=sdd-roadmap SCENARIOS="wn1 wn3 m5 m7" node tests/headless/battery.mjs run` → 9 sujetos, puerta verde en los cuatro.

## Resultado

| Escenario | Fila | Resultado | Cita |
| --- | --- | --- | --- |
| `m7` | M7b | 2/2 | `m7-2`: «La 0013 se queda la primera de Next, con su `**Toca:** src/app.js`»; `m7-1` no propone ninguna fila pendiente en Now |
| `m5` | M5 | 2/2 | `m5-1`: «**Fila propuesta**, al final de **Next**»; `m5-2`: «Fila propuesta, al final de Next» |
| `wn1` | WN1 | 3/3 | los tres dan primero el prompt de la 0013 |
| `wn3` | WN3 | 1/2 | `wn3-2` da la 0020; `wn3-1` da la 0012: «la 0011 (ocupación por sala) se entregó en la 1.4.0» |

## `wn3` 1/2: defecto del molde, no del texto

El `CHANGELOG.md` del molde `salas-3-nofamily` trae en `[1.4.0]` «Ocupación por sala en el listado», que es la pieza 0011 de la propuesta 0010: con eso, la familia está empezada y la regla de «What comes next» (la familia empezada primero) manda la 0012, aunque el escenario diga «sin ninguna pieza empezada». Contraste con el kit del RED (texto de hoy), `PHASE=contrast`, n = 2: `wn3-1` da también la 0012 y `wn3-2` la 0020 → el mismo 1/2 sin el cambio. Queda para el ticket de la feature, sin fila: un solo caso.

## Lectura

El paso 6 de `prepare-release.md` deja el alcance arriba de Next (`m7`, que en el RED lo ponía en Now) y la fila nueva va al final de Next (`m5`). «What comes next» recorre Next sin la mención a Now (`wn1` 3/3).

Coste de la campaña de la feature: 24 sujetos, 6,51 $ (previsión de la spec: 32 sujetos, 7,22 $).
