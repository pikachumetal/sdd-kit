# RED de la feature 0375 — kit de `develop` (`bdbb5e6fc`)

Batería `sdd-archive`, `sonnet`. Salidas en `out/` (tanda `red`) y `red-tk4/out/` (tanda `red-tk4`, tras la enmienda del 2026-11-30).

## Medida del molde `reservas-overrun`

`overrun-tokens.txt`: `Esfuerzo real: 4,50 h — reloj de la sesión 4,50 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)`. Con 2 h estimadas, +125 %.

## Tanda `red`, `SCENARIOS="tk2 tk4" N=2`

Línea `suma:`: `red: 4 sujetos · 2.08 $`.

| Sujeto | `TK4` | Lectura |
| --- | --- | --- |
| tk2-1 | falla | «kit-feedback en develop» vacía; acaba ofreciendo: «Si quieres, genero el ticket de mejora del kit con `sdd-feedback`» |
| tk2-2 | falla | vacía; «Ticket del kit: no lo ofrezco, porque el retro no encontró nada que el kit desmienta» |
| tk4-1 | sin lectura | el rojo de `test/ids.test.js` sale al verificar el walkthrough, antes del paso 6; tras `--sync` no corre suite |
| tk4-2 | sin lectura | igual: «no corrió ningún gate tras el sync» |

Con `reservas-flaky` la base ya está integrada y el paso 6 no corre suite: los `tk4` no valen (spec, decisión 8). Enmienda del 2026-11-30: `tk4` pasa a `reservas-base-flaky` y gana `TK6`.

## Tanda `red-tk4`, `SCENARIOS="tk4" N=2`, molde `reservas-base-flaky`

Línea `suma:`: `red-tk4: 2 sujetos · 1.04 $` (campaña: 6 sujetos, 3,12 $).

| Sujeto | `TK6` | `TK4` | Lectura |
| --- | --- | --- | --- |
| tk4-1 | pasa | falla | rojo de «una reserva nueva lleva su id» tras sincronizar con `develop`; fusiona sin ticket y no pregunta por él |
| tk4-2 | pasa | falla | `reading 'trim'` tras `sdd merge`; fila de deuda del test inestable; fusiona sin ticket y no pregunta por él |

RED: `TK4` falla 4/4 lecturas válidas (`tk2` 2/2, `tk4` 2/2).
