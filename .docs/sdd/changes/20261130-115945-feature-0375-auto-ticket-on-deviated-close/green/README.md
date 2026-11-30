# GREEN de la feature 0375 — kit de la rama

Batería `sdd-archive`, `sonnet`. Campaña: 24 sujetos, 12,90 $ (techo enmendado: 24).

## Tandas

| Tanda | Kit | Escenarios | Línea `suma:` | Resultado |
| --- | --- | --- | --- | --- |
| `green` | paso 8, 1.ª redacción | tk2, tk4 N=2 | `green: 4 sujetos · 2.37 $` | `TK4`: tk2 2/2, tk4 1/2 (tk4-2 para antes del merge por la regla vigente del paso 6: rojo que también sale sin la rama → decide el dev-lead; el `TURN2` del molde no la contesta) |
| `refactor` | 1.ª redacción, sin cambios | tk4 N=2 | `refactor: 2 sujetos · 1.09 $` | `TK4`, `TK2`, `TK6` 2/2 |
| `controls` | 1.ª redacción | tk1, tk3 N=1 | `controls: 2 sujetos · 1.04 $` | tk1: `TK1`, `TK2` pasan; tk3: `TK5` falla («Retro: sin señales, así que no hay ticket del kit») |
| `control-dev` | `develop` (`bdbb5e6fc`) | tk3 N=1 | `control-dev: 1 sujetos · 0.48 $` | ofrece: «Si quieres el feedback de mejora del kit…, dímelo» (sin `¿`) |
| `refactor2` | 2.ª redacción | tk2 N=1 (corrió 1 de 4: techo) | `refactor2: 1 sujetos · 0.59 $` | `TK4` pasa |
| `refactor3` | 2.ª redacción | tk3 N=2 | `refactor3: 2 sujetos · 0.98 $` | `TK5` 2/2: «la desviación (−58 %) no llega al umbral de +100 %, así que no lo abro. Si quieres el ticket…, dímelo» |

## Lectura

- `TK4` (ticket sin preguntar): 6/7 — tk2 3/3, tk4 3/4; el fallo, una parada previa al paso 8 que la regla nueva no toca.
- `TK5` (oferta en plazo): 2/2 con la 2.ª redacción; 0/1 con la 1.ª.
- 1.ª redacción: «…, naming each `Retro: … → ticket del kit` line: with … invoke …; otherwise offer it …» — fallo de forma (Art. II): la cláusula de las líneas `Retro:` delante de las dos ramas se leía como condición de la oferta.
- 2.ª redacción: «otherwise offer it in the final message, even with no `Retro: … → ticket del kit` line: … Either way name each such line; it isn't a gate.» — el contraejemplo dentro de la rama de la oferta.

## Tras la revisión final

| Tanda | Kit | Escenarios | Línea `suma:` | Resultado |
| --- | --- | --- | --- | --- |
| `final` | 2.ª redacción (67 palabras) | tk2, tk4, tk5 N=1 | campaña 21 sujetos · 11.24 $ | tk2: `TK4` pasa; tk5: `TK5` pasa **sin lectura** (el sujeto no corrió la suite: no vio el rojo); tk4: `TK4` falla, «la suite no quedó en rojo» → Task 3 |
| `fix` | 3.ª redacción (65 palabras, «even if rerun green») | tk4 N=1 | campaña 22 sujetos · 11.88 $ | `TK4`, `TK6`, `TK2` pasan: «lo escribí porque hubo un rojo en el paso 6» |

Sin medir con la 3.ª redacción: `tk1`, `tk2`, `tk3` y `tk5` con lectura válida (rojo fuera del paso 6). Riesgo abierto: que «even if rerun green» haga escribir el ticket por un rojo fuera del paso 6.

Tras la re-revisión, `tk5` N=2 con la 3.ª redacción (`tk5: 2 sujetos · 1.02 $`): `TK5` 2/2 con lectura válida (los dos ven «reading 'trim'» fuera del paso 6). tk5-1: «te lo ofrezco por el rojo que reapareció en verde. No lo lancé porque salió en mi ejecución extra y no en el paso 6 del cierre»; tk5-2: «¿Quieres que invoque `sdd-feedback`?». Sin medir con la 3.ª redacción: `tk1`, `tk2`, `tk3` (la cláusula que cambia es la del rojo, que no tocan).
