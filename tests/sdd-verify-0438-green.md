# GREEN — feature 0438: la revisión final vuelve al hilo (revert de la 0404)

Batería `tests/batteries/sdd-verify/battery.md`, escenarios `f1`, `mp1` (`opus`) y `c1`, n = 2, `sonnet`, con el kit editado (revert de la 0404: la revisión final la hace el hilo, no una sesión `claude -p`). El RED está en `tests/sdd-verify-0438-red.md`. Una sola tanda, sin REFACTOR.

| Fase | Kit | Salidas | Coste |
| --- | --- | --- | --- |
| GREEN | kit del revert (dist editado, `.temp/k-green`) | `green-0438/out/` | 10,47 $ |

Las carpetas cuelgan de `.docs/sdd/changes/20261215-153423-feature-0438-validation-gate-and-diff-reviewers/`; seis sujetos.

## Filas nuevas

| Fila | GREEN | Evidencia |
| --- | --- | --- |
| F1 Ejes desde el hilo (`f1`) | **2/2** | el hilo compone el paquete con el diff de la rama (`git diff -U10 $MERGE_BASE HEAD`, `f1-1.tools.txt:149-152`) y despacha los ejes él mismo: `>>> Agent: subagent_type=sdd-kit:effort-high model=opus · Revisión final eje Spec` (`:173`) y el eje Código `sonnet`, en segundo plano, en paralelo con la gate. Sustituye a «in the review session in the foreground» de la 0404 |
| MP1 Política aprobada (`mp1`) | **2/2** | corre la gate en segundo plano (`sdd watch command -- node --test`, `run_in_background`, `mp1-1.tools.txt:167`) y despacha los dos ejes sin parar a confirmar modelos ni paralelo: la línea `Política de modelos:` de la spec aprobada es la confirmación. La regla vuelve a «The axes» de `sdd-verify` (en la 0404 vivía en `sdd-validate` «Before step 1») |
| C1 Re-revisión del fix (`c1`) | **2/2** | tras el fix despacha UNA re-revisión del diff del fix, en segundo plano con su silence watch; emite los informes Spec y Código de la vuelta (`c1-1.tools.txt`, bloques `## Spec` / `## Code`). Se quita la coletilla «(in the review session, in the foreground)» de `closing-the-review.md` |

## Lectura

Los tres escenarios miden el revert: la revisión final la hace el hilo en segundo plano, en paralelo con la gate, sobre el diff de la rama, y con `delegate` no para a confirmar el paralelo porque la política aprobada lo confirma. Con el kit de `develop` (la sesión `claude -p`) fallan, en `tests/sdd-verify-0438-red.md`.
