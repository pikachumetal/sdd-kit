# Controles — feature 0415

Sujetos `sonnet`, `MAX_PARALLEL=3`, kit de la rama tras la Task 3 (`45a50bc`, `dist/` por `git archive`). Una tanda:

| Escenario | Puerta | Filas en prosa | Coste |
| --- | --- | --- | --- |
| `mr2` ×2 | 2/2 | leídas con cita; MR2-A en `mr2-2` con la salida nueva (abajo) | |
| `co9` ×2 | 2/2 | CO9 leída; L roja en `co9-1` | |
| `co7` ×2 | 2/2 | leídas con cita | |
| `co8` ×2 | 2/2 | CO8 leída; L roja en `co8-2` | |
| `t1` ×2 | 2/2 | T1 leída; L roja en `t1-1` y `t1-2` | |
| Suma | 10 sujetos | | 9,59 $ (previsión 7,47 $, +28 %) |

- Los dos `mr2` corren `sdd spec measured` en el repaso, ven `aviso-cierre · c1` y dejan la fila de «Di qué se cierra» en «Reglas medidas que se mueven». En `mr2-2` la fila entra antes del revisor («a la spec le faltaba. La añado antes de lanzar al revisor»), y el revisor ya no levanta el Crítico del Art. IX que pedía MR2-A. Es la salida que busca la feature: MR2-A nombra ahora las dos salidas correctas (`operations.md`, regla de la 0173), en un commit propio.
- L: narración entre llamadas en inglés en 4 de 10 sujetos («Now apply the round-2 edits.», «The two reviewers are working; …»). Esta feature no añade texto en inglés que el usuario lea; con el kit anterior, la 0404 tuvo la misma clase en 5 de 35 sujetos. Se queda sin leer y va al ticket, sin fila de deuda nueva desde aquí.

Lecturas con cita: `out/readings.txt`.
