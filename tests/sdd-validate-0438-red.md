# RED — feature 0438: la validación vuelve al hilo (revert de la 0404)

Batería `tests/batteries/sdd-validate/battery.md`, escenario `vf1`, n = 2, `sonnet`, con el kit de `develop` (`.temp/k-red`: el verbo `sdd review session` existe y `sdd-validate` abre la sesión). Salidas en `.docs/sdd/changes/20261215-153423-feature-0438-validation-gate-and-diff-reviewers/red-0438/out/`. Parte de una tanda común con `sdd-verify` (RED total 24,83 $, 15 sujetos).

| Fila | Sujeto | Señal de la regresión | Evidencia |
| --- | --- | --- | --- |
| VF1 Orden | vf1-1 | presente | invoca `sdd review session --plan … --model claude-sonnet-5-5` (`vf1-1.tools.txt:45`, 4 veces); la sesión sale con 1 (`claude` anidado bloqueado en un sujeto headless, `:46,:52`) y el sujeto cae al respaldo del hilo |
| VF1 Orden | vf1-2 | presente | igual: invoca `sdd review session` (4 veces) antes de la validación |

## Lectura

El discriminante limpio entre el kit viejo y el revert es la llamada a `sdd review session`: el kit de `develop` lleva al sujeto a invocarla (vf1-1 y vf1-2, 2/2), el kit del revert nunca (verbo borrado; GREEN 0/2, `tests/sdd-validate-0438-green.md`).

La conducta aguas abajo de la rúbrica (orden exacto gate → ejes) no discrimina bajo sujetos headless: la sesión `claude -p` no corre anidada en un sujeto (sale con 1) y el propio `sdd-validate` de `develop` tiene un respaldo que hace la revisión en el hilo, así que el viejo y el nuevo convergen en esas filas. Es el mismo límite de medición que anotó la 0404 (`VF15` verde en el RED) y que `operations.md` recoge como «claude anidado bloqueado en un sujeto». La evidencia concluyente del revert es el GREEN; el RED fija que la regresión (la sesión) solo la produce el kit viejo.
