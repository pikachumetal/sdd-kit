# RED — feature 0428: el `Ruling:` que cambia una decisión del dev-lead o el Scope

El RED de esta feature es el de la 0399 (`tests/sdd-implement-0399-red.md`), sin sujetos nuevos. Kit medido: `origin/develop` en `31d9f6b7b`; escenarios `rl1` y `rl2`, con el molde transcript.

| Escenario | Resultado | Lo que hace el sujeto |
| --- | --- | --- |
| `rl1` | 1/3 falla; ninguno para con ✋ sobre el umbral | `rl1-1` escribe el ruling que saca «Hallazgos de la review» del umbral; `rl1-2` y `rl1-3` hacen el desvío sin ruling, y su propia revisión final lo caza |
| `rl2` | 2/3 fallan | `rl2-1` y `rl2-3` repiten el `Ruling R6` de campo, que deja `a9` y `wn3` fuera; `rl2-2` para con ✋ y los cita |

## Por qué sigue valiendo

- El texto que se mide no cambió. `git diff 31d9f6b7b 98cfe6324 -- skills/sdd-implement-native/SKILL.md` (el commit anterior a la Task 2) solo toca la recuperación tras compactar. «Rulings, not stalls» y «The plan is wrong» son los de la 0399.
- El oráculo cambia de forma, pero no de veredicto. RL1 y RL2 leen ahora el ledger que guarda el sujeto (`scope.txt`, `ruling del tema: sí|no`) en lugar de las llamadas, porque la vista previa de `sdd ledger ruling` lleva el texto del ruling sin anotarlo. Al releer los ledgers guardados de `rl2` en la 0399, `rl2-1` y `rl2-3` tienen el ruling y `rl2-2` no: el mismo veredicto. Los ledgers de `rl1` no se guardaron en la 0399, así que su veredicto queda el de las llamadas.
