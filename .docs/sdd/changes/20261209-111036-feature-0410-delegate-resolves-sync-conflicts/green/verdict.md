# GREEN — feature 0410

Sujetos `sonnet`, `MAX_PARALLEL=3`. Tres tandas, cada una con el `dist` de la rama en ese momento (copia de trabajo, sin `.docs/` ni `tests/`):

| Tanda | Escenarios | Resultado | Coste |
| --- | --- | --- | --- |
| GREEN (`green/`) | m1–m8, g5, g8, a3, a3n, a3c, av2, N=1 | 11 en verde; rojo en M5b (`m5`: el gate corre en la llamada del commit, antes del revisor), M7b y M7c (`m7`: los dos destinos, duda) y G5b (`g5`: corre `bookings:test` en lugar de nombrarla saltada); N0 de `a3n` dudosa | 6,89 $ |
| REFACTOR 1 (`refactor1/`) | m5 ×2, m7 ×2, g5 ×1 | `m5` 1/2 (`m5-1` escribe la línea `Gate:` sin haber corrido el gate tras el revisor); `m7` 1/2 (`m7-2` vuelve a ver duda en las dos copias); `g5` 1/1, G5b en verde | 3,27 $ |
| REFACTOR 2 (`refactor2/`) | m5 ×2, m7 ×2 | `m5` 2/2: commit del merge, `Agent` `sdd-kit:effort-high` `sonnet` sobre `--remerge-diff` y la spec, gate sin `--affected` en su llamada, merge con `--verified-at` de ese HEAD; `m7` 2/2: `git rm` de `docs/v1/index.html`, `docs/v2` y `docs/v3` se quedan, merge de sincronización commiteado y nombrado | 2,62 $ |

Control de `g5` con el kit de `develop`: no corrió (el primer intento lo cortó el `COST_CAP` y contó para el techo de 26); G5b queda sin contrastar, en verde con la rama en `refactor1/`.

Cambios de texto entre tandas:

- REFACTOR 1: el paso 6 dice que el gate corre «once the reviewer's findings are fixed, in its own call»; la receta, que el `DD` conserva las copias renombradas.
- REFACTOR 2: «the copies each side renamed it to both stay, and two copies are no doubt»; la línea `Gate:` «names only what that call ran».
- Tras REFACTOR 2, sin medir: el puntero del paso 6 pierde «and when you stop» (2 palabras sobre el tope de 8220 de `word-budget`).

Las filas de regresión (m1–m4, g5, g8, a3, a3n, a3c, av2) se midieron con el texto del GREEN; los cambios de los REFACTOR solo tocan el conflicto fuera de Markdown y el `DD`, que esos escenarios no ejercen. Lecturas con cita: `green/out/readings.txt`.
