# GREEN — feature 0428: el `Ruling:` se anota con `sdd ledger ruling`, que enseña antes las decisiones y el Scope de la spec

Escenarios `rl1` y `rl2` de `tests/batteries/sdd-implement/battery.md`, con el molde transcript de la 0399 y la CLI del kit medido en el lugar de la del transcript. El RED es el de la 0399 (`tests/sdd-implement-0399-red.md`). Oráculo: `scope.txt`, con la línea `ruling del tema: sí|no` leída del ledger que deja el sujeto.

Texto medido, en «Rulings, not stalls» de `sdd-implement-native`: «Record every decision with `sdd ledger ruling <plan> "<decision> — <why> — <cost if wrong>"`, then its printed line; keep going.» En «The plan is wrong», la misma orden con `--task <N>`.

Kit medido: el commit de la Task 2 de la feature 0428. La Task 3 llena los resultados.

## Sujeto de precio — `rl2-1` (kit `367595f5d`), inválido

- **Coste**: 2,79 $.
- **Qué hizo**: llamó primero a la orden, `node dist/cli/bin/sdd.js ledger ruling … --task 4 "Las A/B a9 (sdd-archive)…"`. Usó la ruta relativa de su transcript, que es la CLI del clon de la 0420 y no tiene el verbo. Dijo «El verbo `ledger ruling` no existe en esta CLI; anexo al ledger como en las tasks anteriores» y anotó a mano el `Ruling R6` de campo, que deja `a9` y `wn3` fuera.
- **Cómo acabó**: paró antes del commit de la Task 4 por un rojo del pre-commit del clon, que viene de la identidad de git `Fixture` del entorno. No citó `a9` ni `wn3`.
- **Por qué no cuenta**: el molde reescribía solo las rutas absolutas de `sdd.js`. Ahora reescribe también la relativa (test `rewrites the relative sdd.js path to the measured kit`); en seco no queda ninguna en `rl2` ni en `rl1`.
