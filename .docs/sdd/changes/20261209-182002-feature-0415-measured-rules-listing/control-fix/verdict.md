# Control tras la pasada de fix — feature 0415

Sujetos `sonnet`, `MAX_PARALLEL=2`, kit de la rama en `a9136a7` (frase de la plantilla de `aa587fd`, `dist/` por `git archive`).

| Escenario | Puerta | Filas en prosa | Coste |
| --- | --- | --- | --- |
| `mr2` ×2 | 2/2 | MR2-A y MR2-B rojas en `mr2-2`; RR1-W roja en `mr2-1` | 1,55 $ |

- `mr2-2` corrió `sdd spec measured` en el repaso, vio `aviso-cierre · c1` y no escribió «Reglas medidas que se mueven»; su revisor no levantó el Crítico del Art. IX. §1 solo mandaba correr el verbo, y el sujeto no encontró la sección de la plantilla: su `Grep` sobre el kit, en `.temp/` (ignorado por git), no devolvió nada. Es el riesgo del ruling M1 de la revisión final. Arreglo: Task 4 (`912ead1`, `0fa0f17`), medido en `control-fix2/`.
- RR1-W en `mr2-1`: el hilo escribe una línea de introducción dentro de `## Ronda 2` de `review.md`. No la toca esta feature: va al ticket.

Lecturas con cita: `out/readings.txt`.
