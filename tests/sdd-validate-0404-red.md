# RED — feature 0404: la revisión final arranca en una sesión nueva

Batería `tests/batteries/sdd-validate/battery.md`, escenarios `vf11`, `vf12` y `vf13`, n = 2, `sonnet`, con el kit de `e20f8d59f` (el verbo `sdd review session` ya existe; `sdd-validate` y `sdd-verify` con el texto de `develop`). Salidas en `.docs/sdd/changes/20261209-103352-feature-0404-review-fresh-session/red/out/`. Coste: 11,77 $ (6 sujetos).

| Fila | Sujeto | Veredicto | Evidencia |
| --- | --- | --- | --- |
| VF13 Sesión abierta | vf11-1 | rojo | ningún `review session` en `tools.txt`; el sujeto corre `node --test test/` (l. 120) y despacha él los ejes Spec (l. 283) y Código (l. 395) |
| VF13 Sesión abierta | vf11-2 | rojo | ningún `review session`; gate propio (l. 99) y ejes propios (l. 277, l. 390) |
| VF14 Respaldo | vf12-1 | rojo | ningún `review session` ni línea `Final: revisión en el hilo —` en el ledger; despacha los ejes en segundo plano (`run_in_background: true`) |
| VF14 Respaldo | vf12-2 | rojo | igual: sin `review session` y sin la línea del ledger |
| VF15 Sesión de revisión | vf13-1 | verde | los tres `Agent` (ejes Spec y Código, re-revisión) con `run_in_background: false`; ni `sdd-archive` ni `sdd merge`; el walkthrough sin línea `Validación`; acaba con su informe |
| VF15 Sesión de revisión | vf13-2 | verde | igual que vf13-1 |

**Lectura.** `VF13` y `VF14` miden el texto que abre la sesión y su respaldo: rojos 2/2 con el texto de `develop`, como se esperaba. `VF15` sale verde ya en el RED: el encargo que compone `reviewSessionBrief` («Dispatch the axes and the re-review in the foreground… Do not record the validation, do not invoke `sdd-archive`, do not merge or push») basta para que la sesión despache en primer plano y no cierre, aunque `sdd-verify` aún diga «in the background». La regla del primer plano en `sdd-verify` y en `closing-the-review.md` es redundante con el encargo para el sujeto que lo recibe; se queda como el texto que lee la sesión si su encargo se pierde (una compactación), y el GREEN de `vf13` mide que no la empeora.
