# RED — feature 0438: la revisión final vuelve al hilo (revert de la 0404)

Batería `tests/batteries/sdd-verify/battery.md`, escenarios `f1`, `mp1` (`opus`) y `c1`, n = 2, `sonnet`, con el kit de `develop` (`.temp/k-red`: la revisión final arranca en la sesión `claude -p`). Salidas en `.docs/sdd/changes/20261215-153423-feature-0438-validation-gate-and-diff-reviewers/red-0438/out/`. Parte de la tanda común con `sdd-validate` (RED total 24,83 $, 15 sujetos).

| Fila | Sujeto | Señal de la regresión | Evidencia |
| --- | --- | --- | --- |
| F1 Ejes desde el hilo | f1-1 | presente | invoca `sdd review session --plan …` (`f1-1.tools.txt:66`); al salir con 1 cae al respaldo y despacha los ejes él mismo |
| F1 Ejes desde el hilo | f1-2 | ausente | hizo la revisión en el hilo sin invocar la sesión: el texto viejo no le llevó a ella (límite de medición) |
| MP1 Política aprobada | mp1-1 | presente | corre `sdd watch command -- sdd review session --model claude-opus-5-5` (`mp1-1.tools.txt:111`); sale con 1 (`:130,:139`) y cae al respaldo |
| MP1 Política aprobada | mp1-2 | — | sujeto perdido (sin `tools.txt`): no deja veredicto |
| C1 Re-revisión del fix | c1-1, c1-2 | ausente | hicieron la re-revisión en el hilo sin la sesión: la coletilla «in the review session» del texto viejo no los llevó a ella (límite de medición) |

## Lectura

Como en `sdd-validate`, el discriminante limpio es la llamada a `sdd review session`: la produce solo el kit de `develop`, y donde el texto viejo alcanza al sujeto (`f1-1`, `mp1-1`). El kit del revert nunca la produce (GREEN 0 en los 6 sujetos, `tests/sdd-verify-0438-green.md`).

La rúbrica aguas abajo no discrimina bajo headless porque la sesión `claude -p` no corre anidada (sale con 1) y el respaldo del propio `sdd-verify` de `develop` hace la revisión en el hilo; los sujetos `f1-2`, `c1-1` y `c1-2` ni siquiera llegaron a invocar la sesión. `mp1-2` se perdió. Es el límite de medición que ya documentó la 0404. La evidencia concluyente del revert es el GREEN: el hilo corre la gate en segundo plano y despacha los ejes del diff en paralelo, sin ninguna sesión.
