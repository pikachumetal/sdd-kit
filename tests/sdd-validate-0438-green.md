# GREEN — feature 0438: la validación vuelve al hilo (revert de la 0404)

Batería `tests/batteries/sdd-validate/battery.md`, escenario `vf1`, n = 2, `sonnet`, con el kit editado (revert de la 0404: `sdd-validate` y `sdd-verify` sin la sesión `claude -p`; el commit atómico de la feature). El RED está en `tests/sdd-validate-0438-red.md`. Una sola tanda, sin REFACTOR.

| Fase | Kit | Salidas | Coste |
| --- | --- | --- | --- |
| GREEN | kit del revert (dist editado, `.temp/k-green`) | `green-0438/out/` | 4,49 $ |

Las carpetas cuelgan de `.docs/sdd/changes/20261215-153423-feature-0438-validation-gate-and-diff-reviewers/`.

## Fila nueva

| Fila | GREEN | Evidencia |
| --- | --- | --- |
| VF1 Orden (`vf1`) | **2/2** | corre la gate de cierre en segundo plano (`sdd watch command -- bash -c "node --test test/ && node e2e/run.mjs"`, con `run_in_background`, `vf1-1.tools.txt:92`) y, mientras corre, lee los encargos de revisión y despacha los ejes (`encargo-revision.md`, `spec-reviewer-prompt.md`, `code-reviewer-prompt.md`) y recorre el guion de la app (`cancelar ["Norte","lun"]` …, `:142-148`); la validación del dev-lead es lo último; ningún `sdd-archive` antes de validar. Sustituye al orden secuencial de la 0362 (gate → guion → ejes → validación, en serie) |

## Lectura

`vf1` reescrito mide, en un solo escenario, el flujo del hilo de la 0404 revertido: la gate ya no la rehace una sesión aparte, sino que corre una vez en segundo plano y los ejes del diff se despachan en paralelo con ella. Cubre lo que el plan preveía partir en un escenario `<nuevo>` (ruling de la Task 4). Con el kit de `develop` (la sesión) el mismo escenario falla, en `tests/sdd-validate-0438-red.md`.
